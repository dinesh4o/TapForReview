import { Link } from "react-router-dom";
import { PHONE_DISPLAY, PRICING_GST_NOTICE, SUPPORT_EMAIL } from "../utils/pricing";

export function SiteFooter() {
  return (
    <footer className="site-footer-band" role="contentinfo">
      <div className="site-footer-inner">
        <div className="site-footer-brand">
          <div style={{ display: "flex", alignItems: "center", marginBottom: 10 }}>
            <img
              src="/brand/tapforreview-logo-transparent.png"
              alt="Tapforreview.in"
              className="footer-logo-full"
            />
          </div>
          <p className="site-footer-desc">
            NFC + QR smart review &amp; social cards — shipped across India from Chennai. Zero app
            installs, zero monthly fee, free digital proof before print.
          </p>
          <p className="site-footer-gst">{PRICING_GST_NOTICE}</p>
        </div>

        <div className="site-footer-col">
          <h3>Shop &amp; Bundles</h3>
          <Link to="/products">All Cards &amp; Stands</Link>
          <Link to="/bundles">5-Card Starter Bundles</Link>
          <Link to="/customize">Custom Stand Studio</Link>
          <Link to="/products/qr-scan-stand">QR Scan Only (Non-NFC)</Link>
        </div>

        <div className="site-footer-col">
          <h3>Policies &amp; Support</h3>
          <Link to="/shipping-policy">Shipping &amp; Pricing Policy</Link>
          <Link to="/replacement-policy">12-Month Replacement Policy</Link>
          <Link to="/privacy-policy">Privacy Policy</Link>
          <Link to="/contact">Contact Us</Link>
        </div>

        <div className="site-footer-col">
          <h3>Chennai Order Desk</h3>
          <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
          <a href="tel:+919150114327">{PHONE_DISPLAY}</a>
          <span>Chennai 1–2d · Pan-India 3–5d</span>
          <span>UPI · Cards · IMPS / NEFT</span>
        </div>
      </div>
    </footer>
  );
}
