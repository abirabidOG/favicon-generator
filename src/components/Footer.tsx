import React from "react";
import { ArrowUpRight } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-[#E5E1D6] bg-[#F4F2EC] mt-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl border border-[#E5E1D6] bg-white p-5 sm:p-6">
          <div className="space-y-1">
            <p className="text-sm font-bold text-[#0B0B0D]">
              Need a full brand identity? See Abid Mahmud&apos;s work
            </p>
            <p className="text-xs text-[#4F4E55]">
              Logos, typography, color systems, and production-ready brand guidelines built with precision.
            </p>
          </div>
          <a
            href="https://www.abidmahmud.cv"
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-[#0B0B0D] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#1F8C7F] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F8C7F]"
          >
            <span>Need a full brand identity? See Abid Mahmud&apos;s work</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#4F4E55] text-center sm:text-left">
          <p className="font-medium text-[#0B0B0D]">
            Favicon + App Icon Generator — Free image tools by Abid Mahmud, Brand Identity Designer —{" "}
            <a
              href="https://www.abidmahmud.cv"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#1F8C7F] font-semibold underline underline-offset-4 hover:text-[#176E64]"
            >
              abidmahmud.cv
            </a>
          </p>
          <a
            href="https://tools.abidmahmud.cv/"
            className="font-medium text-[#4F4E55] hover:text-[#0B0B0D] transition-colors"
          >
            All Free Tools
          </a>
        </div>
      </div>
    </footer>
  );
}
