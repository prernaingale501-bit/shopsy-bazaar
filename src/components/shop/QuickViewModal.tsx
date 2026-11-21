import { BadgeCheck, Heart, RotateCcw, ShoppingCart, Truck } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useShop } from "@/hooks/use-shop";
import { CATEGORIES } from "@/lib/catalog";
import { BUDGET_STORE_MAX } from "@/lib/shop";
import { cn } from "@/lib/utils";

import { LowestPriceBadge, PriceBlock, RatingRow } from "./product-bits";

export function QuickViewModal() {
  const { quickView: product, openQuickView, addToCart, toggleWishlist, isWishlisted, setCartOpen } =
    useShop();
  const [size, setSize] = useState<string | null>(null);
  const [sizeError, setSizeError] = useState(false);

  useEffect(() => {
    setSizeError(false);
    setSize(product && product.sizes.length === 1 ? (product.sizes[0] ?? null) : null);
  }, [product]);

  if (!product) return null;
  const saved = isWishlisted(product.id);
  const categoryLabel = CATEGORIES.find((c) => c.id === product.category)?.label;

  const handleAdd = (goToCart: boolean) => {
    if (!size) {
      setSizeError(true);
      return;
    }
    addToCart(product, size);
    openQuickView(null);
    if (goToCart) setCartOpen(true);
  };

  return (
    <Dialog open={!!product} onOpenChange={(open) => !open && openQuickView(null)}>
      <DialogContent className="max-h-[92vh] max-w-4xl overflow-y-auto border-0 bg-card p-0 sm:rounded-2xl">
        <div className="grid md:grid-cols-2">
          <div className="relative aspect-[4/5] bg-muted md:aspect-auto">
            <img src={product.image} alt={product.name} className="h-full w-full object-cover md:absolute md:inset-0" />
            {product.price <= BUDGET_STORE_MAX && <LowestPriceBadge className="absolute left-3 top-3" />}
          </div>

          <div className="flex flex-col gap-4 p-5 sm:p-7">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-primary">
                {categoryLabel} · {product.code}
              </p>
              <DialogTitle className="mt-1 font-display text-2xl font-extrabold leading-tight text-foreground">
                {product.name}
              </DialogTitle>
              <DialogDescription className="mt-1 text-sm text-muted-foreground">
                Sold by <span className="font-semibold text-foreground">{product.supplier}</span>
              </DialogDescription>
            </div>

            <PriceBlock product={product} size="lg" />
            <RatingRow product={product} />

            <div>
              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm font-bold text-foreground">Select Size</p>
                {sizeError && (
                  <p className="text-xs font-semibold text-destructive" role="alert">
                    Please select a size
                  </p>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setSize(s);
                      setSizeError(false);
                    }}
                    aria-pressed={size === s}
                    className={cn(
                      "min-w-12 cursor-pointer rounded-full border px-4 py-2 text-sm font-bold transition",
                      size === s
                        ? "border-primary bg-primary text-primary-foreground shadow-brand"
                        : "border-border bg-card text-foreground hover:border-primary",
                      sizeError && size !== s && "border-destructive/50",
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-muted p-4">
              <p className="mb-2 text-sm font-bold text-foreground">Product Details</p>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                <dt className="text-muted-foreground">Fabric</dt>
                <dd className="font-medium text-foreground">{product.fabric}</dd>
                <dt className="text-muted-foreground">Supplier</dt>
                <dd className="font-medium text-foreground">{product.supplier}</dd>
              </dl>
              <ul className="mt-2 list-disc space-y-0.5 pl-5 text-sm text-muted-foreground">
                {product.details.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </div>

            <ul className="grid grid-cols-3 gap-2 text-center text-[11px] font-semibold text-muted-foreground">
              <li className="flex flex-col items-center gap-1 rounded-lg border border-border p-2">
                <Truck className="size-4 text-primary" /> Free Delivery
              </li>
              <li className="flex flex-col items-center gap-1 rounded-lg border border-border p-2">
                <BadgeCheck className="size-4 text-primary" /> Cash on Delivery
              </li>
              <li className="flex flex-col items-center gap-1 rounded-lg border border-border p-2">
                <RotateCcw className="size-4 text-primary" /> 7-Day Returns
              </li>
            </ul>

            <div className="mt-auto flex gap-2">
              <Button
                variant="outline"
                size="icon"
                className="size-12 shrink-0 rounded-full"
                onClick={() => toggleWishlist(product)}
                aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
              >
                <Heart className={cn(saved && "fill-primary text-primary")} />
              </Button>
              <Button variant="brand-outline" size="xl" className="flex-1 px-4" onClick={() => handleAdd(false)}>
                <ShoppingCart /> Add to Cart
              </Button>
              <Button variant="brand" size="xl" className="flex-1 px-4" onClick={() => handleAdd(true)}>
                Buy Now
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
