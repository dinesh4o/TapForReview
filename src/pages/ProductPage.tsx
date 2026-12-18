import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Minus, Plus, QrCode, SlidersHorizontal, Wifi } from "lucide-react";
import {
  PRODUCTS,
  findProductBySlugOrLegacy,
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
import { trackViewItem, trackWhatsAppOrderConversion } from "../utils/analytics";
import { buildRepoCartWhatsAppUrl, validateIndianPin } from "../utils/whatsapp";
import { ThreeStandStage } from "../components/ThreeStandStage";

interface ProductPageProps {
  onAddQuantity: (product: Product, qty: number, prefilledLink?: string) => void;
  onOpenCustomize: (hasNfc: boolean) => void;
}

export function ProductPage({ onAddQuantity, onOpenCustomize }: ProductPageProps) {
  const { slug = "" } = useParams();
  const navigate = useNavigate();
  const product = findProductBySlugOrLegacy(slug);

  const [qty, setQty] = useState(1);
  const [targetLink, setTargetLink] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [pinCode, setPinCode] = useState("600001");
  const [viewMode, setViewMode] = useState<"photo" | "3d">("photo");
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth <= 860 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 860);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    setQty(1);
    if (product) {
      document.title = `${product.name} — Tapforreview`;
      trackViewItem({
        item_id: product.sku,
        item_name: product.name,
        price: product.price,
        quantity: 1,
        item_category: product.category,
      });
    }
  }, [slug, product]);

  if (!product) {
    return (
      <section className="page-shell">
        <div className="empty-cart-box">
          <h1>Product not found</h1>
          <p>The link you opened does not match an active product.</p>
          <Link to="/products" className="hero-cta-btn">
            <span>View All Products</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    );
  }

  const coupon = getBestEligibleCoupon(qty);
  const subtotal = product.price * qty;
  const discount = coupon ? Math.round((subtotal * coupon.discountPct) / 100) : 0;
  const afterDiscount = subtotal - discount;
  const shippingFee = afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
  const finalPayable = afterDiscount + shippingFee;
  const pinValidation = pinCode.length === 6 ? validateIndianPin(pinCode) : null;
  const isCustom =
    product.id === "custom-brand-stand" || product.id === "custom-qr-stand";

  const handleOrder = () => {
    onAddQuantity(product, qty, targetLink.trim() || undefined);
    navigate("/cart");
  };

  const handleDirectWhatsApp = () => {
    trackWhatsAppOrderConversion({
      items: [
        {
          item_id: product.sku,
          item_name: product.name,
          price: product.price,
          quantity: qty,
          item_category: product.category,
        },
      ],
      totalINR: finalPayable,
      method: "pdp_direct",
    });
    const url = buildRepoCartWhatsAppUrl({
      items: [{ product, qty, linkNote: targetLink.trim() || undefined }],
      businessName: businessName.trim() || undefined,
      pinCode,
      couponCode: coupon?.code ?? null,
    });
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <section className="customizer-grid" aria-label={product.name}>
      <div className="customizer-stage pdp-stage-box">
        {viewMode === "photo" ? (
          <div className="pdp-photo-frame">
            <img src={product.image} alt={`${product.name} studio photo`} />
          </div>
        ) : (
          <ThreeStandStage product={product} isMobile={isMobile} centered />
        )}

        <div className="pdp-view-toggle" role="tablist" aria-label="Switch view">
          <button
            type="button"
            className={viewMode === "photo" ? "is-active" : ""}
            onClick={() => setViewMode("photo")}
          >
            Studio Photo
          </button>
          <button
            type="button"
            className={viewMode === "3d" ? "is-active" : ""}
            onClick={() => setViewMode("3d")}
          >
            Interactive 3D
          </button>
        </div>
      </div>

      <div className="customizer-panel pdp-panel">
        <Link to="/products" className="back-link">
          <ArrowLeft size={15} />
          <span>All Products</span>
        </Link>

        <div className="pdp-header-block">
          <div className="pdp-kicker-row">
            <span className={`pdp-tech-pill${product.hasNfc ? " is-nfc" : " is-qr"}`}>
              {product.hasNfc ? <Wifi size={12} /> : <QrCode size={12} />}
              <span>{product.techLabel}</span>
            </span>
            <span className="pdp-sku-label">SKU {product.sku}</span>
          </div>

          <div className="pdp-title-price-row">
            <h1>{product.name}</h1>
            <span className="pdp-price-main">{formatINR(product.price)}</span>
          </div>

          <p className="pdp-subtitle">{product.subtitle}</p>
        </div>

        <div className="customizer-footer" style={{ marginTop: 0, marginBottom: 20 }}>
          <div className="stepper" role="group" aria-label="Quantity">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
            >
              <Minus size={14} />
            </button>
            <span>{qty}</span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => setQty((q) => Math.min(200, q + 1))}
            >
              <Plus size={14} />
            </button>
          </div>

          {isCustom ? (
            <button
              type="button"
              className="sidebar-cta"
              onClick={() => onOpenCustomize(product.hasNfc)}
            >
              <SlidersHorizontal size={15} />
              <span>Design in 3D — {formatINR(afterDiscount)}</span>
            </button>
          ) : (
            <button type="button" className="sidebar-cta" onClick={handleOrder}>
              <span>Order Now — {formatINR(afterDiscount)}</span>
              <ArrowRight size={15} />
            </button>
          )}
        </div>

        <div className="customizer-form" style={{ gap: 14 }}>
          <div className="c-field">
            <label htmlFor="pdp-link">Destination Link (Google Review, IG, WhatsApp)</label>
            <input
              id="pdp-link"
              type="text"
              value={targetLink}
              onChange={(e) => setTargetLink(e.target.value)}
              placeholder="https://g.page/r/... or @handle"
            />
          </div>

          <div className="c-two-cols">
            <div className="c-field">
              <label htmlFor="pdp-biz">Business Name (Optional)</label>
              <input
                id="pdp-biz"
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g. Aroma Brew Cafe"
              />
            </div>

            <div className="c-field">
              <label htmlFor="pdp-pin">India Delivery PIN Code</label>
              <input
                id="pdp-pin"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="600001"
              />
            </div>
          </div>

          {pinValidation && (
            <p className={`pdp-pin-note${pinValidation.valid ? " is-ok" : " is-err"}`}>
              {pinValidation.regionLabel}: {pinValidation.eta}
            </p>
          )}

          <button
            type="button"
            className="btn-secondary-outline"
            style={{ width: "100%", height: 42 }}
            onClick={handleDirectWhatsApp}
          >
            Order via WhatsApp ({formatINR(finalPayable)})
          </button>

          <dl className="pdp-spec-dl">
            <div>
              <dt>Technology</dt>
              <dd>{product.techLabel}</dd>
            </div>
            <div>
              <dt>Dimensions</dt>
              <dd>{product.dimensions}</dd>
            </div>
            <div>
              <dt>Material</dt>
              <dd>{product.material}</dd>
            </div>
            <div>
              <dt>Weight &amp; Mount</dt>
              <dd>{product.weight}, {product.mounting}</dd>
            </div>
            <div>
              <dt>In The Box</dt>
              <dd>{product.inBox}</dd>
            </div>
            <div>
              <dt>India Shipping</dt>
              <dd>Free on orders ₹999+ (₹79 below ₹999)</dd>
            </div>
            <div className="pdp-spec-wide">
              <dt>Payment Options</dt>
              <dd>{PAYMENT_METHODS_SUMMARY}</dd>
            </div>
            <div className="pdp-spec-wide">
              <dt>Pricing &amp; GST</dt>
              <dd>{PRICING_GST_NOTICE}</dd>
            </div>
          </dl>
        </div>

        <div className="pdp-more-links">
          <span className="pdp-more-label">More Stands</span>
          <div className="pdp-more-pills">
            {PRODUCTS.filter((p) => p.id !== product.id).map((p) => (
              <Link
                key={p.id}
                to={`/products/${p.slug}`}
                className="qty-pill"
                style={{ textDecoration: "none" }}
              >
                {p.shortName} ({formatINR(p.price)})
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
