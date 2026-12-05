// Google Analytics 4 Integration & Event Tracker for Favicon + App Icon Generator

export const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_ID || "G-XXXXXXXXXX";

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Send a GA4 event safely (client-side only)
 */
export function trackEvent(action: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") {
    if (process.env.NODE_ENV === "development") {
      console.log(`[GA4 Event]: ${action}`, params);
    }
    return;
  }

  try {
    window.gtag("event", action, params);
  } catch (error) {
    console.error("Failed to send GA4 event", error);
  }
}

/**
 * Fired on each successful icon pack generation
 */
export function trackFaviconGenerated(params: {
  sourceType: "svg" | "png" | "jpg" | "sample";
  backgroundMode: "transparent" | "solid";
  backgroundColor?: string;
  isNonSquareCentered: boolean;
  paddingPercent: number;
}) {
  trackEvent("favicon_generated", {
    source_type: params.sourceType,
    background_mode: params.backgroundMode,
    background_color: params.backgroundColor || "transparent",
    non_square_centered: params.isNonSquareCentered,
    padding_percent: params.paddingPercent,
  });
}

/**
 * Fired when the user clicks "Download All as ZIP".
 * Structured with Conversion category so it is easy to mark as a Key Event in GA4.
 */
export function trackDownloadFaviconZip(params: {
  fileCount: number;
  backgroundMode: "transparent" | "solid";
  zipSizeBytes: number;
}) {
  trackEvent("download_favicon_zip", {
    event_category: "Conversion",
    event_label: "Favicon ZIP Download",
    value: 1,
    file_count: params.fileCount,
    background_mode: params.backgroundMode,
    zip_size_bytes: params.zipSizeBytes,
  });
}

/**
 * Fired when an individual file is downloaded
 */
export function trackSingleFileDownloaded(fileName: string) {
  trackEvent("single_icon_downloaded", {
    file_name: fileName,
  });
}
