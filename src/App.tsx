import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ShoppingBag } from "lucide-react";
import {
  PRODUCTS,
  formatINR,
  getBestEligibleCoupon,
  type Product,
} from "./data/products";
import { generateStandThumbnails } from "./three/standThumbnails";
import { Header, type AppView } from "./components/Header";
import { MobileBottomNav } from "./components/MobileBottomNav";
import { HomeShowcase } from "./components/HomeShowcase";
import { FullPageCart, type CartItem } from "./components/FullPageCart";
import { CatalogViews } from "./components/CatalogViews";
import { CustomCardStudio } from "./components/CustomCardStudio";
import { LinkPromptModal } from "./components/LinkPromptModal";

const CART_STORAGE_KEY = "tapreview-cart-v1";

function parseHashView(): AppView {
  const hash = window.location.hash.replace(/^#\/?/, "");
  if (
    hash === "cart" ||
    hash === "products" ||
    hash === "use-cases" ||
    hash === "how-it-works" ||
      hash === "customize"
  ) {
    return hash;
  }
  return "home";
}

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x) =>
        x &&
        typeof x.productId === "string" &&
        PRODUCTS.some((p) => p.id === x.productId) &&
        Number.isInteger(x.qty) &&
        x.qty > 0
    );
  } catch {
    return [];
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>(parseHashView);
  const [activeIdx, setActiveIdx] = useState(0);
  const [customHasNfc, setCustomHasNfc] = useState(true);
  const [cart, setCart] = useState<CartItem[]>(loadCart);
  const [thumbnails, setThumbnails] = useState<Record<string, string>>({});
  const [linkPrompt, setLinkPrompt] = useState<{
    product: Product;
    mode: "add" | "edit";
  } | null>(null);

  useEffect(() => {
    generateStandThumbnails(PRODUCTS).then(setThumbnails).catch(() => { });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      /* ignore */
    }
  }, [cart]);

  useEffect(() => {
    const onHashChange = () => setActiveView(parseHashView());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const navigate = useCallback((view: AppView) => {
    const nextHash = view === "home" ? "#/" : `#/${view}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const openCustomize = useCallback(
    (hasNfc: boolean) => {
      setCustomHasNfc(hasNfc);
      navigate("customize");
    },
    [navigate]
  );

    const addOne = useCallback(
      (product: Product) => {
        const existing = cart.find((x) => x.productId === product.id);
        if (!existing || !existing.linkNote?.trim()) {
          setLinkPrompt({ product, mode: "add" });
          return;
        }
        setCart((prev) =>
          prev.map((x) =>
            x.productId === product.id ? { ...x, qty: Math.min(200, x.qty + 1) } : x
          )
        );
      },
      [cart]
    );

    const openEditLink = useCallback((product: Product) => {
      setLinkPrompt({ product, mode: "edit" });
    }, []);

    const saveLinkAndCommit = useCallback(
      (link: string, qtyToAdd: number) => {
        if (!linkPrompt) return;
        const { product, mode } = linkPrompt;
        setCart((prev) => {
          const existing = prev.find((x) => x.productId === product.id);
          if (existing) {
            return prev.map((x) =>
              x.productId === product.id
                ? {
                    ...x,
                    qty: mode === "add" ? Math.min(200, x.qty + qtyToAdd) : x.qty,
                    linkNote: link,
                  }
                : x
            );
          }
          return [...prev, { productId: product.id, qty: qtyToAdd, linkNote: link }];
        });
        setLinkPrompt(null);
      },
      [linkPrompt]
    );

    const decrementOne = useCallback((productId: string) => {
      setCart((prev) => {
        const existing = prev.find((x) => x.productId === productId);
        if (!existing) return prev;
        if (existing.qty <= 1) return prev.filter((x) => x.productId !== productId);
        return prev.map((x) => (x.productId === productId ? { ...x, qty: x.qty - 1 } : x));
      });
    }, []);

    const addCustomToCart = useCallback((product: Product, qty: number, note: string) => {
      setCart((prev) => {
        const existing = prev.find((x) => x.productId === product.id);
        if (existing) {
          return prev.map((x) =>
            x.productId === product.id
              ? { ...x, qty: Math.min(200, x.qty + qty), linkNote: note }
              : x
          );
        }
        return [...prev, { productId: product.id, qty, linkNote: note }];
      });
    }, []);

    const updateQty = useCallback((productId: string, qty: number) => {
      setCart((prev) =>
      prev.map((x) =>
          x.productId === productId ? { ...x, qty: Math.max(1, Math.min(200, qty)) } : x
        )
      );
    }, []);

    const updateLinkNote = useCallback((productId: string, linkNote: string) => {
      setCart((prev) =>
        prev.map((x) => (x.productId === productId ? { ...x, linkNote } : x))
      );
    }, []);

    const removeFromCart = useCallback((productId: string) => {
      setCart((prev) => prev.filter((x) => x.productId !== productId));
    }, []);

    const addStarterPack = useCallback(() => {
      setCart([
        { productId: "google-review-card", qty: 1 },
        { productId: "instagram-follow-card", qty: 1 },
        { productId: "whatsapp-contact-card", qty: 1 },
      ]);
  }, []);

  const totalCartUnits = cart.reduce((sum, item) => sum + item.qty, 0);
  const cartSubtotal = cart.reduce((sum, item) => {
    const prod = PRODUCTS.find((p) => p.id === item.productId);
    return sum + (prod ? prod.price * item.qty : 0);
  }, 0);
  const eligibleCoupon = getBestEligibleCoupon(totalCartUnits);
  const netTotal = eligibleCoupon
    ? cartSubtotal - Math.round((cartSubtotal * eligibleCoupon.discountPct) / 100)
    : cartSubtotal;

  const hasFloatingCartPill = totalCartUnits > 0 && activeView !== "cart";

  return (
      <div className={`app-shell${hasFloatingCartPill ? " has-floating-pill" : ""}`}>
        <Header
          activeView={activeView}
          onNavigate={navigate}
          onSelectProduct={setActiveIdx}
          cartCount={totalCartUnits}
        />

        <main>
          <AnimatePresence mode="wait">
            {activeView === "home" && (
              <HomeShowcase
                key="home"
                activeIdx={activeIdx}
                cart={cart}
                onSelectIndex={setActiveIdx}
                onAddOne={addOne}
                onDecrementOne={decrementOne}
                onEditLink={openEditLink}
                onNavigate={navigate}
                onOpenCustomize={openCustomize}
                thumbnails={thumbnails}
              />
            )}

            {activeView === "customize" && (
              <CustomCardStudio
                key={customHasNfc ? "customize-nfc" : "customize-qr"}
                hasNfc={customHasNfc}
                onNavigate={navigate}
                onAddCustomToCart={addCustomToCart}
              />
            )}

            {activeView === "cart" && (
              <FullPageCart
                key="cart"
                items={cart}
                thumbnails={thumbnails}
                onUpdateQty={updateQty}
                onUpdateLinkNote={updateLinkNote}
                onRemove={removeFromCart}
                onAddStarterPack={addStarterPack}
                onNavigate={navigate}
              />
            )}

              {(activeView === "products" ||
                activeView === "use-cases" ||
                activeView === "how-it-works") && (
                <CatalogViews
                  key={activeView}
                  view={activeView}
                  cart={cart}
                  thumbnails={thumbnails}
                  onNavigate={navigate}
                  onOpenCustomize={openCustomize}
                  onSelectIndex={setActiveIdx}
                  onAddOne={addOne}
                  onDecrementOne={decrementOne}
                  onEditLink={openEditLink}
                />
              )}
          </AnimatePresence>
        </main>

        {/* Mandatory Destination Link Modal for standard cards */}
        <AnimatePresence>
          {linkPrompt && (
            <LinkPromptModal
              key={linkPrompt.product.id}
              product={linkPrompt.product}
              mode={linkPrompt.mode}
              initialLink={
                cart.find((x) => x.productId === linkPrompt.product.id)?.linkNote ?? ""
              }
              thumbnail={thumbnails[linkPrompt.product.id]}
              onClose={() => setLinkPrompt(null)}
              onSave={saveLinkAndCommit}
            />
          )}
        </AnimatePresence>

        {/* Fixed Swiggy-style Bottom-Middle Floating Cart Pill whenever cart has items */}
        <AnimatePresence>
            { totalCartUnits > 0 && activeView !== "cart" && (
              <motion.div
                initial={{ opacity: 0, y: 24, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 24, scale: 0.94 }}
                transition={{ type: "spring", stiffness: 380, damping: 28 }}
                className="floating-cart-pill-wrap"
              >
                <button
                  type="button"
                  className="floating-cart-pill"
                  onClick={() => navigate("cart")}
                  aria-label={`View cart with ${totalCartUnits} items`}
                >
                  <span className="fcp-left">
                    <ShoppingBag size={18} strokeWidth={1.8} />
                    <span className="fcp-meta">
                      <strong>
                        {totalCartUnits} {totalCartUnits === 1 ? "item" : "items"} · {formatINR(netTotal)}
                      </strong>
                      <small>
                        {eligibleCoupon
                          ? `${eligibleCoupon.code} (${eligibleCoupon.discountPct}% off) applied`
                          : `Add ${Math.max(1, 5 - totalCartUnits)} more for 5% off (TAP5)`}
                      </small>
                    </span>
                  </span>
                  <span className="fcp-cta">
                    <span>View Cart</span>
                    <ArrowRight size={15} />
                  </span>
                </button>
              </motion.div>
            )}
        </AnimatePresence>

      <MobileBottomNav
        activeView={activeView}
        cartCount={totalCartUnits}
        onNavigate={navigate}
      />
    </div >
  );
}
