import React from "react";
import {
  Globe,
  Smartphone,
  AppWindow,
  ArrowRight,
  Layers,
  Zap,
  Maximize2,
} from "lucide-react";

export default function SeoSection() {
  return (
    <section className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-16">
      {/* SECTION 1: H2 Your logo, ready for every browser tab and home screen */}
      <div className="rounded-2xl bg-[#F4F2EC] border border-[#E5E1D6] p-6 sm:p-10 space-y-6">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1 text-xs font-bold text-[#1F8C7F] border border-[#E5E1D6]">
            <span>Every Platform Covered</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B0B0D]">
            Your logo, ready for every browser tab and home screen
          </h2>
          <p className="text-sm sm:text-base text-[#4F4E55] leading-relaxed">
            A modern website needs more than a single 16×16 file. Browsers, iPhones, Android home
            screens, and Progressive Web Apps each look for specific icon dimensions and manifest
            metadata. Upload your SVG, PNG, or JPG once and export the complete production pack in seconds.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-white border border-[#E5E1D6] p-5 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#1F8C7F]">
              Desktop Browsers
            </p>
            <p className="text-sm font-bold text-[#0B0B0D]">Multi-size favicon.ico</p>
            <p className="text-xs text-[#4F4E55] leading-relaxed">
              Combines 16×16, 32×32, and 48×48 frames inside one real ICO container alongside crisp individual PNGs.
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-[#E5E1D6] p-5 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#1F8C7F]">
              iOS &amp; iPadOS Safari
            </p>
            <p className="text-sm font-bold text-[#0B0B0D]">apple-touch-icon.png</p>
            <p className="text-xs text-[#4F4E55] leading-relaxed">
              180×180 pixels tailored for Safari bookmarks and Add to Home Screen tiles without unwanted blurring.
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-[#E5E1D6] p-5 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#1F8C7F]">
              Android &amp; PWA Manifest
            </p>
            <p className="text-sm font-bold text-[#0B0B0D]">192px, 512px &amp; JSON</p>
            <p className="text-xs text-[#4F4E55] leading-relaxed">
              Ready-to-use site.webmanifest linking 192×192 and 512×512 PNG icons with adaptive &ldquo;any maskable&rdquo; support.
            </p>
          </div>
        </div>
      </div>

      {/* SECTION 2: H2 What sizes does a favicon need in 2026? */}
      <div className="space-y-8">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B0B0D]">
            What sizes does a favicon need in 2026?
          </h2>
          <p className="text-sm sm:text-base text-[#4F4E55] leading-relaxed">
            Skip outdated legacy bloat. Three core size groups cover virtually every modern desktop
            browser, search engine, and mobile home screen.
          </p>
        </div>

        {/* 3 Short Points Required by Prompt */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Point 1: 16px for the tab */}
          <div className="rounded-2xl border border-[#E5E1D6] bg-white p-6 space-y-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EBF7F5] text-[#1F8C7F]">
              <AppWindow className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-bold text-[#0B0B0D]">16px for the tab</h3>
            <p className="text-xs font-mono font-semibold text-[#1F8C7F]">
              16×16 • 32×32 • 48×48 (.ico &amp; .png)
            </p>
            <p className="text-xs sm:text-sm text-[#4F4E55] leading-relaxed">
              Desktop browser tabs render at 16×16 CSS pixels (32px on Retina screens), while Google
              search snippets look for multiples of 48px.
            </p>
          </div>

          {/* Point 2: 180px for Apple touch */}
          <div className="rounded-2xl border border-[#E5E1D6] bg-white p-6 space-y-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EBF7F5] text-[#1F8C7F]">
              <Smartphone className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-bold text-[#0B0B0D]">180px for Apple touch</h3>
            <p className="text-xs font-mono font-semibold text-[#1F8C7F]">
              180×180 (apple-touch-icon.png)
            </p>
            <p className="text-xs sm:text-sm text-[#4F4E55] leading-relaxed">
              iPhone and iPad devices request an 180×180 PNG when users pin your web app to their
              home screen or bookmark bar.
            </p>
          </div>

          {/* Point 3: 192 and 512px for Android */}
          <div className="rounded-2xl border border-[#E5E1D6] bg-white p-6 space-y-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EBF7F5] text-[#1F8C7F]">
              <Globe className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-bold text-[#0B0B0D]">192 and 512px for Android</h3>
            <p className="text-xs font-mono font-semibold text-[#1F8C7F]">
              192×192 • 512×512 (site.webmanifest)
            </p>
            <p className="text-xs sm:text-sm text-[#4F4E55] leading-relaxed">
              Android Chrome and PWA install prompts pull 192×192 for launcher icons and 512×512 for
              app splash screens via site.webmanifest.
            </p>
          </div>
        </div>
      </div>

      {/* CROSS-LINKS: Logo File Kit, WEBPTools, Image Resizer */}
      <div className="space-y-4">
        <p className="text-xs font-bold uppercase tracking-wider text-[#4F4E55] text-center">
          More Free Client-Side Tools
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a
            href="https://tools.abidmahmud.cv/logo-kit"
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-2xl border border-[#E5E1D6] bg-[#F4F2EC] hover:bg-[#EBF7F5] hover:border-[#1F8C7F]/40 p-5 flex flex-col justify-between gap-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F8C7F]"
          >
            <div className="space-y-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#1F8C7F] border border-[#E5E1D6]">
                <Layers className="h-4 w-4" aria-hidden="true" />
              </div>
              <h3 className="text-sm font-bold text-[#0B0B0D] group-hover:text-[#1F8C7F] transition-colors">
                Need the right logo files first? Try Logo File Kit
              </h3>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1F8C7F]">
              <span>Open Logo File Kit</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </a>

          <a
            href="https://tools.abidmahmud.cv/webptools"
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-2xl border border-[#E5E1D6] bg-[#F4F2EC] hover:bg-[#EBF7F5] hover:border-[#1F8C7F]/40 p-5 flex flex-col justify-between gap-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F8C7F]"
          >
            <div className="space-y-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#1F8C7F] border border-[#E5E1D6]">
                <Zap className="h-4 w-4" aria-hidden="true" />
              </div>
              <h3 className="text-sm font-bold text-[#0B0B0D] group-hover:text-[#1F8C7F] transition-colors">
                Need lighter images too? Try WEBPTools
              </h3>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1F8C7F]">
              <span>Open WEBPTools</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </a>

          <a
            href="https://tools.abidmahmud.cv/image-resizer"
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-2xl border border-[#E5E1D6] bg-[#F4F2EC] hover:bg-[#EBF7F5] hover:border-[#1F8C7F]/40 p-5 flex flex-col justify-between gap-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F8C7F]"
          >
            <div className="space-y-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#1F8C7F] border border-[#E5E1D6]">
                <Maximize2 className="h-4 w-4" aria-hidden="true" />
              </div>
              <h3 className="text-sm font-bold text-[#0B0B0D] group-hover:text-[#1F8C7F] transition-colors">
                Need the right image size too? Try Image Resizer
              </h3>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1F8C7F]">
              <span>Open Image Resizer</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
