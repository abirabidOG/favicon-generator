import JSZip from "jszip";

export type BackgroundChoice = "transparent" | "solid";

export interface LoadedLogo {
  file: File;
  name: string;
  size: number;
  type: string;
  width: number;
  height: number;
  isSquare: boolean;
  imageElement: HTMLImageElement;
  objectUrl: string;
  isSvg: boolean;
  sourceKind: "svg" | "png" | "jpg" | "sample";
}

export interface GeneratedAsset {
  id: string;
  fileName: string;
  label: string;
  dimensionsLabel: string;
  description: string;
  blob: Blob;
  previewUrl: string;
  sizeBytes: number;
  kind: "ico" | "png" | "manifest";
  textContent?: string;
}

export interface GeneratedBundle {
  assets: GeneratedAsset[];
  icoAsset: GeneratedAsset;
  favicon16: GeneratedAsset;
  favicon32: GeneratedAsset;
  favicon48: GeneratedAsset;
  appleTouch180: GeneratedAsset;
  android192: GeneratedAsset;
  android512: GeneratedAsset;
  manifestAsset: GeneratedAsset;
  backgroundChoice: BackgroundChoice;
  solidColor: string;
  paddingPercent: number;
  generatedAt: number;
}

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const SUPPORTED_MIME_TYPES = [
  "image/svg+xml",
  "image/png",
  "image/jpeg",
  "image/jpg",
];

export const SUPPORTED_EXTENSIONS = [".svg", ".png", ".jpg", ".jpeg"];

/**
 * Format bytes into human readable B / KB / MB
 */
export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

/**
 * Validate uploaded file type and size
 */
export function validateLogoFile(file: File): { valid: boolean; error?: string } {
  const fileName = file.name.toLowerCase();
  const hasValidExt = SUPPORTED_EXTENSIONS.some((ext) => fileName.endsWith(ext));
  const hasValidMime = SUPPORTED_MIME_TYPES.includes(file.type.toLowerCase());

  if (!hasValidExt && !hasValidMime) {
    return {
      valid: false,
      error: `Unsupported file type "${file.name}". Please upload an SVG, PNG, or JPG logo file.`,
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `File size exceeds the 10 MB limit (${formatBytes(file.size)}). Please upload a file under 10 MB.`,
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: `The selected file "${file.name}" appears to be empty.`,
    };
  }

  return { valid: true };
}

/**
 * Parse intrinsic dimensions of SVG markup safely so non-square SVGs are detected accurately
 */
function parseSvgDimensions(svgText: string): { width: number; height: number } | null {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgText, "image/svg+xml");
    const svg = doc.querySelector("svg");
    if (!svg) return null;

    const vb = svg.getAttribute("viewBox");
    const attrW = parseFloat(svg.getAttribute("width") || "");
    const attrH = parseFloat(svg.getAttribute("height") || "");

    if (!Number.isNaN(attrW) && !Number.isNaN(attrH) && attrW > 0 && attrH > 0) {
      return { width: attrW, height: attrH };
    }

    if (vb) {
      const parts = vb
        .trim()
        .split(/[\s,]+/)
        .map(Number);
      if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
        return { width: parts[2], height: parts[3] };
      }
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Loads a File into an HTMLImageElement with accurate dimensions and squareness metadata
 */
export async function loadLogoFile(
  file: File,
  isSample = false
): Promise<LoadedLogo> {
  const fileNameLower = file.name.toLowerCase();
  const isSvg =
    file.type === "image/svg+xml" || fileNameLower.endsWith(".svg");
  const isPng = file.type === "image/png" || fileNameLower.endsWith(".png");

  const sourceKind: LoadedLogo["sourceKind"] = isSample
    ? "sample"
    : isSvg
    ? "svg"
    : isPng
    ? "png"
    : "jpg";

  return new Promise((resolve, reject) => {
    if (isSvg) {
      const reader = new FileReader();
      reader.onload = () => {
        const text = reader.result as string;
        if (!text.includes("<svg")) {
          reject(new Error("Invalid SVG file. Could not find an <svg> root element."));
          return;
        }
        const parsedDims = parseSvgDimensions(text);
        const blob = new Blob([text], { type: "image/svg+xml;charset=utf-8" });
        const objectUrl = URL.createObjectURL(blob);
        const img = new Image();
        img.onload = () => {
          const w = parsedDims?.width || img.naturalWidth || 512;
          const h = parsedDims?.height || img.naturalHeight || 512;
          const isSquare = Math.abs(w - h) <= 1;
          resolve({
            file,
            name: file.name,
            size: file.size,
            type: file.type || "image/svg+xml",
            width: Math.round(w),
            height: Math.round(h),
            isSquare,
            imageElement: img,
            objectUrl,
            isSvg: true,
            sourceKind,
          });
        };
        img.onerror = () => {
          URL.revokeObjectURL(objectUrl);
          reject(new Error("Failed to render SVG file. Ensure the SVG markup is valid."));
        };
        img.src = objectUrl;
      };
      reader.onerror = () => reject(new Error("Could not read the SVG file."));
      reader.readAsText(file);
    } else {
      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const w = img.naturalWidth || 0;
        const h = img.naturalHeight || 0;
        if (w === 0 || h === 0) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error("Image loaded with zero dimensions."));
          return;
        }
        const isSquare = Math.abs(w - h) <= 1;
        resolve({
          file,
          name: file.name,
          size: file.size,
          type: file.type || "image/png",
          width: w,
          height: h,
          isSquare,
          imageElement: img,
          objectUrl,
          isSvg: false,
          sourceKind,
        });
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(
          new Error(
            "Failed to decode image. Please check that it is a valid PNG or JPG file."
          )
        );
      };
      img.src = objectUrl;
    }
  });
}

/**
 * Draws the logo centered onto a square target canvas with optional solid background and safe padding.
 * Uses progressive step-down downsampling for large raster images so 16x16 and 32x32 stay razor sharp.
 */
async function renderSquarePngCanvas(
  logo: LoadedLogo,
  targetSize: number,
  backgroundChoice: BackgroundChoice,
  solidColor: string,
  paddingPercent: number
): Promise<{ blob: Blob; dataUrl: string }> {
  // First compose onto a crisp high-res intermediate square canvas when shrinking large rasters
  const workSize =
    !logo.isSvg && Math.max(logo.width, logo.height) > targetSize * 2 && targetSize <= 64
      ? Math.max(256, targetSize * 4)
      : targetSize;

  const drawLogoCentered = (
    ctx: CanvasRenderingContext2D,
    canvasSize: number,
    drawBackground: boolean
  ) => {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.clearRect(0, 0, canvasSize, canvasSize);

    if (drawBackground && backgroundChoice === "solid") {
      ctx.fillStyle = solidColor || "#FFFFFF";
      ctx.fillRect(0, 0, canvasSize, canvasSize);
    }

    const safePaddingRatio = Math.max(0, Math.min(40, paddingPercent)) / 100;
    const availBox = canvasSize * (1 - safePaddingRatio * 2);

    const scale = Math.min(availBox / logo.width, availBox / logo.height);
    const drawW = logo.width * scale;
    const drawH = logo.height * scale;
    const drawX = (canvasSize - drawW) / 2;
    const drawY = (canvasSize - drawH) / 2;

    ctx.drawImage(logo.imageElement, drawX, drawY, drawW, drawH);
  };

  let currentCanvas = document.createElement("canvas");
  currentCanvas.width = workSize;
  currentCanvas.height = workSize;
  const workCtx = currentCanvas.getContext("2d", { alpha: true });
  if (!workCtx) {
    throw new Error("Could not initialize browser Canvas 2D context.");
  }

  // Draw logo onto intermediate square canvas (transparent first if downstepping, or directly with background at final size)
  drawLogoCentered(workCtx, workSize, workSize === targetSize);

  // Step down by half until matching targetSize for clean mipmap-like antialiasing
  let currentSize = workSize;
  while (currentSize > targetSize) {
    const nextSize = Math.max(targetSize, Math.floor(currentSize / 2));
    const nextCanvas = document.createElement("canvas");
    nextCanvas.width = nextSize;
    nextCanvas.height = nextSize;
    const nextCtx = nextCanvas.getContext("2d", { alpha: true });
    if (!nextCtx) break;

    nextCtx.imageSmoothingEnabled = true;
    nextCtx.imageSmoothingQuality = "high";

    if (nextSize === targetSize && backgroundChoice === "solid") {
      nextCtx.fillStyle = solidColor || "#FFFFFF";
      nextCtx.fillRect(0, 0, nextSize, nextSize);
    }

    nextCtx.drawImage(currentCanvas, 0, 0, nextSize, nextSize);
    currentCanvas = nextCanvas;
    currentSize = nextSize;
  }

  return new Promise((resolve, reject) => {
    currentCanvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error(`Failed to generate ${targetSize}x${targetSize} PNG.`));
        return;
      }
      const dataUrl = currentCanvas.toDataURL("image/png");
      resolve({ blob, dataUrl });
    }, "image/png");
  });
}

/**
 * Builds a real binary multi-size .ICO file containing PNG streams for 16, 32, and 48px frames.
 * Spec: 6-byte ICONDIR header + (N * 16-byte ICONDIRENTRY) + raw PNG image frames.
 */
export async function createMultiSizeIcoBlob(
  frames: { size: number; blob: Blob }[]
): Promise<Blob> {
  const buffers: { size: number; data: Uint8Array }[] = [];

  for (const frame of frames) {
    const buf = await frame.blob.arrayBuffer();
    buffers.push({
      size: frame.size,
      data: new Uint8Array(buf),
    });
  }

  const count = buffers.length;
  const headerSize = 6;
  const dirEntrySize = 16;
  const totalHeaderSize = headerSize + count * dirEntrySize;

  let totalBytes = totalHeaderSize;
  for (const b of buffers) {
    totalBytes += b.data.length;
  }

  const output = new Uint8Array(totalBytes);
  const view = new DataView(output.buffer);

  // ICONDIR header
  view.setUint16(0, 0, true); // Reserved: must be 0
  view.setUint16(2, 1, true); // Type: 1 = ICO
  view.setUint16(4, count, true); // Count: 3 images (16, 32, 48)

  let offset = totalHeaderSize;
  for (let i = 0; i < count; i++) {
    const frame = buffers[i];
    const entryOffset = headerSize + i * dirEntrySize;

    view.setUint8(entryOffset + 0, frame.size >= 256 ? 0 : frame.size); // Width
    view.setUint8(entryOffset + 1, frame.size >= 256 ? 0 : frame.size); // Height
    view.setUint8(entryOffset + 2, 0); // Color palette (0 = no palette / >=8bpp)
    view.setUint8(entryOffset + 3, 0); // Reserved
    view.setUint16(entryOffset + 4, 1, true); // Color planes
    view.setUint16(entryOffset + 6, 32, true); // Bits per pixel (32 RGBA)
    view.setUint32(entryOffset + 8, frame.data.length, true); // Image byte size
    view.setUint32(entryOffset + 12, offset, true); // Offset from beginning of file

    output.set(frame.data, offset);
    offset += frame.data.length;
  }

  return new Blob([output], { type: "image/x-icon" });
}

/**
 * Creates a ready-to-use site.webmanifest JSON string listing 192 & 512px icons with purpose "any maskable"
 */
export function buildSiteWebmanifest(
  backgroundChoice: BackgroundChoice,
  solidColor: string
): string {
  const bg = backgroundChoice === "solid" ? solidColor : "#ffffff";
  const manifest = {
    name: "",
    short_name: "",
    icons: [
      {
        src: "/android-chrome-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any maskable",
      },
      {
        src: "/android-chrome-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any maskable",
      },
    ],
    theme_color: bg,
    background_color: bg,
    display: "standalone",
  };

  return JSON.stringify(manifest, null, 2);
}

/**
 * Generates the complete set of 8 favicon + app icon files in the browser
 */
export async function generateFaviconBundle(
  logo: LoadedLogo,
  backgroundChoice: BackgroundChoice,
  solidColor: string,
  paddingPercent: number
): Promise<GeneratedBundle> {
  const png16 = await renderSquarePngCanvas(logo, 16, backgroundChoice, solidColor, paddingPercent);
  const png32 = await renderSquarePngCanvas(logo, 32, backgroundChoice, solidColor, paddingPercent);
  const png48 = await renderSquarePngCanvas(logo, 48, backgroundChoice, solidColor, paddingPercent);
  const png180 = await renderSquarePngCanvas(logo, 180, backgroundChoice, solidColor, paddingPercent);
  const png192 = await renderSquarePngCanvas(logo, 192, backgroundChoice, solidColor, paddingPercent);
  const png512 = await renderSquarePngCanvas(logo, 512, backgroundChoice, solidColor, paddingPercent);

  const icoBlob = await createMultiSizeIcoBlob([
    { size: 16, blob: png16.blob },
    { size: 32, blob: png32.blob },
    { size: 48, blob: png48.blob },
  ]);

  const manifestText = buildSiteWebmanifest(backgroundChoice, solidColor);
  const manifestBlob = new Blob([manifestText], {
    type: "application/manifest+json",
  });

  const icoAsset: GeneratedAsset = {
    id: "favicon-ico",
    fileName: "favicon.ico",
    label: "Multi-Size Favicon ICO",
    dimensionsLabel: "16×16, 32×32, 48×48",
    description: "Legacy & universal desktop browser tab icon container",
    blob: icoBlob,
    previewUrl: png32.dataUrl,
    sizeBytes: icoBlob.size,
    kind: "ico",
  };

  const favicon16: GeneratedAsset = {
    id: "favicon-16",
    fileName: "favicon-16x16.png",
    label: "Browser Tab PNG (16px)",
    dimensionsLabel: "16×16 px",
    description: "Standard 1x desktop browser tab icon",
    blob: png16.blob,
    previewUrl: png16.dataUrl,
    sizeBytes: png16.blob.size,
    kind: "png",
  };

  const favicon32: GeneratedAsset = {
    id: "favicon-32",
    fileName: "favicon-32x32.png",
    label: "Retina Tab PNG (32px)",
    dimensionsLabel: "32×32 px",
    description: "High-DPI Retina browser tabs & bookmark bars",
    blob: png32.blob,
    previewUrl: png32.dataUrl,
    sizeBytes: png32.blob.size,
    kind: "png",
  };

  const favicon48: GeneratedAsset = {
    id: "favicon-48",
    fileName: "favicon-48x48.png",
    label: "Search & Shortcut PNG (48px)",
    dimensionsLabel: "48×48 px",
    description: "Google search snippets & Windows site tiles",
    blob: png48.blob,
    previewUrl: png48.dataUrl,
    sizeBytes: png48.blob.size,
    kind: "png",
  };

  const appleTouch180: GeneratedAsset = {
    id: "apple-touch-180",
    fileName: "apple-touch-icon.png",
    label: "Apple Touch Icon",
    dimensionsLabel: "180×180 px",
    description: "iOS & iPadOS Safari Add to Home Screen icon",
    blob: png180.blob,
    previewUrl: png180.dataUrl,
    sizeBytes: png180.blob.size,
    kind: "png",
  };

  const android192: GeneratedAsset = {
    id: "android-192",
    fileName: "android-chrome-192x192.png",
    label: "Android Home Screen Icon",
    dimensionsLabel: "192×192 px",
    description: "Android Chrome home screen launcher icon",
    blob: png192.blob,
    previewUrl: png192.dataUrl,
    sizeBytes: png192.blob.size,
    kind: "png",
  };

  const android512: GeneratedAsset = {
    id: "android-512",
    fileName: "android-chrome-512x512.png",
    label: "Android Splash & PWA Icon",
    dimensionsLabel: "512×512 px",
    description: "PWA splash screen & store install icon",
    blob: png512.blob,
    previewUrl: png512.dataUrl,
    sizeBytes: png512.blob.size,
    kind: "png",
  };

  const manifestAsset: GeneratedAsset = {
    id: "site-webmanifest",
    fileName: "site.webmanifest",
    label: "Web App Manifest JSON",
    dimensionsLabel: "JSON Manifest",
    description: 'Lists 192 & 512px icons with purpose "any maskable"',
    blob: manifestBlob,
    previewUrl: "",
    sizeBytes: manifestBlob.size,
    kind: "manifest",
    textContent: manifestText,
  };

  const assets = [
    icoAsset,
    favicon16,
    favicon32,
    favicon48,
    appleTouch180,
    android192,
    android512,
    manifestAsset,
  ];

  return {
    assets,
    icoAsset,
    favicon16,
    favicon32,
    favicon48,
    appleTouch180,
    android192,
    android512,
    manifestAsset,
    backgroundChoice,
    solidColor,
    paddingPercent,
    generatedAt: Date.now(),
  };
}

/**
 * Trigger client-side download for any Blob
 */
export function triggerBlobDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Creates a ZIP archive of all 8 generated files and downloads it as favicon-kit.zip
 */
export async function downloadFaviconZip(
  bundle: GeneratedBundle,
  zipFileName = "favicons.zip"
): Promise<{ fileCount: number; zipSizeBytes: number }> {
  const zip = new JSZip();

  for (const asset of bundle.assets) {
    zip.file(asset.fileName, asset.blob);
  }

  const zipBlob = await zip.generateAsync({
    type: "blob",
    compression: "DEFLATE",
    compressionOptions: { level: 6 },
  });

  triggerBlobDownload(zipBlob, zipFileName);

  return {
    fileCount: bundle.assets.length,
    zipSizeBytes: zipBlob.size,
  };
}
