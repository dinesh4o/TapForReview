import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, ShoppingBag, Truck } from "lucide-react";
import { MEDIA } from "../data/media";
import { COUPONS, PRODUCTS, formatINR, type Product } from "../data/products";
import {
  FLAT_SHIPPING_FEE,
  FREE_SHIPPING_THRESHOLD,
  PAYMENT_METHODS_SUMMARY,
  PHONE_DISPLAY,
  PRICING_GST_NOTICE,
  SUPPORT_EMAIL,
} from "../utils/pricing";
import { trackWhatsAppOrderConversion } from "../utils/analytics";
import { buildQuickWhatsAppUrl } from "../utils/whatsapp";

export interface BundleDefinition {
  id: string;
  label: string;
  shortLabel: string;
  headline: string;
  techSummary: string;
  heroImage: string;
  description: string;
  items: { product: Product; quantity: number }[];
}

export const BUNDLES_DATA: BundleDefinition[] = [
  {
    id: "cafe-counter",
    label: "Counter & Bill Kit (5 pcs)",
    shortLabel: "5-Unit Counter Kit",
    headline: "Google Review Display + Bill Folder Starter Kit",
    techSummary: "5x NFC + QR",
    heroImage: MEDIA.ucCafeWide,
    description:
      "1 tall Google Review Display at billing, 3 slim CR80 Review Cards for bill folders, and 1 Instagram Stand. Saves 5% automatically (TAP5) + Free Delivery.",
    items: [
      { product: PRODUCTS[0], quantity: 1 },
      { product: PRODUCTS[1], quantity: 3 },
      { product: PRODUCTS[4], quantity: 1 },
    ],
  },
  {
    id: "clinic-reception",
    label: "Clinic & Reception Kit (5 pcs)",
    shortLabel: "Reception 5-Unit Kit",
    headline: "Reception Review & WhatsApp Follow-Up Kit",
    techSummary: "5x NFC + QR",
    heroImage: MEDIA.ucClinicWide,
    description:
      "2 Google Review Displays across front and billing desks, 2 WhatsApp Stands for enquiries, and 1 Review Card for patient folders.",
    items: [
      { product: PRODUCTS[0], quantity: 2 },
      { product: PRODUCTS[3], quantity: 2 },
      { product: PRODUCTS[1], quantity: 1 },
    ],
  },
  {
    id: "salon-mirror",
    label: "Salon & Mirror Kit (5 pcs)",
    shortLabel: "Salon Mirror Kit",
    headline: "3M Mirror Square + Custom Brand Reception Kit",
    techSummary: "5x NFC + QR",
    heroImage: MEDIA.ucSalonMirror,
    description:
      "3 flush-mount Google Review Squares on styling mirrors, 1 Custom Brand Stand at reception, and 1 Instagram Stand.",
    items: [
      { product: PRODUCTS[2], quantity: 3 },
      { product: PRODUCTS[7], quantity: 1 },
      { product: PRODUCTS[4], quantity: 1 },
    ],
  },
  {
    id: "qr-only-tables",
    label: "Budget QR-Only 5-Pack",
    shortLabel: "5-Unit QR-Only Pack",
    headline: "Multi-Table QR Scan Stand Pack (Non-NFC)",
    techSummary: "5x QR Only",
    heroImage: MEDIA.ucQrTables,
    description:
      "5 Camera QR-Scan counter stands for high-table restaurants, bakeries and food courts where NFC hardware is not needed.",
    items: [{ product: PRODUCTS[6], quantity: 5 }],
  },
];

export function BundlesPage({
  onAddBundle,
}: {
  onAddBundle: (items: { product: Product; quantity: number }[]) => void;
}) {
  const [activeId, setActiveId] = useState(BUNDLES_DATA[0].id);
  const active = BUNDLES_DATA.find((b) => b.id === activeId) ?? BUNDLES_DATA[0];
  const totalCount = active.items.reduce((s, i) => s + i.quantity, 0);
  const retailTotal = active.items.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const discount = Math.round(retailTotal * 0.05);
  const discountedTotal = retailTotal - discount;

  return (
    <section className="page-shell">
      <Link to="/" className="back-link">
        <ArrowLeft size={15} />
        <span>Back to Showcase</span>
      </Link>

      <h1 className="page-title">Starter Bundles &amp; Multi-Stand Kits</h1>
      <p className="page-sub">
        Curated 5-unit combinations built for real business counters. Every bundle applies TAP5 (5%
        off) and qualifies for Free India Courier Delivery.
      </p>

      {/* Bulk Tier Strip */}
      <div className="bundle-tier-strip" aria-label="Automatic volume tiers">
        {COUPONS.map((c) => (
          <div key={c.code} className="bundle-tier-pill">
            <strong>{c.code}</strong>
            <span>{c.title} ({c.subtitle})</span>
          </div>
        ))}
      </div>

      {/* Visual All-Bundles Selector Grid */}
      <div className="bundle-selector-grid" role="tablist" aria-label="Select a starter bundle">
        {BUNDLES_DATA.map((b) => {
          const bRetail = b.items.reduce((s, i) => s + i.product.price * i.quantity, 0);
          const bPay = bRetail - Math.round(bRetail * 0.05);
          const isSelected = b.id === active.id;

          return (
            <button
              key={b.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              className={`bundle-select-card${isSelected ? " is-active" : ""}`}
              onClick={() => setActiveId(b.id)}
            >
              <div className="bsc-media">
                <img src={b.heroImage} alt={b.label} />
                <span className="bsc-tech">{b.techSummary}</span>
              </div>
              <div className="bsc-body">
                <strong>{b.label}</strong>
                <span>
                  <s>{formatINR(bRetail)}</s> <b>{formatINR(bPay)}</b>
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Bundle Detail + Checkout Card */}
      <div className="cart-layout" style={{ marginTop: 28 }}>
        <div className="bundle-detail-card">
          <div className="bundle-detail-hero">
            <img src={active.heroImage} alt={active.headline} />
          </div>

          <div className="bundle-detail-copy">
            <span className="hiw-step-num">{active.techSummary} · {totalCount} Units</span>
            <h2>{active.headline}</h2>
            <p>{active.description}</p>
          </div>

          <div className="bundle-items-grid">
            {active.items.map(({ product, quantity }) => (
              <Link
                key={product.id}
                to={`/products/${product.slug}`}
                className="bundle-item-mini"
              >
                <img src={product.image} alt={product.name} />
                <div className="bim-text">
                  <strong>{quantity}x {product.name}</strong>
                  <span>{product.dimensions.split(" (")[0]}</span>
                  <small>{product.hasNfc ? "NFC + QR" : "QR Only (Non-NFC)"}</small>
                </div>
                <b className="bim-price">{formatINR(product.price * quantity)}</b>
              </Link>
            ))}
          </div>
        </div>

        <aside className="cart-summary-card">
          <h2>Bundle Order Summary</h2>
          <div className="summary-line">
            <span>Retail Value ({totalCount} units)</span>
            <span>{formatINR(retailTotal)}</span>
          </div>
          <div className="summary-line is-discount">
            <span>TAP5 Bundle Savings (5% off)</span>
            <span>-{formatINR(discount)}</span>
          </div>
          <div className="summary-line">
            <span>India Courier Shipping</span>
            <span>
              {discountedTotal >= FREE_SHIPPING_THRESHOLD
                ? "FREE (Order ₹999+)"
                : formatINR(FLAT_SHIPPING_FEE)}
            </span>
          </div>
          <div className="summary-total">
            <span>Bundle Total</span>
            <span>{formatINR(discountedTotal)}</span>
          </div>

          <div className="bundle-perks">
            <div><Check size={14} /> Free digital logo proof before print</div>
            <div><Truck size={14} /> Chennai 1-2d · Pan-India 3-5d delivery</div>
          </div>

          <p style={{ fontSize: 12, color: "#52504c", margin: "10px 0 16px", lineHeight: 1.45 }}>
            {PRICING_GST_NOTICE}
          </p>

          <button
            type="button"
            className="sidebar-cta"
            onClick={() => onAddBundle(active.items)}
          >
            <ShoppingBag size={15} />
            <span>Add {active.shortLabel} — {formatINR(discountedTotal)}</span>
            <ArrowRight size={15} />
          </button>
        </aside>
      </div>
    </section>
  );
}

export function ContactPage() {
  return (
    <section className="page-shell">
      <Link to="/" className="back-link">
        <ArrowLeft size={15} />
        <span>Back to Showcase</span>
      </Link>

      <h1 className="page-title">Chennai Order Desk &amp; Support</h1>
      <p className="page-sub">
        Operated from Chennai, Tamil Nadu, delivering across all serviceable Indian PIN codes.
      </p>

      <div className="hiw-clean-steps">
        <div className="hiw-step-card">
          <span className="hiw-step-num">PHONE &amp; WHATSAPP</span>
          <h2>{PHONE_DISPLAY}</h2>
          <p>Mon-Sat, 9:30 AM to 8:00 PM IST for logo proofs and bulk enquiries.</p>
          <button
            type="button"
            className="hero-cta-btn"
            style={{ marginTop: 14, height: 40, fontSize: 13 }}
            onClick={() => {
              trackWhatsAppOrderConversion({ items: [], totalINR: 0, method: "quick_whatsapp" });
              window.open(
                buildQuickWhatsAppUrl("Hi Tapforreview, I have an enquiry about smart review stands."),
                "_blank",
                "noopener,noreferrer"
              );
            }}
          >
            Chat on WhatsApp
          </button>
        </div>

        <div className="hiw-step-card">
          <span className="hiw-step-num">EMAIL SUPPORT</span>
          <h2>{SUPPORT_EMAIL}</h2>
          <p>Send vector artwork, branch lists, or replacement requests.</p>
        </div>

        <div className="hiw-step-card">
          <span className="hiw-step-num">PAYMENTS &amp; PRICING</span>
          <h2>Final Transparent Pricing</h2>
          <p>{PAYMENT_METHODS_SUMMARY}.</p>
          <p style={{ marginTop: 8 }}>{PRICING_GST_NOTICE}</p>
        </div>
      </div>
    </section>
  );
}

export function PolicyPage({ kind }: { kind: "privacy" | "shipping" | "replacement" }) {
  return (
    <section className="page-shell">
      <Link to="/" className="back-link">
        <ArrowLeft size={15} />
        <span>Back to Showcase</span>
      </Link>

      {kind === "shipping" && (
        <>
          <h1 className="page-title">Shipping &amp; Pricing Policy</h1>
          <p className="page-sub">
            Transparent shipping across India and clear explanation of pricing and GST status.
          </p>
          <div className="hiw-clean-steps">
            <div className="hiw-step-card">
              <span className="hiw-step-num">01</span>
              <h2>Free Shipping Above ₹999</h2>
              <p>
                Orders of ₹999 or above ship free anywhere in India. Orders below ₹999 carry a
                flat ₹79 tracked courier charge.
              </p>
            </div>
            <div className="hiw-step-card">
              <span className="hiw-step-num">02</span>
              <h2>Delivery Estimates</h2>
              <p>
                Dispatched within 24-48 hrs after WhatsApp proof approval. Chennai: 1-2 days.
                Tamil Nadu: 2-3 days. Rest of India: 3-5 working days.
              </p>
            </div>
            <div className="hiw-step-card">
              <span className="hiw-step-num">03</span>
              <h2>Pricing &amp; GST Disclosure</h2>
              <p>{PRICING_GST_NOTICE}</p>
            </div>
          </div>
        </>
      )}

      {kind === "replacement" && (
        <>
          <h1 className="page-title">Replacement Policy</h1>
          <p className="page-sub">12-month hardware warranty &amp; transit damage protection.</p>
          <div className="hiw-clean-steps">
            <div className="hiw-step-card">
              <span className="hiw-step-num">01</span>
              <h2>Transit &amp; Encoding Protection</h2>
              <p>
                Damaged acrylic, misprinted logos differing from approved proof, or non-scanning QR
                and NFC chips are replaced free of cost.
              </p>
            </div>
            <div className="hiw-step-card">
              <span className="hiw-step-num">02</span>
              <h2>12-Month NFC Warranty</h2>
              <p>
                If an embedded NTAG215 chip stops reading within 12 months of delivery under normal
                counter use, contact {SUPPORT_EMAIL} with your order details.
              </p>
            </div>
            <div className="hiw-step-card">
              <span className="hiw-step-num">03</span>
              <h2>48-Hour Dispatch</h2>
              <p>Verified replacement stands ship within 48 hours at zero extra courier charge.</p>
            </div>
          </div>
        </>
      )}

      {kind === "privacy" && (
        <>
          <h1 className="page-title">Privacy Policy</h1>
          <p className="page-sub">How Tapforreview handles customer artwork and order details.</p>
          <div className="hiw-clean-steps">
            <div className="hiw-step-card">
              <span className="hiw-step-num">01</span>
              <h2>Data Collected</h2>
              <p>
                Business name, uploaded logo files, target links, city/PIN code and WhatsApp order
                details are used solely to manufacture and deliver your stands.
              </p>
            </div>
            <div className="hiw-step-card">
              <span className="hiw-step-num">02</span>
              <h2>Payments &amp; Security</h2>
              <p>
                Tapforreview does not store card or UPI credentials. Payments are processed over
                approved Indian UPI and banking rails after digital mockup sign-off.
              </p>
            </div>
            <div className="hiw-step-card">
              <span className="hiw-step-num">03</span>
              <h2>Contact &amp; Requests</h2>
              <p>
                Privacy or removal requests may be sent anytime to {SUPPORT_EMAIL} or {PHONE_DISPLAY}.
              </p>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
