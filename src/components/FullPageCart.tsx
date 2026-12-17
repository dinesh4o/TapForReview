import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, ArrowLeft, ArrowRight, Check, Minus, Plus, ShoppingBag, Tag } from "lucide-react";
import {
  COUPONS,
  LINK_PROMPTS,
  PRODUCTS,
  WHATSAPP_PHONE,
  formatINR,
  getBestEligibleCoupon,
  type Product,
} from "../data/products";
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
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [manuallyCleared, setManuallyCleared] = useState(false);
  const [codeInput, setCodeInput] = useState("");
  const [couponError, setCouponError] = useState<string | null>(null);
  const [missingWarning, setMissingWarning] = useState<string | null>(null);
  const linkInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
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
    const best = getBestEligibleCoupon(totalUnits);
    if (!best) {
      setAppliedCode(null);
      setManuallyCleared(false);
      return;
    }
    if (!manuallyCleared) {
      setAppliedCode(best.code);
    } else if (appliedCode) {
      const current = COUPONS.find((c) => c.code === appliedCode);
      if (!current || totalUnits < current.minQty) {
        setAppliedCode(null);
      }
    }
  }, [totalUnits, manuallyCleared, appliedCode]);

  const activeCoupon = COUPONS.find((c) => c.code === appliedCode && totalUnits >= c.minQty) ?? null;
  const discountAmount = activeCoupon ? Math.round((subtotal * activeCoupon.discountPct) / 100) : 0;
  const finalTotal = Math.max(0, subtotal - discountAmount);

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
    setManuallyCleared(false);
    setAppliedCode(match.code);
    setCodeInput("");
  };

  const handleBoostFirstItem = (addQty: number) => {
    const first = resolvedItems[0];
    if (!first) return;
    setManuallyCleared(false);
    onUpdateQty(first.product.id, first.qty + addQty);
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
    lines.push(`Estimated Total: ${formatINR(finalTotal)} (before GST & shipping)`);
    if (businessName.trim()) lines.push(`Business: ${businessName.trim()}`);
    if (cityNote.trim()) lines.push(`City / Notes: ${cityNote.trim()}`);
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
    const text = encodeURIComponent(buildOrderLines().join("\n"));
    window.open(`https://wa.me/${WHATSAPP_PHONE}?text=${text}`, "_blank", "noopener,noreferrer");
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="page-shell"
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
            <button type="button" className="hero-cta-btn" onClick={onAddStarterPack}>
              <span>Add 3-Card Counter Pack (₹1,797)</span>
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
            <h1 className="page-title">Your Cart ({totalUnits})</h1>
            <p className="page-sub">
              Mix any cards—apply bulk coupons directly below based on your total piece count.
            </p>

            <div className="cart-items-list">
              <AnimatePresence initial={false}>
                {resolvedItems.map((entry) => {
                  const thumb = thumbnails[entry.product.id];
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
                          <img src={thumb} alt={entry.product.name} width={80} height={90} />
                        )}
                      </div>

                      <div className="cart-item-meta">
                        <h3>{entry.product.name}</h3>
                        <p>
                          {formatINR(entry.product.price)} / card · {entry.product.hasNfc ? "NFC + QR" : "QR Only"}
                        </p>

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
                            {entry.linkNote?.trim() ? "✓ Link ready" : "Required"}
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

            {/* Swiggy-style Coupons & Offers Section */}
            <div className="coupons-section" aria-label="Coupons and volume offers">
              <div className="coupons-head">
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Tag size={16} strokeWidth={1.7} />
                  <h2>Coupons &amp; Volume Offers</h2>
                </div>
                <span className="coupons-count">{totalUnits} pcs in cart</span>
              </div>

              <div className="coupon-input-row">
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

              <div className="coupon-cards-grid">
                {COUPONS.map((c) => {
                  const unlocked = totalUnits >= c.minQty;
                  const isApplied = activeCoupon?.code === c.code;
                  const needed = Math.max(0, c.minQty - totalUnits);
                  const potentialSave = Math.round((subtotal * c.discountPct) / 100);

                  return (
                    <motion.div
                      key={c.code}
                      layout
                      className={`coupon-card${isApplied ? " is-applied" : ""}${!unlocked ? " is-locked" : ""}`}
                    >
                      <div className="coupon-left-rail">
                        <span>{c.discountPct}% OFF</span>
                      </div>

                      <div className="coupon-body">
                        <div className="coupon-top-row">
                          <span className="coupon-code-badge">{c.code}</span>

                          {isApplied ? (
                            <button
                              type="button"
                              className="coupon-action-btn is-applied"
                              onClick={() => {
                                setManuallyCleared(true);
                                setAppliedCode(null);
                              }}
                            >
                              <Check size={12} />
                              <span>Applied</span>
                            </button>
                          ) : unlocked ? (
                            <button
                              type="button"
                              className="coupon-action-btn"
                              onClick={() => {
                                setManuallyCleared(false);
                                setAppliedCode(c.code);
                                setCouponError(null);
                              }}
                            >
                              Apply
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="coupon-unlock-btn"
                              onClick={() => handleBoostFirstItem(needed)}
                            >
                              +{needed} pcs to unlock
                            </button>
                          )}
                        </div>

                        <p className="coupon-title">
                          {c.title} · Save {formatINR(potentialSave)}
                        </p>
                        <p className="coupon-sub">
                          {unlocked
                            ? `${c.subtitle} — Eligible now`
                            : `${c.subtitle} (add ${needed} more)`}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>

          <aside className="cart-summary-card" aria-label="Order summary">
            <h2>Bill Summary</h2>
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
              <span>Free</span>
            </div>

            <div className="summary-total">
              <span>To Pay</span>
              <span>{formatINR(finalTotal)}</span>
            </div>

            {activeCoupon && (
              <div className="savings-banner">
                You save {formatINR(discountAmount)} with <strong>{activeCoupon.code}</strong>
              </div>
            )}

            <div className="summary-fields">
              <input
                type="text"
                placeholder="Your business name (optional)"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
              />
              <input
                type="text"
                placeholder="Delivery city / notes"
                value={cityNote}
                onChange={(e) => setCityNote(e.target.value)}
              />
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

            <div className="trust-strip">
              <span>✓ Free Logo Mockup</span>
              <span>✓ Zero Monthly Fee</span>
              <span>✓ Pan-India Shipping</span>
            </div>
          </aside>
        </div>
      )}

      {/* Standalone floating Slide-to-Order pill (no background container) in mobile view */}
      {isMobileView && resolvedItems.length > 0 && (
        <div className="mobile-slide-only-float" aria-label="Checkout">
          <SlideConfirm
            width={Math.min(340, Math.max(256, viewportW - 36))}
            label={`Slide to order · ${formatINR(finalTotal)}`}
            confirmedLabel="Order Sent!"
            canConfirm={!missingLinkEntry}
            onBlocked={handleBlockedCheckout}
            onConfirm={handleWhatsAppCheckout}
          />
        </div>
      )}
    </motion.section>
  );
}
