import { Heart, ShoppingCart } from "lucide-react";

import { Button } from "@/components/ui/button";
import { defaultSize, useShop } from "@/hooks/use-shop";
import type { Product } from "@/lib/catalog";
import { BUDGET_STORE_MAX } from "@/lib/shop";
import { cn } from "@/lib/utils";

import { FreeDeliveryPill, LowestPriceBadge, PriceBlock, RatingRow } from "./product-bits";

export function ProductCard({ product }: { product: Product }) {
  const { isWishlisted, toggleWishlist, addToCart, openQuickView } = useShop();
  const saved = isWishlisted(product.id);

  return (
    <article
      className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
    >
      <button
        type="button"
        onClick={() => openQuickView(product)}
        className="relative block aspect-[4/5] w-full cursor-pointer overflow-hidden bg-muted text-left"
        aria-label={`Quick view ${product.name}`}
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {product.price <= BUDGET_STORE_MAX && <LowestPriceBadge className="absolute left-2 top-2" />}
        <span className="absolute inset-x-0 bottom-0 translate-y-full bg-primary/90 py-2 text-center text-xs font-bold uppercase tracking-wider text-primary-foreground transition-transform duration-300 group-hover:translate-y-0">
          Quick View
        </span>
      </button>

      <button
        type="button"
        onClick={() => toggleWishlist(product)}
        aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
        aria-pressed={saved}
        className="absolute right-2 top-2 grid size-9 cursor-pointer place-items-center rounded-full bg-card/90 shadow-sm backdrop-blur transition-transform hover:scale-110"
      >
        <Heart
          key={String(saved)}
          className={cn(
            "size-[18px]",
            saved ? "animate-pop fill-primary text-primary" : "text-foreground",
          )}
        />
      </button>

      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <h3
          className="line-clamp-1 cursor-pointer font-sans text-sm font-medium tracking-normal text-muted-foreground hover:text-primary"
          onClick={() => openQuickView(product)}
        >
          {product.name}
        </h3>
        <PriceBlock product={product} />
        {product.freeDelivery && <FreeDeliveryPill />}
        <RatingRow product={product} />
        <Button
          variant="brand-outline"
          size="sm"
          className="mt-auto w-full"
          onClick={() => addToCart(product, defaultSize(product))}
        >
          <ShoppingCart /> Add to Cart
        </Button>
      </div>
    </article>
  );
}
