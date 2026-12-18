import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ShoppingBag } from "lucide-react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import {
  PRODUCTS,
  findProductBySlugOrLegacy,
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
import { SiteFooter } from "./components/SiteFooter";
import { ProductPage } from "./pages/ProductPage";
import {
  BundlesPage,
  ContactPage,
  PolicyPage,
} from "./pages/PolicyAndContactPages";
import {
  trackAddToCart,
  trackBeginCheckout,
  trackPageView,
} from "./utils/analytics";

const CART_STORAGE_KEY = "tapreview-cart-v1";

const VIEW_TO_PATH: Record<AppView, string> = {
  home: "/",
  products: "/products",
  bundles: "/bundles",
  "use-cases": "/use-cases",
  "how-it-works": "/how-it-works",
  customize: "/customize",
  cart: "/cart",
  contact: "/contact",
  "shipping-policy": "/shipping-policy",
  "replacement-policy": "/replacement-policy",
  "privacy-policy": "/privacy-policy",
};

function getViewFromPath(pathname: string): AppView {
  if (pathname === "/products" || pathname.startsWith("/products/")) return "products";
  if (pathname === "/bundles") return "bundles";
  if (pathname === "/use-cases") return "use-cases";
  if (pathname === "/how-it-works") return "how-it-works";
  if (pathname === "/customize") return "customize";
  if (pathname === "/cart") return "cart";
  if (pathname === "/contact") return "contact";
  if (pathname === "/shipping-policy") return "shipping-policy";
  if (pathname === "/replacement-policy") return "replacement-policy";
  if (pathname === "/privacy-policy") return "privacy-policy";
  return "home";
}

function getLegacyHashPath(hash: string): string | null {
  const cleaned = hash.replace(/^#\/?/, "");
  if (
    cleaned === "products" ||
    cleaned === "bundles" ||
    cleaned === "use-cases" ||
    cleaned === "how-it-works" ||
    cleaned === "customize" ||
    cleaned === "cart" ||
    cleaned === "contact"
  ) {
    return `/${cleaned}`;
  }
  return null;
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

function ProductRouteHandler({
  onAddQuantity,
  onOpenCustomize,
}: {
  onAddQuantity: (product: Product, qty: number, linkNote?: string) => void;
  onOpenCustomize: (hasNfc: boolean) => void;
}) {
  const { slug = "" } = useParams<{ slug: string }>();
  const matched =
    findProductBySlugOrLegacy(`/products/${slug}`) || findProductBySlugOrLegacy(slug);

  if (!matched) {
    return <Navigate to="/products" replace />;
  }

  if (matched.slug !== slug) {
    return <Navigate to={`/products/${matched.slug}`} replace />;
  }

  return (
    <ProductPage
      onAddQuantity={onAddQuantity}
      onOpenCustomize={onOpenCustomize}
    />
  );
}

export default function App() {
  const location = useLocation();
  const routerNavigate = useNavigate();

  const [activeIdx, setActiveIdx] = useState(0);
  const [customHasNfc, setCustomHasNfc] = useState(true);
  const [cart, setCart] = useState<CartItem[]>(loadCart);
  const [thumbnails, setThumbnails] = useState<Record<string, string>>({});
  const [linkPrompt, setLinkPrompt] = useState<{
    product: Product;
    mode: "add" | "edit";
  } | null>(null);

  const activeView = getViewFromPath(location.pathname);

  useEffect(() => {
    const legacyHash = getLegacyHashPath(window.location.hash);
    if (legacyHash && location.pathname === "/") {
      routerNavigate(legacyHash, { replace: true });
    }
  }, [location.pathname, routerNavigate]);

  useEffect(() => {
    trackPageView(`${location.pathname}${location.search}`);
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [location.pathname, location.search]);

  useEffect(() => {
    generateStandThumbnails(PRODUCTS).then(setThumbnails).catch(() => {});
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      /* ignore */
    }
  }, [cart]);

  const navigate = useCallback(
    (view: AppView) => {
      routerNavigate(VIEW_TO_PATH[view] || "/");
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [routerNavigate]
  );

  const openCustomize = useCallback(
    (hasNfc: boolean) => {
      setCustomHasNfc(hasNfc);
      navigate("customize");
    },
    [navigate]
  );

  const addQuantityDirect = useCallback(
    (product: Product, qtyToAdd: number, linkNote?: string) => {
      setCart((prev) => {
        const existing = prev.find((x) => x.productId === product.id);
        if (existing) {
          return prev.map((x) =>
            x.productId === product.id
              ? {
                  ...x,
                  qty: Math.min(200, x.qty + qtyToAdd),
                  linkNote: linkNote || x.linkNote,
                }
              : x
          );
        }
        return [...prev, { productId: product.id, qty: qtyToAdd, linkNote }];
      });
      trackAddToCart(
        {
          item_id: product.id,
          item_name: product.name,
          price: product.price,
          quantity: qtyToAdd,
          item_category: product.category,
        },
        "storefront"
      );
    },
    []
  );

  const addOne = useCallback(
    (product: Product) => {
      const existing = cart.find((x) => x.productId === product.id);
      if (!existing || !existing.linkNote?.trim()) {
        setLinkPrompt({ product, mode: "add" });
        return;
      }
      addQuantityDirect(product, 1);
    },
    [cart, addQuantityDirect]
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
      if (mode === "add") {
        trackAddToCart(
          {
            item_id: product.id,
            item_name: product.name,
            price: product.price,
            quantity: qtyToAdd,
            item_category: product.category,
          },
          "link_modal"
        );
      }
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

  const addBundle = useCallback(
    (bundleItems: { product: Product; quantity: number }[]) => {
      setCart((prev) => {
        let next = [...prev];
        for (const row of bundleItems) {
          const idx = next.findIndex((i) => i.productId === row.product.id);
          if (idx >= 0) {
            next[idx] = {
              ...next[idx],
              qty: Math.min(200, next[idx].qty + row.quantity),
            };
          } else {
            next.push({ productId: row.product.id, qty: row.quantity });
          }
        }
        return next;
      });
      for (const row of bundleItems) {
        trackAddToCart(
          {
            item_id: row.product.id,
            item_name: row.product.name,
            price: row.product.price,
            quantity: row.quantity,
            item_category: row.product.category,
          },
          "bundle"
        );
      }
      navigate("cart");
    },
    [navigate]
  );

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
      { productId: "google-review-display", qty: 1 },
      { productId: "nfc-review-card", qty: 3 },
      { productId: "instagram-stand", qty: 1 },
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

  useEffect(() => {
    if (location.pathname === "/cart" && totalCartUnits > 0) {
      const items = cart
        .map((c) => {
          const p = PRODUCTS.find((x) => x.id === c.productId);
          return p
            ? {
                item_id: p.id,
                item_name: p.name,
                price: p.price,
                quantity: c.qty,
                item_category: p.category,
              }
            : null;
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x));
      trackBeginCheckout(items, netTotal);
    }
  }, [location.pathname, cart, netTotal, totalCartUnits]);

  const hasFloatingCartPill = totalCartUnits > 0 && activeView !== "cart";

  return (
    <div className={`app-shell${hasFloatingCartPill ? " has-floating-pill" : ""}`}>
      <Header
        activeView={activeView}
        onNavigate={navigate}
        onNavigatePath={(path) => routerNavigate(path)}
        onSelectProduct={setActiveIdx}
        cartCount={totalCartUnits}
      />

      <main>
        <Routes>
          <Route
            path="/"
            element={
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
            }
          />

          <Route
            path="/products"
            element={
              <CatalogViews
                view="products"
                cart={cart}
                thumbnails={thumbnails}
                onNavigate={navigate}
                onOpenCustomize={openCustomize}
                onSelectIndex={setActiveIdx}
                onAddOne={addOne}
                onAddBundle={addBundle}
                onDecrementOne={decrementOne}
                onEditLink={openEditLink}
              />
            }
          />

          <Route
            path="/products/:slug"
            element={
              <ProductRouteHandler
                onAddQuantity={addQuantityDirect}
                onOpenCustomize={openCustomize}
              />
            }
          />

          <Route
            path="/bundles"
            element={<BundlesPage onAddBundle={addBundle} />}
          />

          <Route
            path="/use-cases"
            element={
              <CatalogViews
                view="use-cases"
                cart={cart}
                thumbnails={thumbnails}
                onNavigate={navigate}
                onOpenCustomize={openCustomize}
                onSelectIndex={setActiveIdx}
                onAddOne={addOne}
                onAddBundle={addBundle}
                onDecrementOne={decrementOne}
                onEditLink={openEditLink}
              />
            }
          />

          <Route
            path="/how-it-works"
            element={
              <CatalogViews
                view="how-it-works"
                cart={cart}
                thumbnails={thumbnails}
                onNavigate={navigate}
                onOpenCustomize={openCustomize}
                onSelectIndex={setActiveIdx}
                onAddOne={addOne}
                onAddBundle={addBundle}
                onDecrementOne={decrementOne}
                onEditLink={openEditLink}
              />
            }
          />

          <Route
            path="/customize"
            element={
              <CustomCardStudio
                key={customHasNfc ? "customize-nfc" : "customize-qr"}
                hasNfc={customHasNfc}
                onNavigate={navigate}
                onAddCustomToCart={addCustomToCart}
              />
            }
          />

          <Route
            path="/cart"
            element={
              <FullPageCart
                items={cart}
                thumbnails={thumbnails}
                onUpdateQty={updateQty}
                onUpdateLinkNote={updateLinkNote}
                onRemove={removeFromCart}
                onAddStarterPack={addStarterPack}
                onNavigate={navigate}
              />
            }
          />

          <Route path="/contact" element={<ContactPage />} />
          <Route path="/shipping-policy" element={<PolicyPage kind="shipping" />} />
          <Route path="/replacement-policy" element={<PolicyPage kind="replacement" />} />
          <Route path="/privacy-policy" element={<PolicyPage kind="privacy" />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {activeView !== "cart" && <SiteFooter />}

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

      <AnimatePresence>
        {totalCartUnits > 0 && activeView !== "cart" && (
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
                    {totalCartUnits} {totalCartUnits === 1 ? "item" : "items"} ·{" "}
                    {formatINR(netTotal)}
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
    </div>
  );
}
