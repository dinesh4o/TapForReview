import { MEDIA } from "./media";
import type { StandFormFactor } from "../three/standGeometry";

export type ProductTheme = "google" | "instagram" | "whatsapp" | "facebook" | "qr-only" | "custom";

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
    helper: "Open Google Maps, select your business, click Ask for reviews, and copy your link.",
  },
  instagram: {
    label: "Instagram Profile or Handle *",
    placeholder: "@yourbrand or https://instagram.com/yourbrand",
    helper: "Customers tap or scan to open your Instagram profile directly.",
  },
  whatsapp: {
    label: "WhatsApp Number or Link *",
    placeholder: "+91 98765 43210 or https://wa.me/919876543210",
    helper: "Customers tap and open a direct WhatsApp chat with your desk.",
  },
  facebook: {
    label: "Facebook Page Link *",
    placeholder: "https://facebook.com/yourpage",
    helper: "Customers tap or scan straight to your Facebook Page.",
  },
  "qr-only": {
    label: "Destination Link *",
    placeholder: "https://g.page/r/your-business/review",
    helper: "Printed permanently into the high-contrast UV QR code (Non-NFC stand).",
  },
  custom: {
    label: "Destination Link *",
    placeholder: "https://tapforreview.in",
    helper: "Required to encode your stand hardware.",
  },
};

export interface Product {
  id: string;
  slug: string;
  legacyPaths: string[];
  indexLabel: string;
  sku: string;
  name: string;
  shortName: string;
  price: number;
  category: "Reviews" | "Social" | "QR Only" | "Custom";
  theme: ProductTheme;
  formFactor: StandFormFactor;
  hasNfc: boolean;
  techLabel: "NFC Tap + Camera QR" | "Camera QR Scan Only (No NFC)";
  headline: [string, string];
  subtitle: string;
  dimensions: string;
  material: string;
  weight: string;
  mounting: string;
  inBox: string;
  qrUrl: string;
  specs: string[];
  image: string;
  badge?: string;
}

export const COUPONS: CouponOffer[] = [
  {
    code: "TAP5",
    minQty: 5,
    discountPct: 5,
    title: "5% off",
    subtitle: "5 to 9 units",
  },
  {
    code: "BULK10",
    minQty: 10,
    discountPct: 10,
    title: "10% off",
    subtitle: "10 to 24 units",
  },
  {
    code: "PRO15",
    minQty: 25,
    discountPct: 15,
    title: "15% off",
    subtitle: "25+ units",
  },
];

export const WHATSAPP_PHONE = "919150114327";

export const PRODUCTS: Product[] = [
  {
    id: "google-review-display",
    slug: "google-review-display",
    legacyPaths: ["/products/google-review-stand.html", "/products/google-review-stand"],
    indexLabel: "01",
    sku: "TFR-GRD-999",
    name: "Google Review Display",
    shortName: "Google Display",
    price: 999,
    category: "Reviews",
    theme: "google",
    formFactor: "stand",
    hasNfc: true,
    techLabel: "NFC Tap + Camera QR",
    headline: ["Review us", "on Google"],
    subtitle: "A tall, easy-to-spot counter stand with NFC tap and QR scan access to your Google review page.",
    dimensions: "120 × 175 × 55 mm (4 mm panel)",
    material: "Satin-white cast acrylic with removable base",
    weight: "145 g",
    mounting: "Freestanding counter L-stand",
    inBox: "1 Google Review Display, Cleaning Wipe",
    qrUrl: "https://tapforreview.in/products/google-review-stand.html",
    specs: ["120 × 175 × 55 mm", "NTAG215 NFC + QR", "Cast Acrylic", "Zero Monthly Fee"],
    image: MEDIA.googleDisplay,
    badge: "Most Popular",
  },
  {
    id: "nfc-review-card",
    slug: "smart-tap-review-card",
    legacyPaths: ["/products/nfc-review-card.html", "/products/nfc-review-card"],
    indexLabel: "02",
    sku: "TFR-CARD-499",
    name: "Smart Tap Review Card",
    shortName: "Review Card",
    price: 499,
    category: "Reviews",
    theme: "google",
    formFactor: "card",
    hasNfc: true,
    techLabel: "NFC Tap + Camera QR",
    headline: ["Tap or Scan", "Google Review"],
    subtitle: "A compact wallet-sized review card for restaurant bill folders, desks and handovers.",
    dimensions: "85.6 × 54 × 0.85 mm (CR80 Card)",
    material: "800-micron matte laminated waterproof PVC",
    weight: "7 g",
    mounting: "Handheld or bill presenter sleeve",
    inBox: "1 Smart Tap Review Card (NFC + QR)",
    qrUrl: "https://tapforreview.in/products/nfc-review-card.html",
    specs: ["85.6 × 54 mm PVC", "NTAG215 NFC + QR", "Waterproof", "Bill Folder Ready"],
    image: MEDIA.reviewCard,
  },
  {
    id: "google-review-square-smart-tap",
    slug: "google-review-square",
    legacyPaths: [
      "/products/smart-tap-google-review-stand.html",
      "/products/smart-tap-google-review-stand",
    ],
    indexLabel: "03",
    sku: "TFR-GRS-799",
    name: "Google Review Square Smart Tap",
    shortName: "Google Square",
    price: 799,
    category: "Reviews",
    theme: "google",
    formFactor: "square",
    hasNfc: true,
    techLabel: "NFC Tap + Camera QR",
    headline: ["We value your", "Google Review"],
    subtitle: "A compact square plaque with 3M backing for reception glass, mirrors and billing desks.",
    dimensions: "100 × 100 × 4 mm",
    material: "Matte white cast acrylic with 3M VHB backing",
    weight: "58 g",
    mounting: "3M adhesive mount or flat placement",
    inBox: "1 Google Review Square Smart Tap",
    qrUrl: "https://tapforreview.in/products/smart-tap-google-review-stand.html",
    specs: ["100 × 100 × 4 mm", "NTAG215 NFC + QR", "3M Adhesive Mount", "Splash-Proof"],
    image: MEDIA.googleSquare,
    badge: "3M Square",
  },
  {
    id: "whatsapp-stand",
    slug: "whatsapp-stand",
    legacyPaths: ["/products/smart-tap-whatsapp-stand.html", "/products/smart-tap-whatsapp-stand"],
    indexLabel: "04",
    sku: "TFR-WA-1199",
    name: "WhatsApp Stand",
    shortName: "WhatsApp Stand",
    price: 1199,
    category: "Social",
    theme: "whatsapp",
    formFactor: "stand",
    hasNfc: true,
    techLabel: "NFC Tap + Camera QR",
    headline: ["Chat with us", "on WhatsApp"],
    subtitle: "Let walk-in visitors start a WhatsApp enquiry, catalogue request or booking in one tap.",
    dimensions: "120 × 175 × 55 mm (4 mm panel)",
    material: "Satin-white cast acrylic with removable base",
    weight: "145 g",
    mounting: "Freestanding counter L-stand",
    inBox: "1 Pre-programmed WhatsApp NFC + QR Stand",
    qrUrl: "https://tapforreview.in/products/smart-tap-whatsapp-stand.html",
    specs: ["120 × 175 × 55 mm", "Direct WhatsApp NFC + QR", "Cast Acrylic", "No Saved Number"],
    image: MEDIA.whatsappStand,
  },
  {
    id: "instagram-stand",
    slug: "instagram-stand",
    legacyPaths: ["/products/smart-tap-instagram-stand.html", "/products/smart-tap-instagram-stand"],
    indexLabel: "05",
    sku: "TFR-IG-1199",
    name: "Instagram Stand",
    shortName: "Instagram Stand",
    price: 1199,
    category: "Social",
    theme: "instagram",
    formFactor: "stand",
    hasNfc: true,
    techLabel: "NFC Tap + Camera QR",
    headline: ["Follow us", "on Instagram"],
    subtitle: "Help customers open and follow your Instagram profile directly at the counter.",
    dimensions: "120 × 175 × 55 mm (4 mm panel)",
    material: "Satin-white cast acrylic with removable base",
    weight: "145 g",
    mounting: "Freestanding reception stand",
    inBox: "1 Pre-programmed Instagram NFC + QR Stand",
    qrUrl: "https://tapforreview.in/products/smart-tap-instagram-stand.html",
    specs: ["120 × 175 × 55 mm", "Profile Deep-Link", "NTAG215 NFC + QR", "Zero Monthly Fee"],
    image: MEDIA.instagramStand,
  },
  {
    id: "facebook-stand",
    slug: "facebook-stand",
    legacyPaths: ["/products/smart-tap-facebook-stand.html", "/products/smart-tap-facebook-stand"],
    indexLabel: "06",
    sku: "TFR-FB-1199",
    name: "Facebook Stand",
    shortName: "Facebook Stand",
    price: 1199,
    category: "Social",
    theme: "facebook",
    formFactor: "stand",
    hasNfc: true,
    techLabel: "NFC Tap + Camera QR",
    headline: ["Like & Follow", "on Facebook"],
    subtitle: "A dedicated counter display that opens your Facebook Page for follows and check-ins.",
    dimensions: "120 × 175 × 55 mm (4 mm panel)",
    material: "Satin-white cast acrylic with removable base",
    weight: "145 g",
    mounting: "Freestanding reception stand",
    inBox: "1 Pre-programmed Facebook NFC + QR Stand",
    qrUrl: "https://tapforreview.in/products/smart-tap-facebook-stand.html",
    specs: ["120 × 175 × 55 mm", "Facebook Page NFC + QR", "Cast Acrylic", "Zero Monthly Fee"],
    image: MEDIA.facebookStand,
  },
  {
    id: "qr-scan-stand",
    slug: "qr-scan-stand",
    legacyPaths: ["/products/qr-only-stand", "/products/qr-scan-card"],
    indexLabel: "07",
    sku: "TFR-QR-399",
    name: "QR Scan Stand",
    shortName: "QR Scan Only",
    price: 399,
    category: "QR Only",
    theme: "qr-only",
    formFactor: "stand",
    hasNfc: false,
    techLabel: "Camera QR Scan Only (No NFC)",
    headline: ["Scan QR", "to Review"],
    subtitle: "Camera-scan-only tabletop stand without an NFC chip for budget multi-table setups.",
    dimensions: "110 × 155 × 50 mm (3 mm panel)",
    material: "Matte white extruded acrylic with snap base",
    weight: "105 g",
    mounting: "Freestanding table stand",
    inBox: "1 Non-NFC Printed QR Stand",
    qrUrl: "https://tapforreview.in/products/google-review-stand.html",
    specs: ["110 × 155 × 50 mm", "No NFC Chip", "UV Camera QR", "Tabletop Entry"],
    image: MEDIA.qrScanStand,
    badge: "QR Only",
  },
  {
    id: "custom-brand-stand",
    slug: "custom-brand-stand",
    legacyPaths: [
      "/products/smart-tap-custom-brand-stand.html",
      "/products/smart-tap-custom-brand-stand",
    ],
    indexLabel: "08",
    sku: "TFR-CUSTOM-1499",
    name: "Custom Brand Stand",
    shortName: "Custom NFC + QR",
    price: 1499,
    category: "Custom",
    theme: "custom",
    formFactor: "stand",
    hasNfc: true,
    techLabel: "NFC Tap + Camera QR",
    headline: ["Your Brand", "Smart Tap"],
    subtitle: "Your logo, heading and any destination link printed on 4 mm satin acrylic with NFC and QR.",
    dimensions: "120 × 175 × 55 mm (4 mm panel)",
    material: "Satin-white cast acrylic, UV edge-to-edge print",
    weight: "145 g",
    mounting: "Freestanding counter L-stand",
    inBox: "1 Custom Brand Stand (NFC + QR), Digital Proof",
    qrUrl: "https://tapforreview.in/products/smart-tap-custom-brand-stand.html",
    specs: ["120 × 175 × 55 mm", "Custom Logo", "NTAG215 NFC + QR", "Digital Mockup"],
    image: MEDIA.customBrandStand,
    badge: "Custom",
  },
  {
    id: "custom-qr-stand",
    slug: "custom-qr-stand",
    legacyPaths: ["/products/custom-qr-only-stand"],
    indexLabel: "09",
    sku: "TFR-CQR-499",
    name: "Custom QR Scan Stand",
    shortName: "Custom QR Only",
    price: 499,
    category: "QR Only",
    theme: "qr-only",
    formFactor: "stand",
    hasNfc: false,
    techLabel: "Camera QR Scan Only (No NFC)",
    headline: ["Your Brand", "Scan QR"],
    subtitle: "Custom logo and headline camera-scan stand without NFC hardware for table menus or reviews.",
    dimensions: "110 × 155 × 50 mm (3 mm panel)",
    material: "Matte white extruded acrylic with snap base",
    weight: "105 g",
    mounting: "Freestanding table stand",
    inBox: "1 Custom Non-NFC QR Stand, Digital Proof",
    qrUrl: "https://tapforreview.in/products/smart-tap-custom-brand-stand.html",
    specs: ["110 × 155 × 50 mm", "No NFC Chip", "Custom Logo", "Camera QR Only"],
    image: MEDIA.qrScanStand,
    badge: "QR Only",
  },
];

export const SHOWCASE_PRODUCTS = PRODUCTS;

export function findProductBySlugOrLegacy(pathOrSlug: string): Product | undefined {
  const clean = pathOrSlug.trim().toLowerCase().replace(/\/+$/, "");
  const fullPath = clean.startsWith("/products/") ? clean : `/products/${clean}`;
  return PRODUCTS.find(
    (p) =>
      p.slug.toLowerCase() === clean ||
      p.id.toLowerCase() === clean ||
      p.legacyPaths.some((lp) => lp.toLowerCase() === fullPath || lp.toLowerCase() === clean)
  );
}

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
