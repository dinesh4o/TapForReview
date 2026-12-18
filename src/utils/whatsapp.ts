import { WHATSAPP_PHONE, formatINR, getBestEligibleCoupon, type Product } from "../data/products";
import { FLAT_SHIPPING_FEE, FREE_SHIPPING_THRESHOLD } from "./pricing";

export interface CartOrderEntry {
  product: Product;
  qty: number;
  linkNote?: string;
}

export function buildRepoCartWhatsAppMessage(opts: {
  items: CartOrderEntry[];
  businessName?: string;
  cityNote?: string;
  pinCode?: string;
  paymentMethod?: string;
  couponCode?: string | null;
}): string {
  const totalQty = opts.items.reduce((sum, entry) => sum + entry.qty, 0);
  const subtotal = opts.items.reduce((sum, entry) => sum + entry.product.price * entry.qty, 0);
  const coupon = opts.couponCode
    ? getBestEligibleCoupon(totalQty)
    : null;
  const discountAmount = coupon ? Math.round((subtotal * coupon.discountPct) / 100) : 0;
  const afterDiscount = Math.max(0, subtotal - discountAmount);
  const shippingFee =
    afterDiscount >= FREE_SHIPPING_THRESHOLD || afterDiscount === 0 ? 0 : FLAT_SHIPPING_FEE;
  const finalPayable = afterDiscount + shippingFee;

  const lines: string[] = [
    "*NEW ORDER — TAPFORREVIEW*",
    "────────────────────",
    "*ITEMS SELECTED*",
  ];

  opts.items.forEach((entry, idx) => {
    const lineTotal = entry.product.price * entry.qty;
    const techTag = entry.product.hasNfc ? "NFC + QR" : "QR Only · Non-NFC";
    const linkPart = entry.linkNote?.trim() ? `\n   Link: ${entry.linkNote.trim()}` : "";
    lines.push(
      `${idx + 1}. *${entry.product.name} × ${entry.qty}* [${techTag}] = *${formatINR(lineTotal)}*${linkPart}`
    );
  });

  lines.push("");
  lines.push("*SUMMARY*");
  lines.push(`• Item Total (${totalQty} pcs): ${formatINR(subtotal)}`);
  if (coupon && discountAmount > 0) {
    lines.push(`• Coupon ${coupon.code} (${coupon.title}): −${formatINR(discountAmount)}`);
  }
  lines.push(
    `• India Shipping: ${shippingFee === 0 ? "FREE (Order ₹999+)" : formatINR(shippingFee)}`
  );
  lines.push(`• *TOTAL PAYABLE: ${formatINR(finalPayable)}* _(Final price — no extra GST)_`);

  if (opts.businessName?.trim()) lines.push(`• Business Name: *${opts.businessName.trim()}*`);
  if (opts.cityNote?.trim() || opts.pinCode?.trim()) {
    lines.push(
      `• Delivery Location: ${[opts.cityNote?.trim(), opts.pinCode?.trim()].filter(Boolean).join(" - ")}`
    );
  }
  if (opts.paymentMethod?.trim()) {
    lines.push(`• Preferred Payment: ${opts.paymentMethod.trim()}`);
  }
  lines.push("────────────────────");
  lines.push("Please share my *free digital mockup preview* before printing.");

  return lines.join("\n");
}

export function buildRepoCartWhatsAppUrl(
  opts: Parameters<typeof buildRepoCartWhatsAppMessage>[0]
): string {
  const text = buildRepoCartWhatsAppMessage(opts);
  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(text)}`;
}

export function buildQuickWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;
}

export function validateIndianPin(pin: string): {
  valid: boolean;
  regionLabel: string;
  eta: string;
} {
  const cleaned = pin.replace(/\D/g, "");
  if (!/^[1-9]\d{5}$/.test(cleaned)) {
    return {
      valid: false,
      regionLabel: "Invalid PIN code",
      eta: "Enter a valid 6-digit Indian PIN code (e.g. 600001)",
    };
  }

  if (/^600\d{3}$/.test(cleaned)) {
    return {
      valid: true,
      regionLabel: "Chennai Metro Express",
      eta: "1–2 working days delivery",
    };
  }

  if (/^6[0-4]\d{4}$/.test(cleaned)) {
    return {
      valid: true,
      regionLabel: "Tamil Nadu & Puducherry",
      eta: "2–3 working days courier delivery",
    };
  }

  if (/^[56]\d{5}$/.test(cleaned)) {
    return {
      valid: true,
      regionLabel: "South India Express",
      eta: "2–4 working days tracked courier",
    };
  }

  return {
    valid: true,
    regionLabel: "Pan-India Express Courier",
    eta: "3–5 working days delivery across India",
  };
}
