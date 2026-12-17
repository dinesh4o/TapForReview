import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Minus,
  Plus,
  QrCode,
  Rotate3d,
  SlidersHorizontal,
  Star,
  Wifi,
} from "lucide-react";
import { PRODUCTS, formatINR, type Product } from "../data/products";
import type { AppView } from "./Header";
import type { CartItem } from "./FullPageCart";

interface CatalogViewsProps {
  view: Exclude<AppView, "home" | "cart" | "customize">;
  cart: CartItem[];
  thumbnails: Record<string, string>;
  onNavigate: (view: AppView) => void;
  onOpenCustomize: (hasNfc: boolean) => void;
  onSelectIndex: (idx: number) => void;
  onAddOne: (product: Product) => void;
  onDecrementOne: (productId: string) => void;
  onEditLink: (product: Product) => void;
}

const USE_CASES = [
  {
    id: "cafes",
    eyebrow: "Hospitality",
    title: "Cafés & Restaurants",
    metric: "3.2× review velocity",
    desc: "Place a tabletop stand beside the bill so satisfied diners tap once for Google Reviews or Instagram.",
    recommended: ["google-review-card", "instagram-follow-card"],
  },
  {
    id: "clinics",
    eyebrow: "Clinics & Salons",
    title: "Reception & Check-out",
    metric: "Instant WhatsApp re-booking",
    desc: "Pair a Google Review stand with a WhatsApp card so visitors leave feedback and book follow-ups in one visit.",
    recommended: ["google-review-card", "whatsapp-contact-card"],
  },
  {
    id: "retail",
    eyebrow: "Retail Counters",
    title: "Boutiques & Showrooms",
    metric: "Zero printed flyers",
    desc: "Use a custom-branded NFC stand at checkout to open your catalog, loyalty club, or review link cleanly.",
    recommended: ["custom-nfc-card", "instagram-follow-card"],
  },
  {
    id: "offices",
    eyebrow: "Studios & Agencies",
    title: "Client Desks & Events",
    metric: "Up to 15% off with PRO15",
    desc: "Standardize multi-branch feedback counters or event booths with bulk-discounted NFC + QR displays.",
    recommended: ["custom-qr-card", "google-review-card"],
  },
];

const STEPS = [
  {
    num: "01",
    title: "Pick & personalize",
    desc: "Choose Google, Instagram, WhatsApp, QR Scan, or design your own Custom NFC / QR Card in 3D.",
  },
  {
    num: "02",
    title: "Approve mockup on WhatsApp",
    desc: "Send your logo and link at checkout. We share a digital proof before printing.",
  },
  {
    num: "03",
    title: "Tap or scan in 1 second",
    desc: "Customers tap via NFC or scan the UV QR matrix—zero app installs, zero monthly fees.",
  },
];

const FAQS = [
  {
    q: "Do customers need to install an app?",
    a: "No. iPhones and Android phones open your link directly from a quick NFC tap or standard camera QR scan.",
  },
  {
    q: "What is the difference between NFC + QR and QR Only cards?",
    a: "NFC + QR cards let guests tap their phone OR scan the QR code. QR Scan Only cards offer a budget-friendly non-NFC camera scan option.",
  },
  {
    q: "Can I add my own logo and link?",
    a: "Yes. Use Custom NFC Card or Custom QR Scan Card to preview your brand in 3D, or share your logo & URL directly via WhatsApp checkout.",
  },
  {
    q: "How do volume discounts work?",
    a: "Coupons TAP5 (5% off 5+ pcs), BULK10 (10% off 10+ pcs), and PRO15 (15% off 25+ pcs) appear directly inside your Cart.",
  },
];

export function CatalogViews({
  view,
  cart,
  thumbnails,
  onNavigate,
  onOpenCustomize,
  onSelectIndex,
  onAddOne,
  onDecrementOne,
  onEditLink,
}: CatalogViewsProps) {
  const [filter, setFilter] = useState<"All" | "Reviews" | "Social" | "QR Only" | "Custom">("All");
  const [simMode, setSimMode] = useState<"nfc" | "qr">("nfc");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const filteredProducts =
    filter === "All" ? PRODUCTS : PRODUCTS.filter((p) => p.category === filter);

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
              <h1 className="page-title">Smart NFC &amp; QR Cards</h1>
              <p className="page-sub">
                Glossy satin-white counter stands—available in NFC + QR and budget-friendly non-NFC
                QR Scan editions.
              </p>
            </div>
          </div>

          <div className="filter-tabs" role="tablist" aria-label="Filter products">
            {(["All", "Reviews", "Social", "QR Only", "Custom"] as const).map((tab) => (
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
            ))}
          </div>

          <div className="catalog-grid">
            {filteredProducts.map((p, idx) => {
              const prodIdx = PRODUCTS.findIndex((x) => x.id === p.id);
              const thumb = thumbnails[p.id];
              const cartEntry = cart.find((c) => c.productId === p.id);
              const qty = cartEntry?.qty ?? 0;
              const hasLink = Boolean(cartEntry?.linkNote?.trim());
              const isCustom = p.id === "custom-nfc-card" || p.id === "custom-qr-card";

              return (
                <motion.article
                  key={p.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  className="catalog-card"
                >
                  <div className="catalog-card-media">
                    {p.badge && <span className="catalog-badge">{p.badge}</span>}
                    {thumb && <img src={thumb} alt={p.name} />}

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

                  <div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "baseline",
                        gap: 8,
                      }}
                    >
                      <h2 style={{ margin: 0, fontSize: 16, fontWeight: 500 }}>{p.name}</h2>
                      <span style={{ fontSize: 14, fontWeight: 500 }}>{formatINR(p.price)}</span>
                    </div>
                    <p
                      style={{
                        margin: "8px 0 0",
                        fontSize: 13,
                        color: "#52504c",
                        lineHeight: 1.5,
                      }}
                    >
                      {p.subtitle}
                    </p>
                  </div>

                  <div className="catalog-card-actions">
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <span style={{ fontSize: 11, color: "#8a8782" }}>
                        {p.hasNfc ? "NFC + QR" : "QR Scan Only"}
                      </span>
                      {qty > 0 && !isCustom && (
                        <button
                          type="button"
                          className={`sidebar-link-chip${hasLink ? " is-set" : " is-missing"}`}
                          onClick={() => onEditLink(p)}
                        >
                          {hasLink ? "✓ Link set" : "Add link *"}
                        </button>
                      )}
                    </div>

                    {isCustom ? (
                      <button
                        type="button"
                        className="hero-cta-btn"
                        style={{ padding: "0 16px", height: 38, fontSize: 13 }}
                        onClick={() => onOpenCustomize(p.hasNfc)}
                      >
                        <SlidersHorizontal size={13} />
                        <span>Customize</span>
                      </button>
                    ) : qty === 0 ? (
                      <button
                        type="button"
                        className="hero-cta-btn"
                        style={{ padding: "0 18px", height: 38, fontSize: 13 }}
                        onClick={() => onAddOne(p)}
                      >
                        <Plus size={14} />
                        <span>Add</span>
                      </button>
                    ) : (
                      <div className="swg-stepper swg-stepper--lg" role="group" aria-label={`${p.name} quantity`}>
                        <button type="button" onClick={() => onDecrementOne(p.id)} aria-label="Decrease">
                          <Minus size={13} />
                        </button>
                        <span>{qty}</span>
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
          <h1 className="page-title">Where TapReview works best</h1>
          <p className="page-sub">
            Clean counter placements built for hospitality, healthcare, retail, and multi-branch
            teams.
          </p>

          <div className="uc-minimal-grid">
            {USE_CASES.map((uc, idx) => (
              <motion.article
                key={uc.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                className="uc-minimal-card"
              >
                <div className="uc-minimal-visual">
                  <div className="uc-minimal-stands">
                    {uc.recommended.map((pid) => {
                      const thumb = thumbnails[pid];
                      return thumb ? <img key={pid} src={thumb} alt="" /> : null;
                    })}
                  </div>
                  <span className="uc-minimal-metric">{uc.metric}</span>
                </div>

                <div className="uc-minimal-body">
                  <span className="uc-eyebrow">{uc.eyebrow}</span>
                  <h2>{uc.title}</h2>
                  <p>{uc.desc}</p>

                  <div className="uc-minimal-footer">
                    <button
                      type="button"
                      className="uc-load-btn"
                      onClick={() => {
                        uc.recommended.forEach((pid) => {
                          const prod = PRODUCTS.find((p) => p.id === pid);
                          if (prod) onAddOne(prod);
                        });
                        onNavigate("cart");
                      }}
                    >
                      <span>Add Pair to Cart</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </>
      )}

      {view === "how-it-works" && (
        <>
          <h1 className="page-title">Simple from tap to review</h1>
          <p className="page-sub">
            Three clear steps—pre-encoded NFC + QR cards ready out of the box with zero app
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

          <div className="hiw-demo-strip">
            <div className="hiw-demo-copy">
              <div className="filter-tabs" style={{ marginBottom: 16 }}>
                <button
                  type="button"
                  className={`filter-tab${simMode === "nfc" ? " is-active" : ""}`}
                  onClick={() => setSimMode("nfc")}
                >
                  <Wifi size={13} style={{ marginRight: 6, verticalAlign: -2 }} />
                  NFC Tap
                </button>
                <button
                  type="button"
                  className={`filter-tab${simMode === "qr" ? " is-active" : ""}`}
                  onClick={() => setSimMode("qr")}
                >
                  <QrCode size={13} style={{ marginRight: 6, verticalAlign: -2 }} />
                  QR Scan
                </button>
              </div>

              <h3>
                {simMode === "nfc"
                  ? "Instant NFC wake on iOS & Android"
                  : "High-contrast QR backup for every camera"}
              </h3>
              <p>
                {simMode === "nfc"
                  ? "Holding a smartphone near the top edge opens your review or WhatsApp link automatically."
                  : "Guests seated across a table can scan the UV-printed matrix directly from their camera app."}
              </p>
            </div>

            <div className="hiw-demo-preview">
              <div className="hiw-card-thumb-wrap">
                {thumbnails["google-review-card"] && (
                  <img src={thumbnails["google-review-card"]} alt="Google Review Card" />
                )}
                {simMode === "nfc" ? (
                  <motion.span
                    animate={{ scale: [0.85, 1.4], opacity: [0.55, 0] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
                    className="hiw-wave-pulse"
                  />
                ) : (
                  <motion.span
                    animate={{ y: [-24, 24, -24] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                    className="hiw-scan-beam"
                  />
                )}
              </div>

              <motion.div
                key={simMode}
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.25 }}
                className="hiw-result-card"
              >
                <span className="hiw-notif">
                  {simMode === "nfc" ? "NFC Link Opened" : "QR Scanned"}
                </span>
                <strong>Your Business Name</strong>
                <div className="hiw-stars">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} size={13} fill="#FBBC05" color="#FBBC05" />
                  ))}
                </div>
                <span className="hiw-result-sub">Ready to post review in 1 tap</span>
              </motion.div>
            </div>
          </div>

          <div className="hiw-faq-list">
            <h2 style={{ margin: "0 0 14px", fontSize: 18, fontWeight: 500 }}>
              Frequently Asked Questions
            </h2>
            {FAQS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <div key={item.q} className="faq-row">
                  <button
                    type="button"
                    className="faq-trigger"
                    aria-expanded={open}
                    onClick={() => setOpenFaq(open ? null : idx)}
                  >
                    <span>{item.q}</span>
                    <motion.span
                      animate={{ rotate: open ? 180 : 0 }}
                      transition={{ duration: 0.22 }}
                    >
                      <ChevronDown size={16} />
                    </motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                        style={{ overflow: "hidden" }}
                      >
                        <p className="faq-answer">{item.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </>
      )}
    </motion.section>
  );
}
