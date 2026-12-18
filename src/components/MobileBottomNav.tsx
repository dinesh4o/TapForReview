import { motion } from "framer-motion";
import { Grid2X2, Home, PackageCheck, ShoppingBag, Compass } from "lucide-react";
import type { AppView } from "./Header";

interface MobileBottomNavProps {
  activeView: AppView;
  cartCount: number;
  onNavigate: (view: AppView) => void;
}

const TABS: { view: AppView; label: string; Icon: typeof Home }[] = [
  { view: "home", label: "Home", Icon: Home },
  { view: "products", label: "Products", Icon: Grid2X2 },
  { view: "cart", label: "Cart", Icon: ShoppingBag },
  { view: "bundles", label: "Bundles", Icon: PackageCheck },
  { view: "use-cases", label: "Use Cases", Icon: Compass },
];

export function MobileBottomNav({ activeView, cartCount, onNavigate }: MobileBottomNavProps) {
  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      {TABS.map(({ view, label, Icon }) => {
        const active = activeView === view;
        const isCartCenter = view === "cart";
        return (
          <button
            key={view}
            type="button"
            className={`mbn-tab${active ? " is-active" : ""}${isCartCenter ? " mbn-tab--center-cart" : ""}`}
            onClick={() => onNavigate(view)}
            aria-current={active ? "page" : undefined}
          >
            <span className="mbn-icon-wrap">
              <Icon size={isCartCenter ? 21 : 18} strokeWidth={active || isCartCenter ? 2 : 1.6} />
              {isCartCenter && cartCount > 0 && (
                <span className="mbn-badge">{cartCount}</span>
              )}
            </span>
            <span className="mbn-label">{label}</span>
            {active && !isCartCenter && (
              <motion.span
                layoutId="mbn-dot"
                className="mbn-active-bar"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
              />
            )}
          </button>
        );
      })}
    </nav>
  );
}
