import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  SlidersHorizontal,
} from "lucide-react";
import { SHOWCASE_PRODUCTS, formatINR, type Product } from "../data/products";
import { ThreeStandStage } from "./ThreeStandStage";
import type { AppView } from "./Header";
import type { CartItem } from "./FullPageCart";

interface HomeShowcaseProps {
  activeIdx: number;
  cart: CartItem[];
  onSelectIndex: (idx: number) => void;
  onAddOne: (product: Product) => void;
  onDecrementOne: (productId: string) => void;
  onEditLink: (product: Product) => void;
  onNavigate: (view: AppView) => void;
  onOpenCustomize: (hasNfc: boolean) => void;
  thumbnails: Record<string, string>;
}

export function HomeShowcase({
  activeIdx,
  cart,
  onSelectIndex,
  onAddOne,
  onDecrementOne,
  onEditLink,
  onNavigate,
  onOpenCustomize,
}: HomeShowcaseProps) {
  const safeIdx = activeIdx % SHOWCASE_PRODUCTS.length;
  const activeProduct = SHOWCASE_PRODUCTS[safeIdx] ?? SHOWCASE_PRODUCTS[0];
  const [engaged, setEngaged] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth <= 860 : false
  );
  // Desktop starts cleanly hidden; user opens via the right-edge "Products" button.
  const [sidebarHidden, setSidebarHidden] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth > 860 : true
  );

  useEffect(() => {
    const onResize = () => {
      const mobile = window.innerWidth <= 860;
      setIsMobile(mobile);
      if (mobile) setSidebarHidden(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (engaged) return;
    const timer = window.setInterval(() => {
      onSelectIndex((safeIdx + 1) % SHOWCASE_PRODUCTS.length);
    }, 8500);
    return () => window.clearInterval(timer);
  }, [safeIdx, engaged, onSelectIndex]);

  const stepPrev = () => {
    setEngaged(true);
    onSelectIndex((safeIdx - 1 + SHOWCASE_PRODUCTS.length) % SHOWCASE_PRODUCTS.length);
  };

  const stepNext = () => {
    setEngaged(true);
    onSelectIndex((safeIdx + 1) % SHOWCASE_PRODUCTS.length);
  };

  const activeIsCustom =
    activeProduct.id === "custom-brand-stand" || activeProduct.id === "custom-qr-stand";

  return (
    <section
      className={`showcase-grid${sidebarHidden && !isMobile ? " is-sidebar-hidden" : ""}`}
      aria-label="Tapforreview 3D showcase"
    >
      {/* Left Hero + 3D Studio Stage */}
      <div className="stage-pane">
        <ThreeStandStage product={activeProduct} isMobile={isMobile} />

        <div className="hero-copy-layer">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="hero-eyebrow"
          >
            {activeProduct.hasNfc ? "NFC & QR SMART STANDS" : "CAMERA QR ONLY — NO NFC"}
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="hero-title"
          >
            Tap. Scan.
            <br />
            Get Reviews.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="hero-sub"
          >
            Premium NFC and QR stands that help you collect real customer reviews on Google,
            WhatsApp and Instagram instantly.
          </motion.p>

          <div className="hero-cta-row">
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="hero-cta-btn"
              onClick={() => {
                if (activeIsCustom) {
                  onOpenCustomize(activeProduct.hasNfc);
                } else {
                  onAddOne(activeProduct);
                }
              }}
            >
              <span>Order Now — {formatINR(activeProduct.price)}</span>
              <ArrowRight size={16} strokeWidth={1.8} className="hero-cta-arrow" />
            </motion.button>

            <Link to={`/products/${activeProduct.slug}`} className="hero-spec-link">
              {activeProduct.shortName} Specs
            </Link>
          </div>

          {isMobile && (
            <div className="mobile-hero-trust" aria-label="Store highlights">
              <span>Chennai 1-2d</span>
              <span>Free Ship ₹999+</span>
              <span>₹0 Monthly Fee</span>
            </div>
          )}
        </div>

        {/* Bottom Tick Carousel Controls */}
        <div className="stage-controls">
          <button
            type="button"
            className="stage-arrow-btn"
            onClick={stepPrev}
            aria-label="Previous stand"
          >
            <ArrowLeft size={16} strokeWidth={1.6} />
          </button>

          <div className="stage-ticks" role="tablist" aria-label="Select stand">
            {SHOWCASE_PRODUCTS.map((p, idx) => {
              const active = idx === safeIdx;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`${p.name} (${formatINR(p.price)})`}
                  className={`stage-tick${active ? " is-active" : ""}`}
                  onClick={() => {
                    setEngaged(true);
                    onSelectIndex(idx);
                  }}
                >
                  <span className="stage-tick-track">
                    {active && (
                      <motion.span
                        layoutId="tick-fill"
                        className="stage-tick-fill"
                        transition={{ type: "spring", stiffness: 360, damping: 32 }}
                      />
                    )}
                  </span>
                  <span>{p.indexLabel}</span>
                  {active && (
                    <motion.span
                      key={p.id}
                      className="stage-tick-label"
                      initial={{ opacity: 0, x: -4 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.35 }}
                    >
                      {p.shortName}
                    </motion.span>
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="stage-arrow-btn"
            onClick={stepNext}
            aria-label="Next stand"
          >
            <ArrowRight size={16} strokeWidth={1.6} />
          </button>
        </div>

        {/* Right-edge Peek Button (Desktop) */}
        {!isMobile && (
          <button
            type="button"
            className={`sidebar-peek-btn${sidebarHidden ? " is-collapsed" : " is-open"}`}
            onClick={() => setSidebarHidden((h) => !h)}
            aria-expanded={!sidebarHidden}
            aria-label={sidebarHidden ? "Open Explore Products sidebar" : "Close Explore Products sidebar"}
          >
            {sidebarHidden ? (
              <>
                <ChevronLeft size={15} strokeWidth={1.8} />
                <span>Products</span>
              </>
            ) : (
              <ChevronRight size={15} strokeWidth={1.8} />
            )}
          </button>
        )}
      </div>

      {/* Right Sidebar on Desktop / 2-Column Product Grid on Mobile */}
      <aside className="sidebar-pane" aria-label="Explore products">
        <div className="sidebar-inner">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 10,
            }}
          >
            <h2 className="sidebar-heading" style={{ margin: 0 }}>
              Explore Products
            </h2>
            {!isMobile && (
              <button
                type="button"
                className="sidebar-close-btn"
                onClick={() => setSidebarHidden(true)}
                aria-label="Close sidebar"
              >
                Close
              </button>
            )}
          </div>

          <ul className="sidebar-list">
            {SHOWCASE_PRODUCTS.map((p, idx) => {
              const active = idx === safeIdx;
              const cartEntry = cart.find((c) => c.productId === p.id);
              const qty = cartEntry?.qty ?? 0;
              const hasLink = Boolean(cartEntry?.linkNote?.trim());
              const isCustom =
                p.id === "custom-brand-stand" || p.id === "custom-qr-stand";

              return (
                <li key={p.id} className={`sidebar-item${active ? " is-active" : ""}`}>
                  <div className="sidebar-row">
                    <button
                      type="button"
                      className="sidebar-thumb"
                      onClick={() => {
                        setEngaged(true);
                        onSelectIndex(idx);
                        if (isMobile) {
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }
                      }}
                      aria-label={`Preview ${p.name} in 3D`}
                      style={{ border: 0, padding: 0, cursor: "pointer" }}
                    >
                      <img src={p.image} alt={p.name} width={64} height={64} loading="lazy" />
                    </button>

                    <div className="sidebar-info-col">
                      <button
                        type="button"
                        className="sidebar-info"
                        onClick={() => {
                          setEngaged(true);
                          onSelectIndex(idx);
                          if (isMobile) {
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }
                        }}
                      >
                        <span className="sidebar-name">{p.shortName}</span>
                        <span className="sidebar-price">
                          {formatINR(p.price)} · {p.hasNfc ? "NFC+QR" : "QR Only"}
                        </span>
                      </button>

                      <div className="sidebar-sub-actions">
                        <Link to={`/products/${p.slug}`} className="sidebar-pdp-link">
                          Specs
                        </Link>
                        {qty > 0 && !isCustom && (
                          <button
                            type="button"
                            className={`sidebar-link-chip${hasLink ? " is-set" : " is-missing"}`}
                            onClick={() => onEditLink(p)}
                          >
                            {hasLink ? "Link set" : "Add link *"}
                          </button>
                        )}
                      </div>
                    </div>

                    {isCustom ? (
                      <button
                        type="button"
                        className="swg-customize-btn"
                        onClick={() => onOpenCustomize(p.hasNfc)}
                        aria-label={`Customize ${p.name}`}
                      >
                        <SlidersHorizontal size={12} strokeWidth={1.8} />
                        <span>Design</span>
                      </button>
                    ) : qty === 0 ? (
                      <button
                        type="button"
                        className="swg-add-btn"
                        onClick={() => {
                          setEngaged(true);
                          onAddOne(p);
                        }}
                        aria-label={`Add ${p.name} to cart`}
                      >
                        <Plus size={13} strokeWidth={2} />
                        <span>Add</span>
                      </button>
                    ) : (
                      <motion.div
                        initial={{ scale: 0.9, opacity: 0.6 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 450, damping: 26 }}
                        className="swg-stepper"
                        role="group"
                        aria-label={`${p.name} quantity`}
                      >
                        <button
                          type="button"
                          aria-label={`Remove one ${p.name}`}
                          onClick={() => onDecrementOne(p.id)}
                        >
                          <Minus size={12} strokeWidth={2.2} />
                        </button>
                        <span>{qty}</span>
                        <button
                          type="button"
                          aria-label={`Add one more ${p.name}`}
                          onClick={() => onAddOne(p)}
                        >
                          <Plus size={12} strokeWidth={2.2} />
                        </button>
                      </motion.div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="sidebar-footer">
            <button
              type="button"
              className="sidebar-cta"
              onClick={() => onNavigate("products")}
            >
              <span>View All Products</span>
              <ArrowRight size={16} strokeWidth={1.8} className="hero-cta-arrow" />
            </button>
          </div>
        </div>
      </aside>
    </section>
  );
}
