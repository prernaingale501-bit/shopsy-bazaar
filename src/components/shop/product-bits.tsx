import { Star } from "lucide-react";

import type { Product } from "@/lib/catalog";
import { discountPercent, formatCount, formatINR } from "@/lib/shop";
import { cn } from "@/lib/utils";

export function RatingPill({ rating, className }: { rating: number; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full bg-success px-2 py-0.5 text-xs font-bold text-success-foreground",
        className,
      )}
    >
      {rating.toFixed(1)}
      <Star className="size-3 fill-current" aria-hidden />
    </span>
  );
}

export function RatingRow({ product }: { product: Product }) {
  return (
    <div className="flex items-center gap-1.5">
      <RatingPill rating={product.rating} />
      <span className="text-xs text-muted-foreground">
        {formatCount(product.reviews)} Reviews
      </span>
    </div>
  );
}

export function PriceBlock({ product, size = "md" }: { product: Product; size?: "md" | "lg" }) {
  const off = discountPercent(product);
  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      <span
        className={cn(
          "font-display font-extrabold text-foreground",
          size === "lg" ? "text-3xl" : "text-lg",
        )}
      >
        {formatINR(product.price)}
      </span>
      <span className={cn("text-muted-foreground line-through", size === "lg" ? "text-base" : "text-xs")}>
        {formatINR(product.mrp)}
      </span>
      {off > 0 && (
        <span className={cn("font-bold text-success", size === "lg" ? "text-base" : "text-xs")}>
          {off}% off
        </span>
      )}
    </div>
  );
}

export function FreeDeliveryPill() {
  return (
    <span className="inline-flex w-fit items-center rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
      Free Delivery
    </span>
  );
}

export function LowestPriceBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md bg-marigold-gradient px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-marigold-foreground shadow-sm",
        className,
      )}
    >
      Lowest Price
    </span>
  );
}
