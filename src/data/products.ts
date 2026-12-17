export type ProductTheme = "google" | "instagram" | "whatsapp" | "qr-only" | "custom";

export interface CouponOffer {
  code: string;
  minQty: number;
  discountPct: number;
  title: string;
  subtitle: string;
}

export interface LinkPromptMeta {
  label: string;
  placeholder: string;
  helper: string;
}

export const LINK_PROMPTS: Record<ProductTheme, LinkPromptMeta> = {
  google: {
    label: "Google Review Link *",
    placeholder: "https://g.page/r/your-business/review",
    helper: "Google Maps -> Search your business -> Ask for reviews -> Copy link.",
  },
  instagram: {
    label: "Instagram @handle or Profile URL *",
    placeholder: "@yourbrand or https://instagram.com/yourbrand",
    helper: "Customers tap or scan to open your Instagram profile directly.",
  },
  whatsapp: {
    label: "WhatsApp Number or wa.me Link *",
    placeholder: "+91 98765 43210 or https://wa.me/919876543210",
    helper: "Customers tap & land straight in a WhatsApp chat with you.",
  },
  "qr-only": {
    label: "Destination Review or Business Link *",
    placeholder: "https://g.page/r/your-business/review",
    helper: "Required to encode your high-contrast UV QR code.",
  },
  custom: {
    label: "Destination Link *",
    placeholder: "https://tapforreview.in",
    helper: "Required to encode your NFC chip & QR code.",
  },
};

export interface Product {
  id: string;
  indexLabel: string;
  name: string;
  shortName: string;
  price: number;
  category: "Reviews" | "Social" | "QR Only" | "Custom";
  theme: ProductTheme;
  hasNfc: boolean;
  headline: [string, string];
  subtitle: string;
  qrUrl: string;
  specs: string[];
  badge?: string;
  hiddenInShowcase?: boolean;
}

export const COUPONS: CouponOffer[] = [
  {
    code: "TAP5",
    minQty: 5,
    discountPct: 5,
    title: "Flat 5% OFF",
    subtitle: "Valid on 5+ cards",
  },
  {
    code: "BULK10",
    minQty: 10,
    discountPct: 10,
    title: "Flat 10% OFF",
    subtitle: "Valid on 10+ cards",
  },
  {
    code: "PRO15",
    minQty: 25,
    discountPct: 15,
    title: "Flat 15% OFF",
    subtitle: "Valid on 25+ cards",
  },
];

export const WHATSAPP_PHONE = "919150114327";

export const PRODUCTS: Product[] = [
  {
    id: "google-review-card",
    indexLabel: "01",
    name: "Google Review Card",
    shortName: "Google Review",
    price: 599,
    category: "Reviews",
    theme: "google",
    hasNfc: true,
    headline: ["Review us", "on Google"],
    subtitle: "Satin white L-stand with high-sensitivity NTAG215 NFC + UV-cured QR matrix.",
    qrUrl: "https://tapforreview.in/products/google-review-stand.html",
    specs: ["NTAG215 NFC Chip", "UV Matte Print", "Removable Base", "No App Needed"],
    badge: "Best Seller",
  },
  {
    id: "instagram-follow-card",
    indexLabel: "02",
    name: "Instagram Follow Card",
    shortName: "Instagram Follow",
    price: 599,
    category: "Social",
    theme: "instagram",
    hasNfc: true,
    headline: ["Follow us", "on Instagram"],
    subtitle: "Instant profile open on tap or camera scan — built for cafés, salons, and boutiques.",
    qrUrl: "https://tapforreview.in/products/smart-tap-instagram-stand.html",
    specs: ["NTAG215 NFC Chip", "Direct Profile Deep-Link", "Weighted Base", "Waterproof"],
  },
  {
    id: "whatsapp-contact-card",
    indexLabel: "03",
    name: "WhatsApp Contact Card",
    shortName: "WhatsApp Contact",
    price: 599,
    category: "Social",
    theme: "whatsapp",
    hasNfc: true,
    headline: ["Chat with us", "on WhatsApp"],
    subtitle: "Launch pre-filled WhatsApp enquiries, catalogues, or bookings in a single phone tap.",
    qrUrl: "https://tapforreview.in/products/smart-tap-whatsapp-stand.html",
    specs: ["Pre-filled Chat Link", "Dual NFC + QR", "Scratch-Resistant", "Zero Subscription"],
  },
  {
    id: "qr-scan-card",
    indexLabel: "04",
    name: "QR Scan Card",
    shortName: "QR Scan Only",
    price: 399,
    category: "QR Only",
    theme: "qr-only",
    hasNfc: false,
    headline: ["Scan QR", "to Review"],
    subtitle: "Non-NFC camera-scan counter stand—lightweight, crisp UV QR print at an entry price.",
    qrUrl: "https://tapforreview.in/products/google-review-stand.html",
    specs: ["Non-NFC (QR Only)", "High-Contrast UV Print", "Removable Base", "Zero Subscription"],
    badge: "Non-NFC",
  },
  {
    id: "custom-nfc-card",
    indexLabel: "05",
    name: "Custom NFC Card",
    shortName: "Custom NFC",
    price: 699,
    category: "Custom",
    theme: "custom",
    hasNfc: true,
    headline: ["Your Brand", "Smart Tap"],
    subtitle: "Tailored with your logo and any destination link — digital mockup included.",
    qrUrl: "https://tapforreview.in/products/smart-tap-custom-brand-stand.html",
    specs: ["Custom Logo", "NFC + QR", "Free Digital Mockup", "Pan-India Delivery"],
    badge: "Custom",
  },
  {
    id: "custom-qr-card",
    indexLabel: "06",
    name: "Custom QR Scan Card",
    shortName: "Custom QR",
    price: 499,
    category: "Custom",
    theme: "qr-only",
    hasNfc: false,
    headline: ["Your Brand", "Scan QR"],
    subtitle: "Non-NFC custom branded QR scan stand with your uploaded logo and custom link.",
    qrUrl: "https://tapforreview.in/products/smart-tap-custom-brand-stand.html",
    specs: ["Non-NFC (QR Only)", "Custom Logo", "Free Digital Mockup", "Pan-India Delivery"],
    badge: "Custom QR",
  },
];

export const SHOWCASE_PRODUCTS = PRODUCTS;

export function formatINR(amount: number): string {
  return "₹" + Math.round(amount).toLocaleString("en-IN");
}

export function getBestEligibleCoupon(totalQty: number): CouponOffer | null {
  let best: CouponOffer | null = null;
  for (const c of COUPONS) {
    if (totalQty >= c.minQty && (!best || c.discountPct > best.discountPct)) {
      best = c;
    }
  }
  return best;
}
