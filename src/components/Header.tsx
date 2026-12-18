import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import { SHOWCASE_PRODUCTS, PRODUCTS, formatINR } from "../data/products";
import { Search } from "./Search";

export type AppView =
  | "home"
  | "products"
  | "bundles"
  | "use-cases"
  | "how-it-works"
  | "customize"
  | "cart"
  | "contact"
  | "shipping-policy"
  | "replacement-policy"
  | "privacy-policy";

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onNavigatePath: (path: string) => void;
  onSelectProduct: (index: number) => void;
  cartCount: number;
}

const NAV_ITEMS: { label: string; view: AppView }[] = [
  { label: "Home", view: "home" },
  { label: "Products", view: "products" },
  { label: "Bundles", view: "bundles" },
  { label: "Use Cases", view: "use-cases" },
  { label: "How it Works", view: "how-it-works" },
];

export function Header({
  activeView,
  onNavigate,
  onNavigatePath,
  onSelectProduct,
  cartCount,
}: HeaderProps) {
  const [query, setQuery] = useState("");

  const trimmed = query.trim().toLowerCase();
  const matches = trimmed
    ? PRODUCTS.filter(
        (p) =>
          p.name.toLowerCase().includes(trimmed) ||
          p.subtitle.toLowerCase().includes(trimmed) ||
          p.category.toLowerCase().includes(trimmed) ||
          p.techLabel.toLowerCase().includes(trimmed) ||
          p.sku.toLowerCase().includes(trimmed)
      )
    : [];

  return (
    <header className="site-header">
      <button
        type="button"
        className="brand-btn"
        onClick={() => onNavigate("home")}
        aria-label="Tapforreview home"
      >
        <img
          src="/brand/logo.png"
          alt=""
          className="brand-mark-img"
          width={26}
          height={27}
          decoding="async"
        />
        <img
          src="/brand/name.png"
          alt="Tapforreview"
          className="brand-name-img"
          width={108}
          height={19}
          decoding="async"
        />
      </button>

      <nav className="header-nav" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const active = activeView === item.view;
          return (
            <button
              key={item.view}
              type="button"
              className={`nav-link${active ? " is-active" : ""}`}
              onClick={() => onNavigate(item.view)}
            >
              {item.label}
              {active && (
                <motion.span
                  layoutId="nav-underline"
                  className="nav-link-line"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                />
              )}
            </button>
          );
        })}
      </nav>

      <div className="header-actions">
        <div className="header-seek-wrap">
          <Search
            placeholder="Search cards..."
            onQueryChange={setQuery}
            onSubmitQuery={() => {
              if (matches[0]) {
                const idx = SHOWCASE_PRODUCTS.findIndex((p) => p.id === matches[0].id);
                if (idx >= 0) onSelectProduct(idx);
                onNavigatePath(`/products/${matches[0].slug}`);
                setQuery("");
              }
            }}
          />

          <AnimatePresence>
            {trimmed.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.18 }}
                className="seek-results-pop"
              >
                {matches.length === 0 ? (
                  <span className="seek-empty">No matching stands found for &ldquo;{query.trim()}&rdquo;</span>
                ) : (
                  <>
                    <div className="seek-results-head">
                      <span>Matching Stands ({matches.length})</span>
                      <button
                        type="button"
                        className="seek-view-all"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          onNavigate("products");
                          setQuery("");
                        }}
                      >
                        Browse all
                      </button>
                    </div>
                    <div className="seek-results-list">
                      {matches.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          className="seek-result-row"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            onNavigatePath(`/products/${p.slug}`);
                            setQuery("");
                          }}
                        >
                          <img src={p.image} alt="" className="seek-result-thumb" width={46} height={46} />
                          <div className="seek-result-info">
                            <strong>{p.name}</strong>
                            <span>
                              <em className={p.hasNfc ? "is-nfc" : "is-qr"}>
                                {p.hasNfc ? "NFC + QR" : "QR Only"}
                              </em>
                              {" · "}
                              {p.dimensions.split(" (")[0]}
                            </span>
                          </div>
                          <span className="seek-result-price">{formatINR(p.price)}</span>
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button
          type="button"
          className="icon-btn"
          aria-label={`Open full-page cart (${cartCount} items)`}
          onClick={() => onNavigate("cart")}
        >
          <ShoppingBag size={19} strokeWidth={1.6} />
          <motion.span
            key={cartCount}
            initial={{ scale: 0.75, opacity: 0.6 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 24 }}
            className="cart-count"
            data-cart-count
          >
            {cartCount}
          </motion.span>
        </button>
      </div>
    </header>
  );
}
