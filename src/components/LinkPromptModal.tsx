import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check, Link2, Minus, Plus, X } from "lucide-react";
import { LINK_PROMPTS, formatINR, type Product } from "../data/products";

interface LinkPromptModalProps {
  product: Product;
  mode: "add" | "edit";
  initialLink: string;
  thumbnail?: string;
  onClose: () => void;
  onSave: (link: string, qty: number) => void;
}

export function LinkPromptModal({
  product,
  mode,
  initialLink,
  thumbnail,
  onClose,
  onSave,
}: LinkPromptModalProps) {
  const meta = LINK_PROMPTS[product.theme];
  const [link, setLink] = useState(initialLink);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = window.setTimeout(() => inputRef.current?.focus(), 80);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = link.trim();
    if (!cleaned) {
      setError("Required — enter the link or handle to encode on your card.");
      inputRef.current?.focus();
      return;
    }
    onSave(cleaned, qty);
  };

  return (
    <motion.div
      className="link-modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
    >
      <motion.form
        className="link-modal-sheet"
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.98 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="link-modal-title"
      >
        <div className="link-modal-top">
          <div className="link-modal-prod">
            {thumbnail && (
              <div className="link-modal-thumb">
                <img src={thumbnail} alt={product.name} width={44} height={44} />
              </div>
            )}
            <div>
              <span className="link-modal-eyebrow">
                <Link2 size={11} />
                <span>Mandatory Card Link</span>
              </span>
              <h2 id="link-modal-title">{product.name}</h2>
            </div>
          </div>
          <button
            type="button"
            className="link-modal-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        <div className="link-modal-body">
          <label htmlFor="modal-card-link" className="link-modal-label">
            {meta.label}
          </label>
          <input
            ref={inputRef}
            id="modal-card-link"
            type="text"
            className={`link-modal-input${error ? " is-error" : ""}`}
            placeholder={meta.placeholder}
            value={link}
            onChange={(e) => {
              setLink(e.target.value);
              if (error) setError(null);
            }}
          />
          {error ? (
            <p className="link-modal-error">{error}</p>
          ) : (
            <p className="link-modal-helper">{meta.helper}</p>
          )}
        </div>

        <div className="link-modal-footer">
          {mode === "add" && (
            <div className="link-modal-qty-row">
              <div className="stepper" role="group" aria-label="Quantity">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                >
                  <Minus size={13} />
                </button>
                <span>{qty}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQty((q) => Math.min(200, q + 1))}
                >
                  <Plus size={13} />
                </button>
              </div>
              <button
                type="button"
                className={`qty-pill${qty === 5 ? " is-selected" : ""}`}
                onClick={() => setQty(qty === 5 ? 1 : 5)}
              >
                5 pcs (5% off)
              </button>
            </div>
          )}

          <button type="submit" className="sidebar-cta">
            {mode === "edit" ? <Check size={16} /> : null}
            <span>
              {mode === "edit"
                ? "Save Destination Link"
                : `Save Link & Add — ${formatINR(product.price * qty)}`}
            </span>
            {mode === "add" && <ArrowRight size={16} className="hero-cta-arrow" />}
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
}
