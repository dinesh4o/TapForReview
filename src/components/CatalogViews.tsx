import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Palette,
  Plus,
  QrCode,
  ReceiptText,
  Rotate3d,
  SlidersHorizontal,
  Smartphone,
  Star,
  Truck,
  Wifi,
} from "lucide-react";
import { MEDIA } from "../data/media";
import { PRODUCTS, formatINR, type Product } from "../data/products";
import type { AppView } from "./Header";
import type { CartItem } from "./FullPageCart";

interface CatalogViewsProps {
  view: "products" | "use-cases" | "how-it-works";
  cart: CartItem[];
  thumbnails: Record<string, string>;
  onNavigate: (view: AppView) => void;
  onOpenCustomize: (hasNfc: boolean) => void;
  onSelectIndex: (idx: number) => void;
  onAddOne: (product: Product) => void;
  onAddBundle?: (items: { product: Product; quantity: number }[]) => void;
  onDecrementOne: (productId: string) => void;
  onEditLink: (product: Product) => void;
}

const USE_CASES = [
  {
    id: "cafes",
    eyebrow: "Hospitality · Save 5% (TAP5)",
    title: "Cafes & Restaurants Counter + Bill Kit",
    metric: "1 Display + 3 Review Cards + 1 Instagram",
    image: MEDIA.ucCafeWide,
    desc: "Capture reviews at checkout with our tall billing stand and slip slim CR80 Review Cards inside table bill folders.",
    items: [
      { id: "google-review-display", qty: 1 },
      { id: "nfc-review-card", qty: 3 },
      { id: "instagram-stand", qty: 1 },
    ],
  },
  {
    id: "clinics",
    eyebrow: "Clinics & Dental · Save 5% (TAP5)",
    title: "Reception Review & WhatsApp Kit",
    metric: "2 Displays + 2 WhatsApp + 1 Review Card",
    image: MEDIA.ucClinicWide,
    desc: "Turn checkout delays into verified Google reviews and let patients start WhatsApp report/follow-up chats in one tap.",
    items: [
      { id: "google-review-display", qty: 2 },
      { id: "whatsapp-stand", qty: 2 },
      { id: "nfc-review-card", qty: 1 },
    ],
  },
  {
    id: "salons",
    eyebrow: "Salons & Spas · Save 5% (TAP5)",
    title: "Mirror Square + Brand Desk Kit",
    metric: "3 Square Plaques + 1 Custom + 1 Instagram",
    image: MEDIA.ucSalonMirror,
    desc: "Flush-mount 3M Google Review Squares directly beside styling mirrors and showcase a Custom Brand Stand at reception.",
    items: [
      { id: "google-review-square-smart-tap", qty: 3 },
      { id: "custom-brand-stand", qty: 1 },
      { id: "instagram-stand", qty: 1 },
    ],
  },
  {
    id: "tables",
    eyebrow: "Multi-Table QR Rollout · Save 5% (TAP5)",
    title: "5x Budget QR-Only Tabletop Pack",
    metric: "5 QR Scan Stands (Non-NFC)",
    image: MEDIA.ucQrTables,
    desc: "Dedicated camera-scan tabletop stands with no NFC hardware for high-table restaurants, bakeries and food courts.",
    items: [{ id: "qr-scan-stand", qty: 5 }],
  },
];

const STEPS = [
  {
    num: "01",
    title: "Pick and personalize",
    desc: "Choose Google, Instagram, WhatsApp, Facebook, QR-Only, or design your own Custom Brand Stand in 3D.",
  },
  {
    num: "02",
    title: "Approve mockup on WhatsApp",
    desc: "Send your logo and link at checkout. We prepare a free digital proof before production.",
  },
  {
    num: "03",
    title: "Tap or scan in 5 seconds",
    desc: "Customers tap via NFC or scan the high-contrast QR matrix with zero app installs and zero monthly fees.",
  },
];

const FAQS = [
  {
    icon: Smartphone,
    q: "Do customers need to install an app?",
    a: "No. Modern iPhones and Android phones open your link directly from an NFC tap or standard camera QR scan.",
  },
  {
    icon: Wifi,
    q: "What is the difference between NFC + QR and QR-Only stands?",
    a: "NFC + QR stands let guests tap their phone OR scan the QR code. QR Scan Stands (from ₹399) omit the NFC chip for budget camera-scan table rollouts.",
  },
  {
    icon: Palette,
    q: "Can I use my own logo and destination link?",
    a: "Yes. Open Custom Brand Stand to preview your logo and link live in 3D, or share them at WhatsApp checkout for a free proof before printing.",
  },
  {
    icon: ReceiptText,
    q: "How do bulk discounts and GST work?",
    a: "Coupons TAP5 (5% off 5+ pcs), BULK10 (10% off 10+ pcs), and PRO15 (15% off 25+ pcs) apply in Cart. All listed prices are final with no separate GST charged.",
  },
  {
    icon: Truck,
    q: "How fast do orders ship across Chennai and India?",
    a: "After you approve your free WhatsApp logo proof, orders dispatch from Chennai with 1–2 working day Metro delivery and 3–5 days pan-India.",
  },
];

const VENUE_PRESETS = [
  {
    name: "Aroma Brew Cafe",
    area: "Anna Nagar, Chennai · Google Maps",
    handle: "g.page/aroma-brew",
    quote: "Amazing filter coffee & zero wait at checkout!",
    tags: ["Ambience", "Speed", "Staff"],
  },
  {
    name: "Aura Dental Studio",
    area: "Indiranagar, Bengaluru · Google Maps",
    handle: "g.page/aura-dental",
    quote: "Painless consultation & spotless clinic reception.",
    tags: ["Hygiene", "Doctors", "Care"],
  },
  {
    name: "Velvet Unisex Salon",
    area: "Banjara Hills, Hyderabad · Google Maps",
    handle: "g.page/velvet-salon",
    quote: "Best haircut & styling experience in town!",
    tags: ["Styling", "Pricing", "Service"],
  },
];

export function CatalogViews({
  view,
  cart,
  thumbnails: _thumbnails,
  onNavigate,
  onOpenCustomize,
  onSelectIndex,
  onAddOne,
  onAddBundle,
  onDecrementOne,
  onEditLink,
}: CatalogViewsProps) {
  const [filter, setFilter] = useState<
    "All" | "NFC + QR" | "Reviews" | "Social" | "QR Only" | "Custom"
  >("All");
  const [simMode, setSimMode] = useState<"nfc" | "qr">("nfc");
  const [venueIdx, setVenueIdx] = useState<number>(0);
  const [demoStars, setDemoStars] = useState<number>(5);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [faqGlow, setFaqGlow] = useState<{ idx: number; x: number; y: number; seq: number } | null>(
    null
  );
  const glowTimerRef = useRef<number | null>(null);
  const activeVenue = VENUE_PRESETS[venueIdx];

  const handleFaqToggle = (idx: number, e: React.MouseEvent<HTMLButtonElement>) => {
    const opening = openFaq !== idx;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.width ? ((e.clientX - rect.left) / rect.width) * 100 : 50;
    const y = rect.height ? ((e.clientY - rect.top) / rect.height) * 100 : 50;
    setOpenFaq(opening ? idx : null);
    if (glowTimerRef.current) window.clearTimeout(glowTimerRef.current);
    if (opening) {
      setFaqGlow({ idx, x, y, seq: Date.now() });
      glowTimerRef.current = window.setTimeout(() => setFaqGlow(null), 950);
    } else {
      setFaqGlow(null);
    }
  };

  const filteredProducts =
    filter === "All"
      ? PRODUCTS
      : filter === "NFC + QR"
      ? PRODUCTS.filter((p) => p.hasNfc)
      : PRODUCTS.filter((p) => p.category === filter);

  return (
    <motion.section
      key={view}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="page-shell"
    >
      <button type="button" className="back-link" onClick={() => onNavigate("home")}>
        <ArrowLeft size={15} />
        <span>Back to Showcase</span>
      </button>

      {view === "products" && (
        <>
          <div className="page-head-row">
            <div>
              <h1 className="page-title">Smart NFC &amp; QR Stands</h1>
              <p className="page-sub">
                Satin-white cast acrylic displays, flush 3M square plaques, slim wallet review cards,
                and budget non-NFC QR stands.
              </p>
            </div>
          </div>

          <div className="filter-tabs" role="tablist" aria-label="Filter products">
            {(["All", "NFC + QR", "Reviews", "Social", "QR Only", "Custom"] as const).map(
              (tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={filter === tab}
                  className={`filter-tab${filter === tab ? " is-active" : ""}`}
                  onClick={() => setFilter(tab)}
                >
                  {tab}
                </button>
              )
            )}
          </div>

          <div className="catalog-grid">
            {filteredProducts.map((p, idx) => {
              const prodIdx = PRODUCTS.findIndex((x) => x.id === p.id);
              const cartEntry = cart.find((c) => c.productId === p.id);
              const qty = cartEntry?.qty ?? 0;
              const hasLink = Boolean(cartEntry?.linkNote?.trim());
              const isCustom =
                p.id === "custom-brand-stand" || p.id === "custom-qr-stand";

              return (
                <motion.article
                  key={p.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
                  className="catalog-card"
                >
                  <div className="catalog-card-media is-photo">
                    {p.badge && <span className="catalog-badge">{p.badge}</span>}
                    <Link
                      to={`/products/${p.slug}`}
                      style={{ display: "block", width: "100%", height: "100%" }}
                    >
                      <img src={p.image} alt={`${p.name} — ${p.techLabel}`} loading={idx < 4 ? "eager" : "lazy"} />
                    </Link>

                    <button
                      type="button"
                      className="media-inspect-btn"
                      aria-label={`Inspect ${p.name} in 3D`}
                      title="Inspect in 3D"
                      onClick={() => {
                        if (isCustom) {
                          onOpenCustomize(p.hasNfc);
                        } else {
                          onSelectIndex(prodIdx);
                          onNavigate("home");
                        }
                      }}
                    >
                      <Rotate3d size={14} strokeWidth={1.7} />
                    </button>
                  </div>

                  <div className="catalog-card-copy">
                    <div className="catalog-card-title-row">
                      <h2>
                        <Link to={`/products/${p.slug}`}>{p.name}</Link>
                      </h2>
                      <span className="catalog-card-price">{formatINR(p.price)}</span>
                    </div>
                    <p className="catalog-card-sub">{p.subtitle}</p>
                    <p className="catalog-card-dims">
                      {p.dimensions.split(" (")[0]}, {p.material.split(" with")[0]}
                    </p>
                  </div>

                  <div className="catalog-card-actions catalog-card-actions--stacked">
                    <div className="catalog-card-meta-row">
                      <span className={p.hasNfc ? "tech-label-nfc" : "tech-label-qr"}>
                        {p.hasNfc ? (
                          "NFC + QR"
                        ) : (
                          <>
                            QR Only<span className="hide-mobile-inline"> (No NFC)</span>
                          </>
                        )}
                      </span>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        {qty > 0 && !isCustom && (
                          <button
                            type="button"
                            className={`sidebar-link-chip${hasLink ? " is-set" : " is-missing"}`}
                            onClick={() => onEditLink(p)}
                          >
                            {hasLink ? "Link set" : "Add link *"}
                          </button>
                        )}
                        <Link to={`/products/${p.slug}`} className="card-specs-link">
                          View details
                        </Link>
                      </div>
                    </div>

                    {isCustom ? (
                      <button
                        type="button"
                        className="hero-cta-btn catalog-card-full-btn"
                        onClick={() => onOpenCustomize(p.hasNfc)}
                      >
                        <SlidersHorizontal size={14} />
                        <span>Customize — {formatINR(p.price)}</span>
                      </button>
                    ) : qty === 0 ? (
                      <button
                        type="button"
                        className="hero-cta-btn catalog-card-full-btn"
                        onClick={() => onAddOne(p)}
                      >
                        <Plus size={14} />
                        <span>
                          Add<span className="hide-mobile-inline"> to Order</span> — {formatINR(p.price)}
                        </span>
                      </button>
                    ) : (
                      <div
                        className="swg-stepper swg-stepper--lg"
                        style={{ width: "100%", justifyContent: "space-between", padding: "0 8px" }}
                        role="group"
                        aria-label={`${p.name} quantity`}
                      >
                        <button type="button" onClick={() => onDecrementOne(p.id)} aria-label="Decrease">
                          <Minus size={13} />
                        </button>
                        <span>{qty} in Cart</span>
                        <button type="button" onClick={() => onAddOne(p)} aria-label="Increase">
                          <Plus size={13} />
                        </button>
                      </div>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </div>
        </>
      )}

      {view === "use-cases" && (
        <>
          <h1 className="page-title">Where Tapforreview works best</h1>
          <p className="page-sub">
            Ready-to-deploy 5-unit bundles built for restaurants, clinics, salons and multi-table
            venues — every kit saves 5% (TAP5) with Free India Courier Delivery.
          </p>

          <div className="uc-minimal-grid">
            {USE_CASES.map((uc, idx) => {
              const retailTotal = uc.items.reduce((sum, r) => {
                const p = PRODUCTS.find((x) => x.id === r.id);
                return sum + (p ? p.price * r.qty : 0);
              }, 0);
              const kitTotal = retailTotal - Math.round(retailTotal * 0.05);

              return (
                <motion.article
                  key={uc.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.38, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                  className="uc-minimal-card uc-showcase-card"
                >
                  <div className="uc-photo-visual">
                    <img src={uc.image} alt={uc.title} loading={idx < 2 ? "eager" : "lazy"} />
                  </div>

                  <div className="uc-minimal-body">
                    <span className="uc-eyebrow">{uc.eyebrow}</span>
                    <h2>{uc.title}</h2>
                    <p>{uc.desc}</p>
                    <span className="uc-kit-contents-pill">{uc.metric}</span>

                    <div className="uc-minimal-footer">
                      <div className="uc-kit-pricing">
                        <s>{formatINR(retailTotal)}</s>{" "}
                        <strong>{formatINR(kitTotal)}</strong>
                        <span>Free Shipping</span>
                      </div>

                      <button
                        type="button"
                        className="hero-cta-btn uc-bundle-cta"
                        onClick={() => {
                          const resolved = uc.items
                            .map((row) => {
                              const product = PRODUCTS.find((p) => p.id === row.id);
                              return product ? { product, quantity: row.qty } : null;
                            })
                            .filter((x): x is { product: Product; quantity: number } => Boolean(x));
                          if (onAddBundle) {
                            onAddBundle(resolved);
                          } else {
                            resolved.forEach((r) => onAddOne(r.product));
                            onNavigate("cart");
                          }
                        }}
                      >
                        <span>Add Bundle to Cart — {formatINR(kitTotal)}</span>
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </>
      )}

      {view === "how-it-works" && (
        <>
          <h1 className="page-title">Simple from tap to review</h1>
          <p className="page-sub">
            Three clear steps: pre-encoded NFC + QR stands ready out of the box with zero app
            installs.
          </p>

          <div className="hiw-clean-steps">
            {STEPS.map((st, idx) => (
              <motion.div
                key={st.num}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.07, ease: [0.16, 1, 0.3, 1] }}
                className="hiw-step-card"
              >
                <span className="hiw-step-num">{st.num}</span>
                <h2>{st.title}</h2>
                <p>{st.desc}</p>
              </motion.div>
            ))}
          </div>

          <div className="hiw-demo-strip hiw-demo-strip--flagship">
            <div className="hiw-demo-copy">
              <div className="filter-tabs hiw-mode-pills">
                <button
                  type="button"
                  className={`filter-tab${simMode === "nfc" ? " is-active" : ""}`}
                  onClick={() => setSimMode("nfc")}
                >
                  <Wifi size={13} />
                  <span>NFC Tap</span>
                </button>
                <button
                  type="button"
                  className={`filter-tab${simMode === "qr" ? " is-active" : ""}`}
                  onClick={() => setSimMode("qr")}
                >
                  <QrCode size={13} />
                  <span>QR Scan</span>
                </button>
              </div>

              <h3>
                {simMode === "nfc"
                  ? "Instant NFC wake on iOS & Android"
                  : "High-contrast QR backup for every camera"}
              </h3>
              <p>
                {simMode === "nfc"
                  ? "Holding a smartphone near the top edge triggers an automatic Safari or Android prompt — no app download required."
                  : "Guests seated across a table can scan the UV-printed matte QR matrix directly from their native camera app."}
              </p>

              <div className="hiw-timeline-mini" aria-label="Capture timeline">
                <div className="hiw-tl-item">
                  <span>0.2s</span>
                  <strong>{simMode === "nfc" ? "NFC Coil Wake" : "Camera Lock"}</strong>
                </div>
                <div className="hiw-tl-item">
                  <span>1.0s</span>
                  <strong>Google Maps Opens</strong>
                </div>
                <div className="hiw-tl-item">
                  <span>5.0s</span>
                  <strong>5-Star Review Live</strong>
                </div>
              </div>

              <div className="hiw-venue-switcher">
                <span className="hiw-venue-label">Live preview as:</span>
                <div className="hiw-venue-chips">
                  {VENUE_PRESETS.map((v, i) => (
                    <button
                      key={v.name}
                      type="button"
                      className={`hiw-venue-chip${i === venueIdx ? " is-active" : ""}`}
                      onClick={() => setVenueIdx(i)}
                    >
                      {v.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="hiw-demo-preview hiw-demo-preview--pro">
              <div className="hiw-hardware-stage">
                <div className={`hiw-hardware-card is-${simMode}`}>
                  <img
                    src={simMode === "nfc" ? MEDIA.googleDisplay : MEDIA.qrScanStand}
                    alt={simMode === "nfc" ? "NFC + QR Google Review Display" : "QR Scan Only Stand"}
                    className="hiw-hardware-photo"
                  />
                  {simMode === "nfc" ? (
                    <div className="hiw-nfc-emitter" aria-hidden="true">
                      <motion.span
                        animate={{ scale: [0.5, 1.85], opacity: [0.85, 0] }}
                        transition={{ duration: 1.9, repeat: Infinity, ease: "easeOut" }}
                        className="hiw-wave-ring"
                      />
                      <motion.span
                        animate={{ scale: [0.5, 1.85], opacity: [0.7, 0] }}
                        transition={{ duration: 1.9, delay: 0.85, repeat: Infinity, ease: "easeOut" }}
                        className="hiw-wave-ring"
                      />
                      <span className="hiw-emitter-core" />
                    </div>
                  ) : (
                    <div className="hiw-qr-reticle" aria-hidden="true">
                      <motion.span
                        animate={{ top: ["10%", "84%", "10%"] }}
                        transition={{ duration: 2.1, repeat: Infinity, ease: "easeInOut" }}
                        className="hiw-laser-line"
                      />
                    </div>
                  )}
                </div>
                <span className="hiw-hw-sublabel">
                  {simMode === "nfc" ? "NFC Top-Edge Zone" : "UV Matte QR Matrix"}
                </span>
              </div>

              <div className="hiw-signal-bridge" aria-hidden="true">
                <div className="hiw-bridge-track">
                  <motion.span
                    animate={{ left: ["6%", "90%"], opacity: [0.25, 1, 0.25] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                    className="hiw-bridge-packet"
                  />
                </div>
                <span className="hiw-bridge-tag">
                  {simMode === "nfc" ? "13.56 MHz" : "HTTPS QR"}
                </span>
              </div>

              <motion.div
                key={`${simMode}-${venueIdx}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className={`hiw-iphone-mock is-${simMode}`}
              >
                <div className="hiw-iphone-screen">
                  <div className="hiw-iphone-statusbar">
                    <span>9:41</span>
                    <div className="hiw-iphone-island" aria-hidden="true">
                      <motion.span
                        animate={{ opacity: [1, 0.35, 1] }}
                        transition={{ duration: 1.6, repeat: Infinity }}
                        className="hiw-island-dot"
                      />
                    </div>
                    <span className="hiw-iphone-signal">5G</span>
                  </div>

                  {simMode === "nfc" ? (
                    <motion.div
                      initial={{ y: -12, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ duration: 0.32, delay: 0.08 }}
                      className="hiw-ios-banner"
                    >
                      <span className="hiw-safari-badge" aria-hidden="true">
                        <Wifi size={11} />
                      </span>
                      <div className="hiw-ios-banner-text">
                        <strong>Website NFC Tag</strong>
                        <small>Open &ldquo;{activeVenue.handle}&rdquo; in Safari</small>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="hiw-camera-hud">
                      <div className="hiw-camera-finder">
                        <span className="hiw-cam-label">CAMERA · QR DETECTED</span>
                        <span className="hiw-qr-chip">{activeVenue.handle} ↗</span>
                      </div>
                    </div>
                  )}

                  <div className="hiw-iphone-sheet">
                    <div className="hiw-g-header">
                      <span className="hiw-g-mark" aria-hidden="true">
                        <svg viewBox="0 0 24 24" width="16" height="16">
                          <path
                            fill="#4285F4"
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                          />
                          <path
                            fill="#34A853"
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                          />
                          <path
                            fill="#EA4335"
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                          />
                        </svg>
                      </span>
                      <div className="hiw-g-meta">
                        <strong>{activeVenue.name}</strong>
                        <small>{activeVenue.area}</small>
                      </div>
                    </div>

                    <div
                      className="hiw-stars-row"
                      role="group"
                      aria-label={`Interactive rating: ${demoStars} stars`}
                    >
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setDemoStars(s)}
                          aria-label={`Rate ${s} stars`}
                          className="hiw-star-btn"
                        >
                          <Star
                            size={18}
                            fill={s <= demoStars ? "#FBBC05" : "#E5E7EB"}
                            color={s <= demoStars ? "#FBBC05" : "#D1D5DB"}
                          />
                        </button>
                      ))}
                    </div>

                    <div className="hiw-tag-chips">
                      {activeVenue.tags.map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                    </div>

                    <div className="hiw-review-draft">
                      &ldquo;{activeVenue.quote}&rdquo;
                    </div>

                    <div className="hiw-review-pill">Post {demoStars}-Star Review</div>
                  </div>

                  <div className="hiw-home-bar" aria-hidden="true" />
                </div>
              </motion.div>
            </div>
          </div>

          <div className="hiw-faq-list">
            <h2 className="hiw-faq-heading">Frequently Asked Questions</h2>

            <div className="ag-accordion" role="list">
              {FAQS.map((item, idx) => {
                const open = openFaq === idx;
                const prevOpen = openFaq === idx - 1;
                const nextOpen = openFaq === idx + 1;
                const isGroupTop = !open && (idx === 0 || prevOpen);
                const isGroupBottom = !open && (idx === FAQS.length - 1 || nextOpen);
                const Icon = item.icon;
                const isGlowing = faqGlow?.idx === idx && open;

                return (
                  <motion.div
                    key={item.q}
                    layout
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    style={
                      isGlowing
                        ? ({
                            "--ag-x": `${faqGlow.x}%`,
                            "--ag-y": `${faqGlow.y}%`,
                          } as React.CSSProperties)
                        : undefined
                    }
                    className={`ag-item${open ? " is-open" : ""}${isGroupTop ? " is-group-top" : ""}${
                      isGroupBottom ? " is-group-bottom" : ""
                    }${isGlowing ? " is-afterglow" : ""}`}
                  >
                    {isGlowing && (
                      <span
                        key={faqGlow.seq}
                        className="ag-afterglow-rim"
                        aria-hidden="true"
                      />
                    )}

                    <button
                      type="button"
                      className="ag-trigger"
                      aria-expanded={open}
                      onClick={(e) => handleFaqToggle(idx, e)}
                    >
                      <span className="ag-q-left">
                        <Icon size={16} strokeWidth={1.75} className="ag-q-icon" />
                        <span className="ag-q-text">{item.q}</span>
                      </span>
                      <motion.span
                        animate={{ rotate: open ? 45 : 0 }}
                        transition={{ type: "spring", stiffness: 420, damping: 28 }}
                        className="ag-plus"
                      >
                        <Plus size={16} strokeWidth={1.85} />
                      </motion.span>
                    </button>

                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.div
                          initial={{ height: 0, opacity: 0, filter: "blur(5px)" }}
                          animate={{ height: "auto", opacity: 1, filter: "blur(0px)" }}
                          exit={{ height: 0, opacity: 0, filter: "blur(4px)" }}
                          transition={{
                            height: { type: "spring", stiffness: 360, damping: 32 },
                            opacity: { duration: 0.24 },
                            filter: { duration: 0.28 },
                          }}
                          style={{ overflow: "hidden" }}
                        >
                          <p className="ag-answer">{item.a}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </motion.section>
  );
}
