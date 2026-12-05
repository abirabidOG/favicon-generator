import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import Header from "@/components/Header";
import FaviconGeneratorTool from "@/components/FaviconGeneratorTool";
import SeoSection from "@/components/SeoSection";
import FaqSection from "@/components/FaqSection";
import Footer from "@/components/Footer";
import { FAQS } from "@/data/faqs";

export const metadata: Metadata = {
  title:
    "Favicon + App Icon Generator — Free Favicon and App Icons From Your Logo",
  description:
    "Make a favicon and app icons from your logo free online. ICO, Apple touch icon, Android icons and manifest, no upload, no sign-up.",
  keywords: [
    "favicon generator",
    "app icon generator",
    "favicon from logo",
    "multi size favicon.ico",
    "apple touch icon 180x180",
    "android chrome 192x192",
    "site.webmanifest generator",
    "free favicon maker",
    "no upload favicon generator",
    "Abid Mahmud",
  ],
  authors: [{ name: "Abid Mahmud", url: "https://www.abidmahmud.cv" }],
  creator: "Abid Mahmud",
  publisher: "Favicon + App Icon Generator",
  metadataBase: new URL("https://tools.abidmahmud.cv"),
  alternates: {
    canonical: "/favicon-generator",
  },
  openGraph: {
    title:
      "Favicon + App Icon Generator — Free Favicon and App Icons From Your Logo",
    description:
      "Make a favicon and app icons from your logo free online. ICO, Apple touch icon, Android icons and manifest, no upload, no sign-up.",
    url: "https://tools.abidmahmud.cv/favicon-generator",
    siteName: "Favicon + App Icon Generator",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title:
      "Favicon + App Icon Generator — Free Favicon and App Icons From Your Logo",
    description:
      "Turn your logo into a favicon and app icons in seconds. Free, no upload, your file never leaves your browser.",
    creator: "@abidmahmud",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function HomePage() {
  const jsonLdFaq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  const jsonLdApp = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Favicon + App Icon Generator — Free Favicon and App Icons From Your Logo",
    url: "https://tools.abidmahmud.cv/favicon-generator",
    applicationCategory: "DesignApplication",
    operatingSystem: "All (Browser-based)",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    description:
      "Turn your logo into a favicon and app icons in seconds. Free, no upload, your file never leaves your browser.",
    browserRequirements:
      "Requires HTML5 Canvas capable browser (Chrome, Safari, Firefox, Edge).",
    author: {
      "@type": "Person",
      name: "Abid Mahmud",
      url: "https://www.abidmahmud.cv",
      jobTitle: "Brand Identity Designer",
    },
  };

  return (
    <div className="min-h-screen bg-white text-[#0B0B0D] flex flex-col justify-between selection:bg-[#EBF7F5] selection:text-[#1F8C7F] overflow-x-hidden">
      {/* Structured Data JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdFaq) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdApp) }}
      />

      <Header />

      <main className="flex-1 pt-24 sm:pt-28 md:pt-32">
        {/* Top Breadcrumb */}
        <div className="mx-auto max-w-5xl px-4 sm:px-6 mb-4 sm:mb-6 flex items-center justify-between gap-2">
          <a
            href="https://tools.abidmahmud.cv/"
            className="inline-flex items-center gap-2 rounded-full border border-[#E5E1D6] bg-[#F4F2EC] px-4 py-2 font-mono text-xs font-semibold text-[#0B0B0D] transition-colors hover:border-[#1F8C7F] hover:bg-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>All Free Tools</span>
          </a>

          <span className="inline-flex items-center gap-2 font-mono text-xs font-medium text-[#4F4E55]">
            <span className="h-2 w-2 rounded-full bg-[#1F8C7F]" aria-hidden="true" />
            <span>100% Client-Side Ready</span>
          </span>
        </div>

        {/* Hero Section */}
        <div className="pt-2 sm:pt-4 pb-8 sm:pb-10 text-center max-w-4xl mx-auto px-4 sm:px-6 space-y-4">
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight text-[#0B0B0D]">
            Free Favicon + App Icon Generator
          </h1>

          <p className="text-sm sm:text-lg md:text-xl text-[#4F4E55] max-w-2xl mx-auto font-medium leading-relaxed">
            Turn your logo into a favicon and app icons in seconds. Free, no upload, your file never leaves your browser.
          </p>
        </div>

        {/* Interactive Tool */}
        <FaviconGeneratorTool />

        {/* Educational SEO & Cross-links */}
        <SeoSection />

        {/* FAQ */}
        <FaqSection />
      </main>

      <Footer />
    </div>
  );
}
