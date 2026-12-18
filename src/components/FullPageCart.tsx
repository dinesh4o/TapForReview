import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import {
  CouponDissolveOverlay,
  MiniAppliedCoupon,
  RollingPrice,
  ScallopCheckSeal,
  type DissolveBurstRequest,
} from "./CouponDissolve";
import {
  COUPONS,
  LINK_PROMPTS,
  PRODUCTS,
  WHATSAPP_PHONE,
  formatINR,
  getBestEligibleCoupon,
  type Product,
} from "../data/products";
import {
  FLAT_SHIPPING_FEE,
  FREE_SHIPPING_THRESHOLD,
  PAYMENT_METHODS_SUMMARY,
  PRICING_GST_NOTICE,
} from "../utils/pricing";
import { trackWhatsAppOrderConversion } from "../utils/analytics";
import { validateIndianPin } from "../utils/whatsapp";
import type { AppView } from "./Header";
import { SlideConfirm } from "./SlideToConfirm";

export interface CartItem {
  productId: string;
  qty: number;
  linkNote?: string;
}

interface FullPageCartProps {
  items: CartItem[];
  thumbnails: Record<string, string>;
  onUpdateQty: (productId: string, qty: number) => void;
  onUpdateLinkNote: (productId: string, note: string) => void;
  onRemove: (productId: string) => void;
  onAddStarterPack: () => void;
  onNavigate: (view: AppView) => void;
}

export function FullPageCart({
  items,
  thumbnails,
  onUpdateQty,
  onUpdateLinkNote,
  onRemove,
  onAddStarterPack,
  onNavigate,
}: FullPageCartProps) {
  const [businessName, setBusinessName] = useState("");
  const [cityNote, setCityNote] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("UPI (GPay / PhonePe / Paytm) after digital proof");
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [showCodeDrawer, setShowCodeDrawer] = useState(false);
  const [codeInput, setCodeInput] = useState("");
  const [couponError, setCouponError] = useState<string | null>(null);
  const [missingWarning, setMissingWarning] = useState<string | null>(null);
  const [dissolvingCode, setDissolvingCode] = useState<string | null>(null);
  const [dissolveBurst, setDissolveBurst] = useState<DissolveBurstRequest | null>(null);
  const [pricePulseKey, setPricePulseKey] = useState(0);
  const linkInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const desktopTotalTargetRef = useRef<HTMLDivElement | null>(null);
  const mobileTotalTargetRef = useRef<HTMLDivElement | null>(null);
  const ticketRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const pendingCodeRef = useRef<string | null>(null);
  const [viewportW, setViewportW] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth : 1200
  );

  useEffect(() => {
    const onResize = () => setViewportW(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const isMobileView = viewportW <= 860;

  const resolvedItems = items
    .map((entry) => {
      const product = PRODUCTS.find((p) => p.id === entry.productId);
      return product ? { ...entry, product } : null;
    })
    .filter((x): x is CartItem & { product: Product } => Boolean(x));

  const totalUnits = resolvedItems.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = resolvedItems.reduce((sum, item) => sum + item.product.price * item.qty, 0);

  useEffect(() => {
    if (!appliedCode) return;
    const current = COUPONS.find((c) => c.code === appliedCode);
    if (!current || totalUnits < current.minQty) {
      setAppliedCode(null);
    }
  }, [totalUnits, appliedCode]);

  const activeCoupon = COUPONS.find((c) => c.code === appliedCode && totalUnits >= c.minQty) ?? null;
  const bestEligibleCoupon = getBestEligibleCoupon(totalUnits);
  const discountAmount = activeCoupon ? Math.round((subtotal * activeCoupon.discountPct) / 100) : 0;
  const afterDiscount = Math.max(0, subtotal - discountAmount);
  const shippingFee = afterDiscount >= FREE_SHIPPING_THRESHOLD || afterDiscount === 0 ? 0 : FLAT_SHIPPING_FEE;
  const finalTotal = afterDiscount + shippingFee;
  const pinStatus = pinCode.trim().length > 0 ? validateIndianPin(pinCode) : null;
  const freeShipMissing = Math.max(0, FREE_SHIPPING_THRESHOLD - afterDiscount);
  const shipProgress = Math.min(100, Math.round((afterDiscount / FREE_SHIPPING_THRESHOLD) * 100));

  const getTicketVariant = (code: string): "prism" | "lavender" | "mint" => {
    if (code === "PRO15") return "mint";
    if (code === "BULK10") return "lavender";
    return "prism";
  };

  const resolveVisibleTargetRect = (): DOMRect => {
    const dEl = desktopTotalTargetRef.current;
    if (dEl) {
      const r = dEl.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && r.top >= 40 && r.bottom <= window.innerHeight + 40) {
        return r;
      }
    }
    const mEl = mobileTotalTargetRef.current;
    if (mEl) {
      const r = mEl.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) return r;
    }
    return new DOMRect(window.innerWidth * 0.65, window.innerHeight - 130, 68, 26);
  };

  const launchTicketDissolve = (coupon: (typeof COUPONS)[number], sourceEl: HTMLElement | null) => {
    const sourceRect =
      sourceEl?.getBoundingClientRect() ??
      ticketRefs.current[coupon.code]?.getBoundingClientRect();

    pendingCodeRef.current = coupon.code;
    setCouponError(null);

    if (!sourceRect || sourceRect.width === 0) {
      setAppliedCode(coupon.code);
      setPricePulseKey((k) => k + 1);
      return;
    }

    const targetRect = resolveVisibleTargetRect();
    setDissolvingCode(coupon.code);
    setDissolveBurst({
      id: Date.now(),
      code: coupon.code,
      discountPct: coupon.discountPct,
      variant: getTicketVariant(coupon.code),
      sourceRect,
      targetRect,
    });
  };

  const handleDissolveImpact = useCallback(() => {
    if (pendingCodeRef.current) {
      setAppliedCode(pendingCodeRef.current);
      setPricePulseKey((k) => k + 1);
      pendingCodeRef.current = null;
    }
    setDissolvingCode(null);
  }, []);

  const handleDissolveFinish = useCallback(() => {
    setDissolveBurst(null);
  }, []);

  const handleApplyCouponCode = (raw: string) => {
    const clean = raw.trim().toUpperCase();
    setCouponError(null);
    const match = COUPONS.find((c) => c.code === clean);
    if (!match) {
      setCouponError("Coupon not found. Try TAP5, BULK10, or PRO15.");
      return;
    }
    if (totalUnits < match.minQty) {
      setCouponError(`Add ${match.minQty - totalUnits} more card(s) to unlock ${match.code}.`);
      return;
    }
    setShowCodeDrawer(false);
    setCodeInput("");
    launchTicketDissolve(match, ticketRefs.current[match.code] ?? null);
  };

  const handleTicketTap = (coupon: (typeof COUPONS)[number]) => {
    if (dissolvingCode) return;
    if (totalUnits < coupon.minQty) {
      const first = resolvedItems[0];
      if (!first) return;
      const needed = coupon.minQty - totalUnits;
      onUpdateQty(first.product.id, first.qty + needed);
      window.requestAnimationFrame(() => {
        launchTicketDissolve(coupon, ticketRefs.current[coupon.code] ?? null);
      });
      return;
    }
    launchTicketDissolve(coupon, ticketRefs.current[coupon.code] ?? null);
  };

  const buildOrderLines = () => {
    const lines = ["Hi TapReview, I want to place an order:"];
    for (const item of resolvedItems) {
      const lineTotal = item.product.price * item.qty;
      const linkSuffix = item.linkNote?.trim() ? ` [Link: ${item.linkNote.trim()}]` : "";
      lines.push(`• ${item.product.name} × ${item.qty} (${formatINR(lineTotal)})${linkSuffix}`);
    }
    if (activeCoupon) {
      lines.push(`Coupon ${activeCoupon.code} (${activeCoupon.title}): −${formatINR(discountAmount)}`);
    }
    lines.push(`India Shipping: ${shippingFee === 0 ? "FREE (Order ₹999+)" : formatINR(shippingFee)}`);
    lines.push(`Total Payable: ${formatINR(finalTotal)} (Final all-inclusive; no extra GST)`);
    if (businessName.trim()) lines.push(`Business: ${businessName.trim()}`);
    if (cityNote.trim() || pinCode.trim()) lines.push(`City / PIN: ${[cityNote.trim(), pinCode.trim()].filter(Boolean).join(" - ")}`);
    lines.push(`Preferred Payment: ${paymentMethod}`);
    return lines;
  };

  const missingLinkEntry = resolvedItems.find((item) => !item.linkNote?.trim()) ?? null;

  const handleBlockedCheckout = () => {
    if (!missingLinkEntry) return;
    setMissingWarning(
      `Please enter the mandatory destination link for "${missingLinkEntry.product.name}" before ordering.`
    );
    const el = linkInputRefs.current[missingLinkEntry.product.id];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      window.setTimeout(() => el.focus(), 220);
    }
  };

  const handleWhatsAppCheckout = () => {
    if (missingLinkEntry) {
      handleBlockedCheckout();
      return;
    }
    setMissingWarning(null);
    trackWhatsAppOrderConversion({
      items: resolvedItems.map((i) => ({
        item_id: i.product.id,
        item_name: i.product.name,
        price: i.product.price,
        quantity: i.qty,
        item_category: i.product.category,
      })),
      totalINR: finalTotal,
      method: "cart_checkout",
    });
    const text = encodeURIComponent(buildOrderLines().join("\n"));
    window.open(`https://wa.me/${WHATSAPP_PHONE}?text=${text}`, "_blank", "noopener,noreferrer");
  };

  return (
    <>
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="page-shell page-shell--cart"
      aria-label="Full-page shopping cart"
    >
      <button type="button" className="back-link" onClick={() => onNavigate("home")}>
        <ArrowLeft size={15} />
        <span>Back to 3D Showcase</span>
      </button>

      {resolvedItems.length === 0 ? (
        <div className="empty-cart-box">
          <div className="empty-cart-icon">
            <ShoppingBag size={22} strokeWidth={1.6} />
          </div>
          <h2>Your cart is currently empty</h2>
          <p>
            Pick a Google, Instagram, WhatsApp, QR Scan, or Custom Card—or add our 3-card Counter
            Starter Pack. Volume coupons (TAP5, BULK10, PRO15) unlock automatically from 5 cards
            upward.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center" }}>
            <button
              type="button"
              className="hero-cta-btn"
              onClick={() => {
                onAddStarterPack();
                onNavigate("cart");
              }}
            >
              <span>Add 5-Unit Counter Kit (TAP5 Applied)</span>
              <ArrowRight size={16} className="hero-cta-arrow" />
            </button>
            <button
              type="button"
              className="btn-secondary-outline"
              style={{ width: "auto", padding: "0 22px", height: 50 }}
              onClick={() => onNavigate("products")}
            >
              Browse All Cards
            </button>
          </div>
        </div>
      ) : (
        <div className="cart-layout">
          <div>
            <div className="cart-header-row">
              <div>
                <h1 className="page-title">Your Order ({totalUnits})</h1>
                <p className="page-sub" style={{ marginBottom: 18 }}>
                  Add destination links below for each stand — free digital proof shared before printing.
                </p>
              </div>
            </div>

            {/* Free Courier + Volume Savings Progress Bar */}
            <div className="cart-progress-strip">
              <div className="cps-top">
                <span className="cps-label">
                  <Truck size={14} />
                  {freeShipMissing === 0 ? (
                    <>
                      <strong>Free India Courier</strong> unlocked
                    </>
                  ) : (
                    <>
                      Add <strong>{formatINR(freeShipMissing)}</strong> more for Free India Delivery
                    </>
                  )}
                </span>
                <span className="cps-tier">
                  {activeCoupon
                    ? `${activeCoupon.code} (${activeCoupon.discountPct}% off active)`
                    : `${Math.max(0, 5 - totalUnits)} more for TAP5 (5% off)`}
                </span>
              </div>
              <div className="cps-track" aria-hidden="true">
                <div className="cps-fill" style={{ width: `${shipProgress}%` }} />
              </div>
            </div>

            <div className="cart-items-list">
              <AnimatePresence initial={false}>
                {resolvedItems.map((entry) => {
                  const thumb = entry.product.image || thumbnails[entry.product.id];
                  const lineTotal = entry.product.price * entry.qty;
                  return (
                    <motion.div
                      key={entry.product.id}
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, height: 0, paddingTop: 0, paddingBottom: 0 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      className="cart-item-row"
                    >
                      <div className="cart-item-thumb">
                        {thumb && (
                          <img src={thumb} alt={entry.product.name} width={88} height={88} />
                        )}
                      </div>

                      <div className="cart-item-meta">
                        <div className="cart-item-head">
                          <div>
                            <h3>{entry.product.name}</h3>
                            <p>
                              {formatINR(entry.product.price)} / unit ·{" "}
                              <span className={entry.product.hasNfc ? "cart-tech-nfc" : "cart-tech-qr"}>
                                {entry.product.hasNfc ? "NFC + QR" : "QR Only"}
                              </span>
                            </p>
                          </div>
                          <div className="cart-head-right">
                            <span className="cart-line-price">{formatINR(lineTotal)}</span>
                            <button
                              type="button"
                              className="cart-icon-remove"
                              aria-label={`Remove ${entry.product.name}`}
                              onClick={() => onRemove(entry.product.id)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>

                        <div className="cart-controls-row">
                          <div className="stepper" role="group" aria-label={`Quantity for ${entry.product.name}`}>
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() =>
                                entry.qty > 1
                                  ? onUpdateQty(entry.product.id, entry.qty - 1)
                                  : onRemove(entry.product.id)
                              }
                            >
                              <Minus size={14} />
                            </button>
                            <span>{entry.qty}</span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() => onUpdateQty(entry.product.id, entry.qty + 1)}
                            >
                              <Plus size={14} />
                            </button>
                          </div>

                          {[5, 10, 25].map((pack) => (
                            <button
                              key={pack}
                              type="button"
                              className={`qty-pill${entry.qty === pack ? " is-selected" : ""}`}
                              onClick={() => onUpdateQty(entry.product.id, pack)}
                            >
                              {pack} pcs
                            </button>
                          ))}
                        </div>

                        <div className="cart-link-field-head">
                          <label htmlFor={`cart-link-${entry.product.id}`}>
                            {LINK_PROMPTS[entry.product.theme].label}
                          </label>
                          <span
                            className={`cart-link-status ${
                              entry.linkNote?.trim() ? "is-ready" : "is-missing"
                            }`}
                          >
                            {entry.linkNote?.trim() ? "✓ Link set" : "Required"}
                          </span>
                        </div>
                        <input
                          ref={(node) => {
                            linkInputRefs.current[entry.product.id] = node;
                          }}
                          id={`cart-link-${entry.product.id}`}
                          type="text"
                          placeholder={LINK_PROMPTS[entry.product.theme].placeholder}
                          value={entry.linkNote ?? ""}
                          onChange={(e) => {
                            setMissingWarning(null);
                            onUpdateLinkNote(entry.product.id, e.target.value);
                          }}
                          className={`cart-link-input${!entry.linkNote?.trim() ? " is-missing" : ""}`}
                        />
                      </div>

                      <div className="cart-item-right">
                        <span className="cart-line-price">{formatINR(lineTotal)}</span>
                        <button
                          type="button"
                          className="remove-btn"
                          onClick={() => onRemove(entry.product.id)}
                        >
                          Remove
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            {/* Perforated Dissolving Coupon Showcase (@AetherMaker / Bencho-inspired) */}
            <div className="coupons-section coupons-section--ticket" aria-label="Coupons and volume offers">
              <div className="coupons-head">
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <h2>Coupons</h2>
                  <span className="coupons-count">{totalUnits} pcs in cart</span>
                </div>
                <button
                  type="button"
                  className="coupons-add-toggle"
                  onClick={() => {
                    setShowCodeDrawer((s) => !s);
                    setCouponError(null);
                  }}
                >
                  {showCodeDrawer ? "Hide code" : "Add a coupon"}
                </button>
              </div>

              <AnimatePresence initial={false}>
                {showCodeDrawer && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22 }}
                    style={{ overflow: "hidden" }}
                  >
                    <div className="coupon-input-row" style={{ marginBottom: couponError ? 6 : 14 }}>
                      <input
                        type="text"
                        placeholder="Enter coupon code (TAP5, BULK10, PRO15)"
                        value={codeInput}
                        onChange={(e) => {
                          setCodeInput(e.target.value);
                          setCouponError(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleApplyCouponCode(codeInput);
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => handleApplyCouponCode(codeInput)}
                        disabled={!codeInput.trim()}
                      >
                        Apply
                      </button>
                    </div>
                    {couponError && <p className="coupon-error">{couponError}</p>}
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence mode="wait">
                {activeCoupon ? (
                  <motion.div
                    key={`applied-${activeCoupon.code}`}
                    initial={{ opacity: 0, scale: 0.96, y: 4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: -4 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="coupon-applied-banner"
                  >
                    <div className="cab-left">
                      <ScallopCheckSeal />
                      <div className="cab-text">
                        <strong>{activeCoupon.code} applied</strong>
                        <span>
                          {activeCoupon.discountPct}% off · −{formatINR(discountAmount)}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="cab-remove-btn"
                      aria-label={`Remove ${activeCoupon.code} coupon`}
                      onClick={() => {
                        setAppliedCode(null);
                        setPricePulseKey((k) => k + 1);
                      }}
                    >
                      <X size={14} strokeWidth={2.2} />
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="ticket-carousel"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="coupon-tickets-rail"
                    role="list"
                  >
                    {COUPONS.map((c) => {
                      const unlocked = totalUnits >= c.minQty;
                      const needed = Math.max(0, c.minQty - totalUnits);
                      const isDissolving = dissolvingCode === c.code;
                      const variant = getTicketVariant(c.code);

                      return (
                        <button
                          key={c.code}
                          ref={(node) => {
                            ticketRefs.current[c.code] = node;
                          }}
                          type="button"
                          role="listitem"
                          onClick={() => handleTicketTap(c)}
                          aria-label={
                            unlocked
                              ? `Tap to apply ${c.code} (${c.discountPct}% off)`
                              : `Add ${needed} more to unlock and apply ${c.code}`
                          }
                          className={`coupon-ticket is-${variant}${
                            unlocked ? " is-eligible" : " is-locked"
                          }${isDissolving ? " is-dissolving" : ""}${
                            bestEligibleCoupon?.code === c.code ? " is-recommended" : ""
                          }`}
                        >
                          <div className="ct-left">
                            <span className="ct-brand">tapforreview</span>
                            <strong className="ct-code">{c.code}</strong>
                            <span className="ct-hint">
                              {unlocked ? "Tap to apply" : `+${needed} pcs · unlock`}
                            </span>
                          </div>
                          <div className="ct-right">
                            <span className="ct-pct">{c.discountPct}%</span>
                          </div>
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <aside className="cart-summary-card" aria-label="Order summary">
            <div className="cart-summary-head">
              <h2>Order Summary</h2>
              <span>{totalUnits} {totalUnits === 1 ? "unit" : "units"}</span>
            </div>

            <div className="summary-line">
              <span>Item Total ({totalUnits} pcs)</span>
              <span>{formatINR(subtotal)}</span>
            </div>

            <AnimatePresence initial={false}>
              {activeCoupon && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="summary-line is-discount"
                >
                  <span>Coupon ({activeCoupon.code} · {activeCoupon.discountPct}% off)</span>
                  <span>−{formatINR(discountAmount)}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="summary-line">
              <span>Digital Design Mockup</span>
              <span style={{ color: "#15803d", fontWeight: 600 }}>Free</span>
            </div>

            <div className="summary-line">
              <span>India Courier Shipping</span>
              <span>{shippingFee === 0 ? "FREE (Order ₹999+)" : formatINR(shippingFee)}</span>
            </div>

            <div className="summary-total">
              <span>Total Payable</span>
              <div className="summary-total-right" ref={desktopTotalTargetRef}>
                <AnimatePresence mode="popLayout">
                  {activeCoupon && (
                    <MiniAppliedCoupon
                      key={activeCoupon.code}
                      code={activeCoupon.code}
                      discountPct={activeCoupon.discountPct}
                      variant={getTicketVariant(activeCoupon.code)}
                    />
                  )}
                </AnimatePresence>
                <RollingPrice formatted={formatINR(finalTotal)} pulseKey={pricePulseKey} />
              </div>
            </div>

            {activeCoupon && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="savings-banner"
              >
                You save {formatINR(discountAmount)} with <strong>{activeCoupon.code}</strong>
              </motion.div>
            )}

            <div className="summary-fields">
              <input
                type="text"
                placeholder="Your business name (optional)"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
              />
              <div className="summary-field-pair">
                <input
                  type="text"
                  placeholder="Delivery city / state"
                  value={cityNote}
                  onChange={(e) => setCityNote(e.target.value)}
                />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="6-digit PIN"
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                />
              </div>
              {pinStatus && (
                <p style={{ margin: "0 0 2px", fontSize: 12, color: pinStatus.valid ? "#15803d" : "#b91c1c" }}>
                  {pinStatus.regionLabel}: {pinStatus.eta}
                </p>
              )}
              <div className="cart-pay-grid" role="group" aria-label="Preferred payment option">
                {[
                  {
                    label: "UPI Apps",
                    value: "UPI (GPay / PhonePe / Paytm) after digital proof",
                  },
                  {
                    label: "IMPS / NEFT",
                    value: "IMPS / NEFT Bank Transfer",
                  },
                  {
                    label: "Card Link",
                    value: "Cards / Payment Link after digital proof",
                  },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    className={`cart-pay-pill${paymentMethod === opt.value ? " is-active" : ""}`}
                    onClick={() => setPaymentMethod(opt.value)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="cart-gst-note">
              <strong>All-Inclusive Pricing:</strong> {PRICING_GST_NOTICE}
              <br />
              <strong>Payments:</strong> {PAYMENT_METHODS_SUMMARY}
            </div>

            {missingWarning && (
              <div className="cart-missing-alert" role="alert">
                <AlertCircle size={15} />
                <span>{missingWarning}</span>
              </div>
            )}

            {!isMobileView && (
              <div className="summary-actions">
                <div className="cart-slide-wrap">
                  <SlideConfirm
                    width={320}
                    label="Slide to order on WhatsApp"
                    confirmedLabel="Order Sent!"
                    canConfirm={!missingLinkEntry}
                    onBlocked={handleBlockedCheckout}
                    onConfirm={handleWhatsAppCheckout}
                  />
                </div>
              </div>
            )}

            <div className="cart-assurance-row">
              <span><ShieldCheck size={13} /> 1-Yr Replacement</span>
              <span>✓ Free Logo Proof</span>
              <span>✓ Zero Monthly Fee</span>
            </div>
          </aside>
        </div>
      )}
    </motion.section>

      {/* Full-viewport 60fps Particle Dissolve Overlay */}
      <CouponDissolveOverlay
        burst={dissolveBurst}
        onImpact={handleDissolveImpact}
        onFinish={handleDissolveFinish}
      />

      {/* Standalone floating Total + Slide-to-Order pill cleanly anchored above mobile dock */}
      {isMobileView && resolvedItems.length > 0 && (
        <div className="mobile-slide-only-float" aria-label="Checkout">
          <div className="mobile-checkout-bar">
            <div className="mcb-top" ref={mobileTotalTargetRef}>
              <div className="mcb-left">
                <span className="mcb-label">Total</span>
                {activeCoupon && (
                  <span className="mcb-saved">You save {formatINR(discountAmount)}</span>
                )}
              </div>
              <div className="mcb-right">
                <AnimatePresence mode="popLayout">
                  {activeCoupon && (
                    <MiniAppliedCoupon
                      key={activeCoupon.code}
                      code={activeCoupon.code}
                      discountPct={activeCoupon.discountPct}
                      variant={getTicketVariant(activeCoupon.code)}
                    />
                  )}
                </AnimatePresence>
                <RollingPrice formatted={formatINR(finalTotal)} pulseKey={pricePulseKey} />
              </div>
            </div>
            <SlideConfirm
              width={Math.min(340, Math.max(256, viewportW - 36))}
              label={`Slide to order · ${formatINR(finalTotal)}`}
              confirmedLabel="Order Sent!"
              canConfirm={!missingLinkEntry}
              onBlocked={handleBlockedCheckout}
              onConfirm={handleWhatsAppCheckout}
            />
          </div>
        </div>
      )}
    </>
  );
}
