import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Minus, Plus, Upload, X } from "lucide-react";
import { PRODUCTS, formatINR, type Product } from "../data/products";
import type { CustomCardDesign } from "../three/standTextures";
import { ThreeStandStage } from "./ThreeStandStage";
import type { AppView } from "./Header";

interface CustomCardStudioProps {
  hasNfc: boolean;
  onNavigate: (view: AppView) => void;
  onAddCustomToCart: (product: Product, qty: number, note: string) => void;
}

const PRESET_HEADLINES: [string, string][] = [
  ["Review us", "on Google"],
  ["Tap or Scan", "to Connect"],
  ["Follow us", "on Instagram"],
  ["Chat on", "WhatsApp"],
];

export function CustomCardStudio({
  hasNfc,
  onNavigate,
  onAddCustomToCart,
}: CustomCardStudioProps) {
  const activeCustomProduct =
    PRODUCTS.find((p) => p.id === (hasNfc ? "custom-nfc-card" : "custom-qr-card")) ??
    PRODUCTS[4];

  const [design, setDesign] = useState<CustomCardDesign>({
    hasNfc,
    brandName: "Your Brand",
    headlineLine1: hasNfc ? "Tap or Scan" : "Scan QR",
    headlineLine2: "to Connect",
    destinationUrl: "https://tapforreview.in",
    logoDataUrl: null,
  });

  useEffect(() => {
    setDesign((prev) => ({
      ...prev,
      hasNfc,
      headlineLine1: hasNfc ? "Tap or Scan" : "Scan QR",
    }));
  }, [hasNfc]);

  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [urlError, setUrlError] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth <= 860 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 860);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setDesign((prev) => ({ ...prev, logoDataUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAdd = () => {
    const cleanUrl = design.destinationUrl.trim();
    if (!cleanUrl) {
      setUrlError(true);
      document.getElementById("c-url")?.focus();
      return;
    }
    const summary = [
      hasNfc ? "NFC + QR" : "Non-NFC QR Only",
      design.brandName.trim() || "Custom",
      `"${design.headlineLine1} ${design.headlineLine2}"`,
      cleanUrl,
      design.logoDataUrl ? "Logo uploaded" : "Monogram",
    ].join(" · ");

    onAddCustomToCart(activeCustomProduct, qty, summary);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="customizer-grid"
      aria-label="Custom Card editor"
    >
      {/* Left Live 3D Studio Stage */}
      <div className="customizer-stage">
        <ThreeStandStage
          product={activeCustomProduct}
          isMobile={isMobile}
          customDesign={design}
          centered
        />
        <span className="customizer-live-tag">Live 3D Preview</span>
      </div>

      {/* Right Minimalist Controls */}
      <div className="customizer-panel">
        <button type="button" className="back-link" onClick={() => onNavigate("home")}>
          <ArrowLeft size={15} />
          <span>Back to Showcase</span>
        </button>

        <div className="customizer-head">
          <div>
            <h1>{activeCustomProduct.name}</h1>
            <p>
              {hasNfc
                ? "NFC + QR dual-action custom stand. Inspect in 3D before adding to cart."
                : "Non-NFC QR Scan stand. Inspect in 3D before adding to cart."}
            </p>
          </div>
          <span className="customizer-price">{formatINR(activeCustomProduct.price)}</span>
        </div>

        <div className="customizer-form">
          {/* Logo Upload */}
          <div className="c-field">
            <label>Brand Logo (Optional)</label>
            <div className="c-upload-row">
              <label className="c-upload-btn">
                <Upload size={14} />
                <span>{design.logoDataUrl ? "Replace Logo" : "Upload PNG / SVG / JPG"}</span>
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleLogoUpload}
                />
              </label>
              {design.logoDataUrl && (
                <button
                  type="button"
                  className="c-clear-btn"
                  onClick={() => setDesign((prev) => ({ ...prev, logoDataUrl: null }))}
                  aria-label="Remove uploaded logo"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Business Name */}
          <div className="c-field">
            <label htmlFor="c-brand">Brand Name</label>
            <input
              id="c-brand"
              type="text"
              maxLength={28}
              value={design.brandName}
              onChange={(e) => setDesign((prev) => ({ ...prev, brandName: e.target.value }))}
              placeholder="e.g. Aroma Roasters"
            />
          </div>

          {/* Presets + Headline */}
          <div className="c-field">
            <label>Stand Message</label>
            <div className="c-presets">
              {PRESET_HEADLINES.map(([l1, l2]) => {
                const active = design.headlineLine1 === l1 && design.headlineLine2 === l2;
                return (
                  <button
                    key={l1}
                    type="button"
                    className={`qty-pill${active ? " is-selected" : ""}`}
                    onClick={() =>
                      setDesign((prev) => ({ ...prev, headlineLine1: l1, headlineLine2: l2 }))
                    }
                  >
                    {l1} {l2}
                  </button>
                );
              })}
            </div>
            <div className="c-two-cols">
              <input
                type="text"
                maxLength={22}
                value={design.headlineLine1}
                onChange={(e) => setDesign((prev) => ({ ...prev, headlineLine1: e.target.value }))}
                placeholder="Line 1"
                aria-label="Headline line 1"
              />
              <input
                type="text"
                maxLength={22}
                value={design.headlineLine2}
                onChange={(e) => setDesign((prev) => ({ ...prev, headlineLine2: e.target.value }))}
                placeholder="Line 2"
                aria-label="Headline line 2"
              />
            </div>
          </div>

          {/* Destination URL */}
          <div className="c-field">
            <label htmlFor="c-url">Destination Link * (Required for NFC &amp; QR)</label>
            <input
              id="c-url"
              type="url"
              className={urlError ? "is-missing" : undefined}
              value={design.destinationUrl}
              onChange={(e) => {
                setUrlError(false);
                setDesign((prev) => ({ ...prev, destinationUrl: e.target.value }));
              }}
              placeholder="https://g.page/r/..."
            />
            {urlError && (
              <span style={{ fontSize: 12, color: "#b91c1c" }}>
                Destination link is required to encode your card.
              </span>
            )}
          </div>
        </div>

        <div className="customizer-footer">
          <div className="stepper" role="group" aria-label="Custom card quantity">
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

          <button type="button" className="sidebar-cta" onClick={handleAdd}>
            {added ? <Check size={16} /> : null}
            <span>
              {added
                ? "Added to Cart"
                : `Add Custom Card — ${formatINR(activeCustomProduct.price * qty)}`}
            </span>
            {!added && <ArrowRight size={16} className="hero-cta-arrow" />}
          </button>
        </div>
      </div>
    </motion.section>
  );
}
