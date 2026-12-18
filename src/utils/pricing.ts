export interface TierInfo {
  key: "1-4" | "5-9" | "10-24" | "25-49" | "50-99" | "100+";
  label: string;
  minQty: number;
  discountPercent: number;
  code?: string;
}

export const VOLUME_TIERS: TierInfo[] = [
  { key: "1-4", label: "1–4 units", minQty: 1, discountPercent: 0 },
  { key: "5-9", label: "5–9 units", minQty: 5, discountPercent: 5, code: "TAP5" },
  { key: "10-24", label: "10–24 units", minQty: 10, discountPercent: 10, code: "BULK10" },
  { key: "25-49", label: "25–49 units", minQty: 25, discountPercent: 15, code: "PRO15" },
  { key: "50-99", label: "50–99 units", minQty: 50, discountPercent: 20, code: "BULK20" },
  { key: "100+", label: "100+ units", minQty: 100, discountPercent: 25, code: "FLEET25" },
];

export function getTierForUnits(totalUnits: number): TierInfo {
  if (totalUnits >= 100) return VOLUME_TIERS[5];
  if (totalUnits >= 50) return VOLUME_TIERS[4];
  if (totalUnits >= 25) return VOLUME_TIERS[3];
  if (totalUnits >= 10) return VOLUME_TIERS[2];
  if (totalUnits >= 5) return VOLUME_TIERS[1];
  return VOLUME_TIERS[0];
}

export function formatINR(amount: number): string {
  return "₹" + Math.round(amount).toLocaleString("en-IN");
}

export const FREE_SHIPPING_THRESHOLD = 999;
export const FLAT_SHIPPING_FEE = 79;
export const WHATSAPP_NUMBER = "919150114327";
export const PHONE_DISPLAY = "+91 91501 14327";
export const SUPPORT_EMAIL = "support@tapforreview.in";
export const PAYMENT_METHODS_SUMMARY =
  "UPI (GPay, PhonePe, Paytm), IMPS / NEFT Bank Transfer, Debit/Credit Cards via WhatsApp Order Confirmation";
export const PRICING_GST_NOTICE =
  "All listed prices are final all-inclusive amounts. Supplied as an unregistered small business (no separate GST charged or GSTIN invoice issued).";
