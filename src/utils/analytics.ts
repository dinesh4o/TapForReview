export interface TrackingItem {
  item_id: string;
  item_name: string;
  price: number;
  quantity: number;
  item_category?: string;
}

export interface TrackedEventRecord {
  event: string;
  timestamp: string;
  payload: Record<string, unknown>;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    __tapforreviewEvents?: TrackedEventRecord[];
  }
}

const GA_MEASUREMENT_ID = import.meta.env.VITE_GA_ID?.trim() || "";
const GOOGLE_ADS_ID = import.meta.env.VITE_GOOGLE_ADS_ID?.trim() || "";
const GOOGLE_ADS_LABEL = import.meta.env.VITE_GOOGLE_ADS_LABEL?.trim() || "";

let initialized = false;

export function initConversionTracking() {
  if (typeof window === "undefined" || initialized) return;
  initialized = true;

  window.dataLayer = window.dataLayer || [];
  window.__tapforreviewEvents = window.__tapforreviewEvents || [];

  if (!window.gtag) {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer!.push(args);
    };
  }

  const primaryTagId = GA_MEASUREMENT_ID || GOOGLE_ADS_ID;
  if (primaryTagId && !document.querySelector(`script[src*="${primaryTagId}"]`)) {
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(primaryTagId)}`;
    document.head.appendChild(script);

    window.gtag("js", new Date());
    if (GA_MEASUREMENT_ID) window.gtag("config", GA_MEASUREMENT_ID, { send_page_view: false });
    if (GOOGLE_ADS_ID) window.gtag("config", GOOGLE_ADS_ID);
  }
}

function emitEvent(eventName: string, payload: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  initConversionTracking();

  const record: TrackedEventRecord = {
    event: eventName,
    timestamp: new Date().toISOString(),
    payload,
  };
  window.__tapforreviewEvents = [...(window.__tapforreviewEvents || []).slice(-49), record];

  try {
    window.gtag?.("event", eventName, payload);
  } catch {
    /* ignore tracking transport issues */
  }
}

export function trackPageView(path: string, title?: string) {
  emitEvent("page_view", {
    page_path: path,
    page_title: title || document.title,
  });
}

export function trackViewItem(item: TrackingItem) {
  emitEvent("view_item", {
    currency: "INR",
    value: item.price,
    items: [item],
  });
}

export function trackAddToCart(item: TrackingItem, source?: string) {
  emitEvent("add_to_cart", {
    currency: "INR",
    value: item.price * item.quantity,
    items: [item],
    source: source || "storefront",
  });
}

export function trackBeginCheckout(items: TrackingItem[], totalINR: number) {
  emitEvent("begin_checkout", {
    currency: "INR",
    value: totalINR,
    items,
  });
}

export function trackWhatsAppOrderConversion(opts: {
  items: TrackingItem[];
  totalINR: number;
  method: "cart_checkout" | "pdp_direct" | "bundle_add" | "custom_studio" | "bulk_quote" | "quick_whatsapp";
}) {
  emitEvent("purchase_intent_whatsapp", {
    currency: "INR",
    value: opts.totalINR,
    method: opts.method,
    items: opts.items,
  });

  if (GOOGLE_ADS_ID && GOOGLE_ADS_LABEL) {
    emitEvent("conversion", {
      send_to: `${GOOGLE_ADS_ID}/${GOOGLE_ADS_LABEL}`,
      value: opts.totalINR,
      currency: "INR",
    });
  }
}
