"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Upload,
  Sparkles,
  Download,
  FileArchive,
  Check,
  Copy,
  AlertCircle,
  RefreshCw,
  ShieldCheck,
  Info,
  AppWindow,
  Smartphone,
  FileCode2,
  Eye,
} from "lucide-react";
import {
  BackgroundChoice,
  GeneratedAsset,
  GeneratedBundle,
  LoadedLogo,
  downloadFaviconZip,
  formatBytes,
  generateFaviconBundle,
  loadLogoFile,
  triggerBlobDownload,
  validateLogoFile,
} from "@/lib/faviconGenerator";
import { createSampleLogoFile } from "@/lib/sampleLogo";
import {
  trackDownloadFaviconZip,
  trackFaviconGenerated,
  trackSingleFileDownloaded,
} from "@/lib/analytics";

const SOLID_SWATCHES = ["#FFFFFF", "#F4F2EC", "#0B0B0D", "#1F8C7F"];

const FAVICON_LINK_TAGS = `<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">`;

const MANIFEST_LINK_TAG = `<link rel="manifest" href="/site.webmanifest">`;

export default function FaviconGeneratorTool() {
  const [loadedLogo, setLoadedLogo] = useState<LoadedLogo | null>(null);
  const [backgroundChoice, setBackgroundChoice] =
    useState<BackgroundChoice>("transparent");
  const [solidColor, setSolidColor] = useState<string>("#FFFFFF");
  const [paddingPercent, setPaddingPercent] = useState<number>(0);

  const [bundle, setBundle] = useState<GeneratedBundle | null>(null);
  const [isLoadingLogo, setIsLoadingLogo] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isZipping, setIsZipping] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [copiedFaviconCode, setCopiedFaviconCode] = useState(false);
  const [copiedManifestCode, setCopiedManifestCode] = useState(false);
  const [showManifestPreview, setShowManifestPreview] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Clean up object URL on unmount or logo change
  useEffect(() => {
    return () => {
      if (loadedLogo?.objectUrl) {
        URL.revokeObjectURL(loadedLogo.objectUrl);
      }
    };
  }, [loadedLogo]);

  const handleIncomingFile = useCallback(async (file: File, isSample = false) => {
    setErrorMsg(null);
    setStatusMsg(null);

    const validation = validateLogoFile(file);
    if (!validation.valid) {
      setErrorMsg(validation.error || "Invalid file.");
      return;
    }

    setIsLoadingLogo(true);
    try {
      const parsed = await loadLogoFile(file, isSample);
      setLoadedLogo(parsed);
      setBundle(null); // Wait for 1-click Generate
      // Auto-select balanced 10% padding for non-square logos so edges have breathing room
      setPaddingPercent(parsed.isSquare ? 0 : 10);
      setStatusMsg(
        parsed.isSquare
          ? `Loaded ${parsed.name} (${parsed.width}×${parsed.height}px). Ready to generate.`
          : `Loaded ${parsed.name} (${parsed.width}×${parsed.height}px). Non-square dimensions detected — automatically centered on a square canvas.`
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load the logo file.";
      setErrorMsg(message);
    } finally {
      setIsLoadingLogo(false);
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleIncomingFile(file, false);
    }
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleIncomingFile(file, false);
    }
  };

  const handleTrySample = () => {
    const sample = createSampleLogoFile();
    handleIncomingFile(sample, true);
  };

  const runGeneration = useCallback(
    async (
      logo: LoadedLogo,
      bg: BackgroundChoice,
      color: string,
      padding: number,
      emitEvent: boolean
    ) => {
      setIsGenerating(true);
      setErrorMsg(null);
      try {
        const result = await generateFaviconBundle(logo, bg, color, padding);
        setBundle(result);
        if (emitEvent) {
          trackFaviconGenerated({
            sourceType: logo.sourceKind,
            backgroundMode: bg,
            backgroundColor: bg === "solid" ? color : "transparent",
            isNonSquareCentered: !logo.isSquare,
            paddingPercent: padding,
          });
        }
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Something went wrong while generating your icons.";
        setErrorMsg(message);
      } finally {
        setIsGenerating(false);
      }
    },
    []
  );

  // One-click Generate button click
  const handleGenerateClick = async () => {
    if (!loadedLogo) return;
    await runGeneration(
      loadedLogo,
      backgroundChoice,
      solidColor,
      paddingPercent,
      true
    );
    setStatusMsg("All 8 favicon and app icon files generated in your browser.");
  };

  // Auto-keep bundle in sync if background/padding changes AFTER initial generation
  useEffect(() => {
    if (!loadedLogo || !bundle) return;
    const timer = setTimeout(() => {
      runGeneration(
        loadedLogo,
        backgroundChoice,
        solidColor,
        paddingPercent,
        false
      );
    }, 120);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [backgroundChoice, solidColor, paddingPercent]);

  const handleDownloadSingle = (asset: GeneratedAsset) => {
    triggerBlobDownload(asset.blob, asset.fileName);
    trackSingleFileDownloaded(asset.fileName);
  };

  const handleDownloadZip = async () => {
    if (!bundle) return;
    setIsZipping(true);
    try {
      const { fileCount, zipSizeBytes } = await downloadFaviconZip(
        bundle,
        "favicons.zip"
      );
      trackDownloadFaviconZip({
        fileCount,
        backgroundMode: bundle.backgroundChoice,
        zipSizeBytes,
      });
      setStatusMsg(
        `Downloaded favicons.zip (${fileCount} files, ${formatBytes(zipSizeBytes)}).`
      );
    } catch {
      setErrorMsg("Failed to package ZIP archive. Please try individual downloads.");
    } finally {
      setIsZipping(false);
    }
  };

  const handleReset = () => {
    setLoadedLogo(null);
    setBundle(null);
    setErrorMsg(null);
    setStatusMsg(null);
    setBackgroundChoice("transparent");
    setSolidColor("#FFFFFF");
    setPaddingPercent(0);
    setShowManifestPreview(false);
  };

  const copyText = async (text: string, which: "favicon" | "manifest") => {
    try {
      await navigator.clipboard.writeText(text);
      if (which === "favicon") {
        setCopiedFaviconCode(true);
        setTimeout(() => setCopiedFaviconCode(false), 2000);
      } else {
        setCopiedManifestCode(true);
        setTimeout(() => setCopiedManifestCode(false), 2000);
      }
    } catch {
      // Fallback copy method
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      if (which === "favicon") {
        setCopiedFaviconCode(true);
        setTimeout(() => setCopiedFaviconCode(false), 2000);
      } else {
        setCopiedManifestCode(true);
        setTimeout(() => setCopiedManifestCode(false), 2000);
      }
    }
  };

  return (
    <section
      aria-label="Favicon and App Icon Generator Workspace"
      className="w-full max-w-5xl mx-auto px-4 sm:px-6 space-y-6"
    >
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".svg,.png,.jpg,.jpeg,image/svg+xml,image/png,image/jpeg"
        onChange={handleFileChange}
        className="sr-only"
        aria-label="Upload SVG, PNG, or JPG logo file"
      />

      {/* Validation Error Banner */}
      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs sm:text-sm text-red-800"
        >
          <AlertCircle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" aria-hidden="true" />
          <div className="flex-1 font-medium">{errorMsg}</div>
        </div>
      )}

      {/* EMPTY STATE: Drag & Drop + Browse + Sample */}
      {!loadedLogo ? (
        <div className="rounded-2xl border border-[#E5E1D6] bg-white p-5 sm:p-8 shadow-xs">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={(e) => {
              e.preventDefault();
              setIsDragging(false);
            }}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            aria-label="Drag and drop your logo file here or press Enter to browse files"
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 sm:p-14 text-center transition-all flex flex-col items-center justify-center gap-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F8C7F] ${
              isDragging
                ? "border-[#1F8C7F] bg-[#EBF7F5]/60"
                : "border-[#E5E1D6] bg-[#F4F2EC]/50 hover:border-[#1F8C7F] hover:bg-[#F4F2EC]"
            }`}
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EBF7F5] text-[#1F8C7F] border border-[#1F8C7F]/20">
              <Upload className="h-7 w-7" aria-hidden="true" />
            </div>

            <div className="space-y-2 max-w-md">
              <p className="text-base sm:text-lg font-bold text-[#0B0B0D]">
                Drop your logo here, or click to browse
              </p>
              <p className="text-xs sm:text-sm text-[#4F4E55] leading-relaxed">
                Accepts <strong className="text-[#0B0B0D]">SVG, PNG, and JPG</strong> up to{" "}
                <strong className="text-[#0B0B0D]">10 MB</strong>. Best with a square logo and clean padding — non-square logos are centered automatically.
              </p>
            </div>

            <div
              className="flex flex-wrap items-center justify-center gap-3 pt-2"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoadingLogo}
                className="inline-flex items-center gap-2 rounded-full bg-[#1F8C7F] hover:bg-[#176E64] text-white px-6 py-3 text-sm font-bold shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F8C7F]"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>{isLoadingLogo ? "Loading logo..." : "Browse Files"}</span>
              </button>

              <button
                type="button"
                onClick={handleTrySample}
                disabled={isLoadingLogo}
                className="inline-flex items-center gap-2 rounded-full border border-[#E5E1D6] bg-white hover:border-[#1F8C7F] hover:text-[#1F8C7F] text-[#0B0B0D] px-5 py-3 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F8C7F]"
              >
                <Sparkles className="h-4 w-4 text-[#1F8C7F]" aria-hidden="true" />
                <span>Try a sample logo</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* WORKSPACE STATE */
        <div className="space-y-6">
          {/* Status Toast */}
          {statusMsg && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-[#1F8C7F]/25 bg-[#EBF7F5] p-3.5 text-xs sm:text-sm font-medium text-[#0B0B0D]">
              <Check className="h-4 w-4 shrink-0 text-[#1F8C7F] mt-0.5" aria-hidden="true" />
              <span>{statusMsg}</span>
            </div>
          )}

          {/* Non-square explicit notice */}
          {!loadedLogo.isSquare && (
            <div className="flex items-start gap-3 rounded-2xl border border-[#1F8C7F]/30 bg-[#EBF7F5]/70 p-4 text-xs sm:text-sm text-[#0B0B0D]">
              <Info className="h-5 w-5 shrink-0 text-[#1F8C7F] mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-bold">Non-square logo detected ({loadedLogo.width}×{loadedLogo.height} px)</p>
                <p className="text-[#4F4E55] mt-0.5">
                  Favicons require a 1:1 square canvas. Your logo has been automatically centered on a square canvas without cropping or stretching.
                </p>
              </div>
            </div>
          )}

          {/* Step 1 & 2 Config Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left: Loaded Logo Square Preview */}
            <div className="lg:col-span-5 rounded-2xl border border-[#E5E1D6] bg-white p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#0B0B0D] truncate">
                    {loadedLogo.name}
                  </p>
                  <p className="text-xs text-[#4F4E55]">
                    {loadedLogo.width}×{loadedLogo.height} px • {formatBytes(loadedLogo.size)}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-full border border-[#E5E1D6] bg-[#F4F2EC] hover:border-[#1F8C7F] px-3 py-1.5 text-xs font-bold text-[#0B0B0D] transition-colors"
                  >
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    aria-label="Reset and upload another logo"
                    className="rounded-full border border-[#E5E1D6] bg-white hover:bg-[#F4F2EC] p-1.5 text-[#4F4E55] hover:text-[#0B0B0D] transition-colors"
                  >
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Live Square Canvas Preview Box */}
              <div
                className={`relative mx-auto w-full max-w-[240px] aspect-square rounded-2xl border border-[#E5E1D6] overflow-hidden flex items-center justify-center ${
                  backgroundChoice === "transparent" ? "bg-transparency-grid" : ""
                }`}
                style={{
                  backgroundColor:
                    backgroundChoice === "solid" ? solidColor : undefined,
                }}
              >
                <div
                  className="w-full h-full flex items-center justify-center transition-all duration-150"
                  style={{
                    padding: `${paddingPercent}%`,
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={loadedLogo.objectUrl}
                    alt={`Uploaded logo preview for ${loadedLogo.name}`}
                    className="max-w-full max-h-full object-contain"
                  />
                </div>
              </div>

              <p className="text-center text-xs text-[#4F4E55]">
                1:1 Square Favicon Frame Preview ({paddingPercent}% padding)
              </p>
            </div>

            {/* Right: Background Choice & Generate CTA */}
            <div className="lg:col-span-7 rounded-2xl border border-[#E5E1D6] bg-white p-5 sm:p-6 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-[#0B0B0D]">
                    Background Choice
                  </label>

                  {/* Obvious 16px readability explanation */}
                  <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E1D6] p-3 text-xs text-[#4F4E55] leading-relaxed">
                    <strong className="text-[#0B0B0D]">Important for 16px tabs:</strong>{" "}
                    Many dark or thin logos disappear against dark-mode or colored browser tabs. Choosing a solid background often makes small 16×16 favicons much easier to read.
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setBackgroundChoice("transparent")}
                      aria-pressed={backgroundChoice === "transparent"}
                      className={`rounded-2xl border p-3.5 text-left transition-all flex items-center gap-3 ${
                        backgroundChoice === "transparent"
                          ? "border-[#1F8C7F] bg-[#EBF7F5]/60 ring-1 ring-[#1F8C7F]"
                          : "border-[#E5E1D6] bg-white hover:border-[#4F4E55]/40"
                      }`}
                    >
                      <span
                        className="h-8 w-8 shrink-0 rounded-lg border border-[#E5E1D6] bg-transparency-grid"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-xs sm:text-sm font-bold text-[#0B0B0D]">
                          Transparent
                        </p>
                        <p className="text-[11px] text-[#4F4E55]">Default alpha channel</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setBackgroundChoice("solid")}
                      aria-pressed={backgroundChoice === "solid"}
                      className={`rounded-2xl border p-3.5 text-left transition-all flex items-center gap-3 ${
                        backgroundChoice === "solid"
                          ? "border-[#1F8C7F] bg-[#EBF7F5]/60 ring-1 ring-[#1F8C7F]"
                          : "border-[#E5E1D6] bg-white hover:border-[#4F4E55]/40"
                      }`}
                    >
                      <span
                        className="h-8 w-8 shrink-0 rounded-lg border border-[#E5E1D6]"
                        style={{ backgroundColor: solidColor }}
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-xs sm:text-sm font-bold text-[#0B0B0D]">
                          Solid Color
                        </p>
                        <p className="text-[11px] text-[#4F4E55]">Recommended for 16px readability</p>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Solid Color Picker Controls */}
                {backgroundChoice === "solid" && (
                  <div className="rounded-2xl border border-[#E5E1D6] bg-[#F4F2EC]/60 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label
                        htmlFor="bg-color-picker"
                        className="text-xs font-bold text-[#0B0B0D]"
                      >
                        Pick Background Color
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          id="bg-color-picker"
                          type="color"
                          value={solidColor}
                          onChange={(e) => setSolidColor(e.target.value.toUpperCase())}
                          aria-label="Pick solid background color"
                          className="h-9 w-12 cursor-pointer rounded-lg border border-[#E5E1D6] bg-white p-0.5"
                        />
                        <input
                          type="text"
                          value={solidColor}
                          onChange={(e) => {
                            const val = e.target.value;
                            if (/^#[0-9A-Fa-f]{0,6}$/.test(val)) {
                              setSolidColor(val.toUpperCase());
                            }
                          }}
                          aria-label="Background hex color code"
                          maxLength={7}
                          className="w-24 rounded-lg border border-[#E5E1D6] bg-white px-2.5 py-1.5 font-mono text-xs font-semibold text-[#0B0B0D] uppercase"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-medium text-[#4F4E55] mr-1">
                        Quick presets:
                      </span>
                      {SOLID_SWATCHES.map((swatch) => (
                        <button
                          key={swatch}
                          type="button"
                          onClick={() => setSolidColor(swatch)}
                          aria-label={`Set solid background color to ${swatch}`}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-mono font-semibold transition-all ${
                            solidColor.toUpperCase() === swatch
                              ? "border-[#1F8C7F] bg-white text-[#1F8C7F]"
                              : "border-[#E5E1D6] bg-white text-[#4F4E55] hover:border-[#0B0B0D]"
                          }`}
                        >
                          <span
                            className="h-3 w-3 rounded-full border border-[#E5E1D6]"
                            style={{ backgroundColor: swatch }}
                            aria-hidden="true"
                          />
                          {swatch}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Safe Padding Selector */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#0B0B0D]">
                      Canvas Padding
                    </span>
                    <span className="text-xs font-mono text-[#4F4E55]">
                      {paddingPercent}%
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { value: 0, label: "No Padding (0%)" },
                      { value: 10, label: "Balanced (10%)" },
                      { value: 16, label: "Safe Zone (16%)" },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setPaddingPercent(opt.value)}
                        aria-pressed={paddingPercent === opt.value}
                        className={`rounded-xl border px-2.5 py-2 text-[11px] sm:text-xs font-bold transition-colors ${
                          paddingPercent === opt.value
                            ? "border-[#1F8C7F] bg-[#EBF7F5] text-[#1F8C7F]"
                            : "border-[#E5E1D6] bg-white text-[#4F4E55] hover:text-[#0B0B0D]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 1-Click Generate Button */}
              <button
                type="button"
                onClick={handleGenerateClick}
                disabled={isGenerating}
                className="w-full inline-flex items-center justify-center gap-2.5 rounded-2xl bg-[#1F8C7F] hover:bg-[#176E64] disabled:opacity-60 text-white px-6 py-4 text-sm sm:text-base font-extrabold shadow-sm transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F8C7F]"
              >
                <Sparkles className="h-5 w-5" aria-hidden="true" />
                <span>
                  {isGenerating
                    ? "Generating Icons..."
                    : bundle
                    ? "Regenerate Favicon + App Icons"
                    : "Generate Favicon + App Icons"}
                </span>
              </button>
            </div>
          </div>

          {/* GENERATED RESULTS: PREVIEW GRID + DOWNLOADS + HOW TO INSTALL */}
          {bundle && (
            <div className="space-y-8 pt-2">
              {/* 1. REAL-SIZE PREVIEW GRID */}
              <div className="rounded-2xl border border-[#E5E1D6] bg-[#F4F2EC] p-5 sm:p-7 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg sm:text-xl font-extrabold text-[#0B0B0D]">
                      Real-Size Icon Preview
                    </h2>
                    <p className="text-xs sm:text-sm text-[#4F4E55]">
                      Check how your icon reads at actual 16×16 browser tab size and on a phone home screen before downloading.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Browser Tab Mockup (Light + Dark tabs) */}
                  <div className="rounded-2xl border border-[#E5E1D6] bg-white p-5 space-y-4">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4F4E55]">
                      <AppWindow className="h-4 w-4 text-[#1F8C7F]" aria-hidden="true" />
                      <span>Browser Tab Mockup (Actual 16×16 px)</span>
                    </div>

                    {/* Light Mode Browser Chrome */}
                    <div className="rounded-xl border border-[#E5E1D6] bg-[#EAE8E1] overflow-hidden">
                      <div className="flex items-center gap-2 px-3 pt-2.5">
                        <div className="flex items-center gap-1.5 mr-1" aria-hidden="true">
                          <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56]" />
                          <span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]" />
                          <span className="h-2.5 w-2.5 rounded-full bg-[#27C93F]" />
                        </div>
                        {/* Active Tab */}
                        <div className="flex items-center gap-2 rounded-t-lg bg-white px-3 py-1.5 text-xs font-medium text-[#0B0B0D] max-w-[200px] shadow-2xs">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={bundle.favicon16.previewUrl}
                            alt="16x16 favicon preview on light browser tab"
                            width={16}
                            height={16}
                            className="h-4 w-4 shrink-0"
                          />
                          <span className="truncate">Your Brand — Home</span>
                        </div>
                        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-[#4F4E55] opacity-65">
                          <span className="h-3 w-3 rounded-full bg-[#C9C7C1]" aria-hidden="true" />
                          <span>New Tab</span>
                        </div>
                      </div>
                      <div className="bg-white px-3 py-2 border-t border-[#E5E1D6]/50">
                        <div className="rounded-full bg-[#F4F2EC] px-3 py-1 text-[11px] font-mono text-[#4F4E55] truncate">
                          https://yourwebsite.com
                        </div>
                      </div>
                    </div>

                    {/* Dark Mode Browser Tab Strip */}
                    <div className="rounded-xl border border-[#0B0B0D] bg-[#1E1E22] overflow-hidden">
                      <div className="flex items-center gap-2 px-3 pt-2.5">
                        <div className="flex items-center gap-1.5 mr-1" aria-hidden="true">
                          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                        </div>
                        <div className="flex items-center gap-2 rounded-t-lg bg-[#2E2E34] px-3 py-1.5 text-xs font-medium text-white max-w-[200px]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={bundle.favicon16.previewUrl}
                            alt="16x16 favicon preview on dark browser tab"
                            width={16}
                            height={16}
                            className="h-4 w-4 shrink-0"
                          />
                          <span className="truncate">Your Brand — Home</span>
                        </div>
                      </div>
                      <div className="bg-[#2E2E34] px-3 py-2">
                        <div className="rounded-full bg-[#1E1E22] px-3 py-1 text-[11px] font-mono text-white/70 truncate">
                          Dark Browser Tab Test
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Phone Home-Screen Mockup */}
                  <div className="rounded-2xl border border-[#E5E1D6] bg-white p-5 space-y-4">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4F4E55]">
                      <Smartphone className="h-4 w-4 text-[#1F8C7F]" aria-hidden="true" />
                      <span>Phone Home-Screen Mockup</span>
                    </div>

                    <div className="rounded-2xl border border-[#E5E1D6] bg-gradient-to-br from-[#0B0B0D] via-[#1C2424] to-[#1F8C7F]/80 p-5 text-white">
                      {/* Phone Status Bar */}
                      <div className="flex items-center justify-between text-[10px] font-mono text-white/75 pb-4">
                        <span>9:41</span>
                        <span>5G • 100%</span>
                      </div>

                      {/* App Grid Row */}
                      <div className="grid grid-cols-4 gap-3 items-start text-center">
                        {/* Your Apple Touch / Android App Icon */}
                        <div className="flex flex-col items-center gap-1.5">
                          <div
                            className={`h-14 w-14 rounded-[14px] overflow-hidden shadow-md flex items-center justify-center border border-white/15 ${
                              bundle.backgroundChoice === "transparent"
                                ? "bg-white"
                                : ""
                            }`}
                            style={{
                              backgroundColor:
                                bundle.backgroundChoice === "solid"
                                  ? bundle.solidColor
                                  : undefined,
                            }}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={bundle.appleTouch180.previewUrl}
                              alt="Apple Touch and Phone Home-Screen App Icon Preview"
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <span className="text-[10px] font-semibold text-white truncate max-w-[64px]">
                            Your App
                          </span>
                        </div>

                        {/* Android Maskable Circle Preview */}
                        <div className="flex flex-col items-center gap-1.5">
                          <div
                            className={`h-14 w-14 rounded-full overflow-hidden shadow-md flex items-center justify-center border border-white/15 ${
                              bundle.backgroundChoice === "transparent"
                                ? "bg-white"
                                : ""
                            }`}
                            style={{
                              backgroundColor:
                                bundle.backgroundChoice === "solid"
                                  ? bundle.solidColor
                                  : undefined,
                            }}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={bundle.android192.previewUrl}
                              alt="Android Chrome Circular App Icon Preview"
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <span className="text-[10px] font-medium text-white/80 truncate max-w-[64px]">
                            Android
                          </span>
                        </div>

                        {/* Ambient Mock System Apps */}
                        <div className="flex flex-col items-center gap-1.5 opacity-45" aria-hidden="true">
                          <div className="h-14 w-14 rounded-[14px] bg-white/15 border border-white/10" />
                          <span className="text-[10px] text-white/70">Mail</span>
                        </div>
                        <div className="flex flex-col items-center gap-1.5 opacity-45" aria-hidden="true">
                          <div className="h-14 w-14 rounded-[14px] bg-white/15 border border-white/10" />
                          <span className="text-[10px] text-white/70">Browser</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. ALL 8 GENERATED FILES + DOWNLOAD ALL AS ZIP */}
              <div className="rounded-2xl border border-[#E5E1D6] bg-white p-5 sm:p-7 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E1D6] pb-5">
                  <div>
                    <h2 className="text-lg sm:text-xl font-extrabold text-[#0B0B0D]">
                      Generated Favicon &amp; App Icon Files ({bundle.assets.length})
                    </h2>
                    <p className="text-xs sm:text-sm text-[#4F4E55]">
                      Download any file individually, or grab everything ready-to-deploy in one ZIP.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleDownloadZip}
                    disabled={isZipping}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#1F8C7F] hover:bg-[#176E64] disabled:opacity-60 text-white px-6 py-3.5 text-sm font-extrabold shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F8C7F]"
                  >
                    <FileArchive className="h-4 w-4" aria-hidden="true" />
                    <span>{isZipping ? "Packaging ZIP..." : "Download All as ZIP"}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {bundle.assets.map((asset) => (
                    <div
                      key={asset.id}
                      className="rounded-2xl border border-[#E5E1D6] bg-[#F4F2EC]/40 hover:bg-[#F4F2EC] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="h-12 w-12 shrink-0 rounded-xl border border-[#E5E1D6] bg-transparency-grid flex items-center justify-center overflow-hidden p-1">
                          {asset.kind === "manifest" ? (
                            <FileCode2 className="h-6 w-6 text-[#1F8C7F]" aria-hidden="true" />
                          ) : (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={asset.previewUrl}
                              alt={`${asset.fileName} icon preview`}
                              className="max-h-full max-w-full object-contain"
                            />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-mono text-xs sm:text-sm font-bold text-[#0B0B0D] break-all sm:truncate">
                              {asset.fileName}
                            </p>
                            <span className="rounded-full bg-white border border-[#E5E1D6] px-2 py-0.5 text-[10px] font-bold text-[#1F8C7F] shrink-0">
                              {asset.dimensionsLabel}
                            </span>
                          </div>
                          <p className="text-[11px] sm:text-xs text-[#4F4E55] mt-0.5">
                            {asset.description} • {formatBytes(asset.sizeBytes)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2 shrink-0 pt-1 sm:pt-0">
                        {asset.kind === "manifest" && (
                          <button
                            type="button"
                            onClick={() => setShowManifestPreview((prev) => !prev)}
                            aria-label="Toggle site.webmanifest JSON preview"
                            className="inline-flex items-center gap-1 rounded-full border border-[#E5E1D6] bg-white hover:border-[#1F8C7F] px-3 py-2 text-xs font-bold text-[#4F4E55] hover:text-[#0B0B0D] transition-colors"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>View</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDownloadSingle(asset)}
                          aria-label={`Download ${asset.fileName}`}
                          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E5E1D6] bg-white hover:border-[#1F8C7F] hover:text-[#1F8C7F] px-4 py-2 text-xs font-bold text-[#0B0B0D] transition-colors flex-1 sm:flex-initial"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Download</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Optional expandable site.webmanifest JSON preview */}
                {showManifestPreview && bundle.manifestAsset.textContent && (
                  <div className="rounded-2xl border border-[#E5E1D6] bg-[#0B0B0D] p-4 space-y-2 min-w-0">
                    <div className="flex items-center justify-between text-xs text-white/80 font-mono">
                      <span>site.webmanifest</span>
                      <span>Valid JSON • purpose: &quot;any maskable&quot;</span>
                    </div>
                    <pre className="overflow-x-auto text-xs font-mono text-[#EBF7F5] leading-relaxed">
                      <code>{bundle.manifestAsset.textContent}</code>
                    </pre>
                  </div>
                )}
              </div>

              {/* 3. HOW TO INSTALL SECTION */}
              <div className="rounded-2xl border border-[#E5E1D6] bg-[#F4F2EC] p-5 sm:p-7 space-y-5">
                <div className="space-y-1">
                  <h2 className="text-lg sm:text-xl font-extrabold text-[#0B0B0D]">
                    How to install
                  </h2>
                  <p className="text-xs sm:text-sm text-[#4F4E55]">
                    Upload all extracted files to the root of your website (<code className="font-mono text-[#0B0B0D]">public/</code> or site root), then paste these tags inside your HTML <code className="font-mono text-[#0B0B0D]">&lt;head&gt;</code>.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {/* Code Block 1: Favicon link tags */}
                  <div className="rounded-2xl border border-[#E5E1D6] bg-white p-4 space-y-3 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#0B0B0D]">
                        1. Favicon &amp; Apple Touch Link Tags
                      </span>
                      <button
                        type="button"
                        onClick={() => copyText(FAVICON_LINK_TAGS, "favicon")}
                        aria-label="Copy favicon HTML link tags"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E1D6] bg-[#F4F2EC] hover:border-[#1F8C7F] hover:text-[#1F8C7F] px-3 py-1.5 text-xs font-bold text-[#0B0B0D] transition-colors"
                      >
                        {copiedFaviconCode ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#1F8C7F]" aria-hidden="true" />
                            <span className="text-[#1F8C7F]">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="rounded-xl bg-[#0B0B0D] p-3.5 text-[11px] sm:text-xs font-mono text-white overflow-x-auto leading-relaxed">
                      <code>{FAVICON_LINK_TAGS}</code>
                    </pre>
                  </div>

                  {/* Code Block 2: Manifest link tag */}
                  <div className="rounded-2xl border border-[#E5E1D6] bg-white p-4 space-y-3 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#0B0B0D]">
                        2. Web App Manifest Link Tag
                      </span>
                      <button
                        type="button"
                        onClick={() => copyText(MANIFEST_LINK_TAG, "manifest")}
                        aria-label="Copy manifest HTML link tag"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E1D6] bg-[#F4F2EC] hover:border-[#1F8C7F] hover:text-[#1F8C7F] px-3 py-1.5 text-xs font-bold text-[#0B0B0D] transition-colors"
                      >
                        {copiedManifestCode ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#1F8C7F]" aria-hidden="true" />
                            <span className="text-[#1F8C7F]">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="rounded-xl bg-[#0B0B0D] p-3.5 text-[11px] sm:text-xs font-mono text-white overflow-x-auto leading-relaxed">
                      <code>{MANIFEST_LINK_TAG}</code>
                    </pre>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Privacy Badge under the tool */}
      <div className="flex justify-center pt-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E1D6] bg-[#F4F2EC] px-4 py-2 text-xs font-semibold text-[#4F4E55] text-center">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#1F8C7F]" aria-hidden="true" />
          <span>
            100% private. Your logo is processed in your browser and never uploaded.
          </span>
        </div>
      </div>
    </section>
  );
}
