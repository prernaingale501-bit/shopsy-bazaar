import { Heart, ShoppingCart, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { defaultSize, useShop } from "@/hooks/use-shop";

import { PriceBlock } from "./product-bits";

export function WishlistDrawer() {
  const { wishlist, wishlistOpen, setWishlistOpen, toggleWishlist, openQuickView, addToCart } = useShop();

  return (
    <Sheet open={wishlistOpen} onOpenChange={setWishlistOpen}>
      <SheetContent className="flex w-full flex-col gap-0 bg-background p-0 sm:max-w-md">
        <div className="border-b border-border bg-card px-5 py-5">
          <SheetTitle className="font-display text-xl font-extrabold text-foreground">
            Wishlist ({wishlist.length})
          </SheetTitle>
          <SheetDescription className="text-sm text-muted-foreground">
            Products you've saved for later
          </SheetDescription>
        </div>
        {wishlist.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <span className="grid size-20 place-items-center rounded-full bg-primary-soft">
              <Heart className="size-9 text-primary" />
            </span>
            <h3 className="text-xl font-extrabold text-foreground">No saved items yet</h3>
            <p className="text-sm text-muted-foreground">Tap the heart on any product to save it here.</p>
          </div>
        ) : (
          <ul className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
            {wishlist.map((p) => (
              <li key={p.id} className="relative flex gap-3 rounded-xl bg-card p-3 shadow-card">
                <button
                  type="button"
                  className="shrink-0 cursor-pointer"
                  onClick={() => {
                    setWishlistOpen(false);
                    openQuickView(p);
                  }}
                >
                  <img src={p.image} alt={p.name} className="h-24 w-20 rounded-lg object-cover" />
                </button>
                <div className="flex min-w-0 flex-1 flex-col gap-1 pr-6">
                  <p className="line-clamp-2 text-sm font-semibold text-foreground">{p.name}</p>
                  <PriceBlock product={p} />
                  <Button
                    variant="soft"
                    size="sm"
                    className="mt-auto w-fit"
                    onClick={() => {
                      addToCart(p, defaultSize(p));
                      toggleWishlist(p);
                    }}
                  >
                    <ShoppingCart /> Move to Cart
                  </Button>
                </div>
                <button
                  type="button"
                  onClick={() => toggleWishlist(p)}
                  aria-label="Remove from wishlist"
                  className="absolute right-2 top-2 cursor-pointer rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </SheetContent>
    </Sheet>
  );
}
