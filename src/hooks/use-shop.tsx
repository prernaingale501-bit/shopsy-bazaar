import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { PRODUCTS, type Product } from "@/lib/catalog";
import { cartLineKey, cartTotals, MAX_QTY_PER_LINE, type CartLine, type CartTotals } from "@/lib/shop";

interface StoredLine {
  key: string;
  productId: string;
  size: string;
  qty: number;
}

interface ShopContextValue {
  lines: CartLine[];
  totals: CartTotals;
  wishlist: Product[];
  isWishlisted: (id: string) => boolean;
  toggleWishlist: (product: Product) => void;
  addToCart: (product: Product, size: string, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  removeLine: (key: string) => void;
  clearCart: () => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  wishlistOpen: boolean;
  setWishlistOpen: (open: boolean) => void;
  quickView: Product | null;
  openQuickView: (product: Product | null) => void;
}

const ShopContext = createContext<ShopContextValue | null>(null);

const productById = new Map(PRODUCTS.map((p) => [p.id, p]));

export function ShopProvider({ children }: { children: ReactNode }) {
  const [stored, setStored] = useState<StoredLine[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [quickView, setQuickView] = useState<Product | null>(null);

  const lines = useMemo<CartLine[]>(
    () =>
      stored.flatMap((l) => {
        const product = productById.get(l.productId);
        return product ? [{ key: l.key, product, size: l.size, qty: l.qty }] : [];
      }),
    [stored],
  );

  const totals = useMemo(() => cartTotals(lines), [lines]);

  const wishlist = useMemo(
    () => wishlistIds.flatMap((id) => productById.get(id) ?? []),
    [wishlistIds],
  );

  const isWishlisted = useCallback((id: string) => wishlistIds.includes(id), [wishlistIds]);

  const toggleWishlist = useCallback((product: Product) => {
    setWishlistIds((ids) => {
      if (ids.includes(product.id)) {
        toast("Removed from wishlist");
        return ids.filter((x) => x !== product.id);
      }
      toast.success("Saved to wishlist", { description: product.name });
      return [...ids, product.id];
    });
  }, []);

  const addToCart = useCallback((product: Product, size: string, qty = 1) => {
    const key = cartLineKey(product.id, size);
    setStored((prev) => {
      const existing = prev.find((l) => l.key === key);
      if (existing) {
        return prev.map((l) =>
          l.key === key ? { ...l, qty: Math.min(MAX_QTY_PER_LINE, l.qty + qty) } : l,
        );
      }
      return [...prev, { key, productId: product.id, size, qty: Math.min(MAX_QTY_PER_LINE, qty) }];
    });
    toast.success("Added to cart", { description: `${product.name} · ${size}` });
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setStored((prev) =>
      qty <= 0
        ? prev.filter((l) => l.key !== key)
        : prev.map((l) => (l.key === key ? { ...l, qty: Math.min(MAX_QTY_PER_LINE, qty) } : l)),
    );
  }, []);

  const removeLine = useCallback((key: string) => {
    setStored((prev) => prev.filter((l) => l.key !== key));
  }, []);

  const clearCart = useCallback(() => setStored([]), []);

  const value: ShopContextValue = {
    lines,
    totals,
    wishlist,
    isWishlisted,
    toggleWishlist,
    addToCart,
    setQty,
    removeLine,
    clearCart,
    cartOpen,
    setCartOpen,
    wishlistOpen,
    setWishlistOpen,
    quickView,
    openQuickView: setQuickView,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used inside <ShopProvider>");
  return ctx;
}

/** Default size used by the quick "Add to Cart" button on product cards. */
export function defaultSize(product: Product): string {
  return product.sizes.includes("M") ? "M" : (product.sizes[0] ?? "Free Size");
}
