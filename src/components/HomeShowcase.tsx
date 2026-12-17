import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Minus, Plus, SlidersHorizontal } from "lucide-react";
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

const IDLE_HIDE_MS = 10000;

export function HomeShowcase({
  activeIdx,
  cart,
  onSelectIndex,
  onAddOne,
  onDecrementOne,
  onEditLink,
  onNavigate,
  onOpenCustomize,
  thumbnails,
}: HomeShowcaseProps) {
  const safeIdx = activeIdx % SHOWCASE_PRODUCTS.length;
  const activeProduct = SHOWCASE_PRODUCTS[safeIdx] ?? SHOWCASE_PRODUCTS[0];
  const [engaged, setEngaged] = useState(false);
  const [sidebarHidden, setSidebarHidden] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth <= 860 : false
  );
  const idleTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 860);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Auto-hide Explore Products sidebar after idle period on desktop (with no manual toggle button)
  useEffect(() => {
    if (isMobile) {
      setSidebarHidden(false);
      return;
    }

    const resetIdle = () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = window.setTimeout(() => {
        setSidebarHidden(true);
      }, IDLE_HIDE_MS);
    };

    resetIdle();
    const events = ["pointermove", "pointerdown", "keydown", "wheel"] as const;
    events.forEach((ev) => window.addEventListener(ev, resetIdle, { passive: true }));

    return () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      events.forEach((ev) => window.removeEventListener(ev, resetIdle));
    };
  }, [isMobile]);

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

  return (
    <section
      className={`showcase-grid${sidebarHidden && !isMobile ? " is-sidebar-hidden" : ""}`}
      aria-label="TapReview 3D showcase"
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
            NFC &amp; QR SMART CARDS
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
            Premium NFC &amp; QR cards that help you collect real customer reviews on Google,
            Instagram and more — instantly.
          </motion.p>

          <motion.button
            type="button"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="hero-cta-btn"
            onClick={() => onNavigate("products")}
          >
            <span>Shop Cards</span>
            <ArrowRight size={16} strokeWidth={1.8} className="hero-cta-arrow" />
          </motion.button>
        </div>

        <div className="stage-controls">
          <button
            type="button"
            className="stage-arrow-btn"
            onClick={stepPrev}
            aria-label="Previous card"
          >
            <ArrowLeft size={16} strokeWidth={1.6} />
          </button>

          <div className="stage-ticks" role="tablist" aria-label="Select card">
            {SHOWCASE_PRODUCTS.map((p, idx) => {
              const active = idx === safeIdx;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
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
                      initial={{ opacity: 0, x: -4 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.35 }}
                    >
                      {p.name}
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
            aria-label="Next card"
          >
            <ArrowRight size={16} strokeWidth={1.6} />
          </button>
        </div>

        {/* Peeking sidebar toggle on the right seam/edge: collapses when open, peeks "Products" when hidden */}
        {!isMobile && (
          <motion.button
            type="button"
            initial={false}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className={`sidebar-peek-btn${sidebarHidden ? " is-collapsed" : " is-open"}`}
            onClick={() => setSidebarHidden((prev) => !prev)}
            aria-label={sidebarHidden ? "Show Explore Products" : "Hide Explore Products"}
            aria-expanded={!sidebarHidden}
          >
            {sidebarHidden ? (
              <>
                <ChevronLeft size={14} strokeWidth={2} />
                <span>Products</span>
              </>
            ) : (
              <ChevronRight size={14} strokeWidth={2} />
            )}
          </motion.button>
        )}
      </div>

      {/* Right Sidebar: Explore Products (toggles via edge-peeking handle or auto-hides on idle) */}
      <aside
        className="sidebar-pane"
        aria-label="Explore Products"
        aria-hidden={sidebarHidden && !isMobile ? true : undefined}
      >
        <div className="sidebar-inner">
          <h2 className="sidebar-heading">Explore Products</h2>

          <ul className="sidebar-list">
            {SHOWCASE_PRODUCTS.map((p, idx) => {
              const active = idx === safeIdx;
              const cartEntry = cart.find((c) => c.productId === p.id);
              const qty = cartEntry?.qty ?? 0;
              const hasLink = Boolean(cartEntry?.linkNote?.trim());
              const thumb = thumbnails[p.id];
              const isCustom = p.id === "custom-nfc-card" || p.id === "custom-qr-card";

              return (
                <li key={p.id} className={`sidebar-item${active ? " is-active" : ""}`}>
                  <div className="sidebar-row">
                    <button
                      type="button"
                      className="sidebar-thumb"
                      onClick={() => {
                        setEngaged(true);
                        onSelectIndex(idx);
                      }}
                      aria-label={`Preview ${p.name} in 3D`}
                      style={{ border: 0, padding: 0, cursor: "pointer" }}
                    >
                      {thumb ? (
                        <img src={thumb} alt={p.name} width={54} height={54} />
                      ) : (
                        <span style={{ fontSize: 11, color: "#8a8782" }}>{p.indexLabel}</span>
                      )}
                    </button>

                    <div className="sidebar-info-col">
                      <button
                        type="button"
                        className="sidebar-info"
                        onClick={() => {
                          setEngaged(true);
                          onSelectIndex(idx);
                        }}
                      >
                        <span className="sidebar-name">{p.name}</span>
                        <span className="sidebar-price">{formatINR(p.price)}</span>
                      </button>

                      {qty > 0 && !isCustom && (
                        <button
                          type="button"
                          className={`sidebar-link-chip${hasLink ? " is-set" : " is-missing"}`}
                          onClick={() => onEditLink(p)}
                        >
                          {hasLink ? "✓ Link set · Edit" : "Add link *"}
                        </button>
                      )}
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
