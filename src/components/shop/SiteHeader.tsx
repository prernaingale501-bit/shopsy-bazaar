import { Heart, Search, ShoppingBag, Store, X } from "lucide-react";
import { toast } from "sonner";

import { useShop } from "@/hooks/use-shop";
import { CATEGORIES, type CategoryId } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export type PillId = "all" | CategoryId | "under-299";

const PILLS: { id: PillId; label: string }[] = [
  { id: "all", label: "All" },
  ...CATEGORIES.map((c) => ({ id: c.id as PillId, label: c.label })),
  { id: "under-299", label: "Under ₹299 Store" },
];

interface SiteHeaderProps {
  query: string;
  onQueryChange: (q: string) => void;
  activePill: PillId | null;
  onPillSelect: (id: PillId) => void;
}

function CounterBadge({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <span
      key={count}
      className="animate-pop absolute -right-1.5 -top-1.5 grid min-w-5 place-items-center rounded-full bg-marigold px-1 text-[11px] font-extrabold leading-5 text-marigold-foreground ring-2 ring-card"
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}

export function Logo() {
  return (
    <a href="/" className="flex shrink-0 items-center gap-2" aria-label="Shopsy Bazaar home">
      <span className="grid size-9 place-items-center rounded-xl bg-hero font-display text-lg font-extrabold text-primary-foreground shadow-brand">
        S
      </span>
      <span className="font-display text-xl font-extrabold leading-none tracking-tight text-primary sm:text-2xl">
        shopsy<span className="text-marigold-deep">bazaar</span>
      </span>
    </a>
  );
}

export function SiteHeader({ query, onQueryChange, activePill, onPillSelect }: SiteHeaderProps) {
  const { totals, wishlist, setCartOpen, setWishlistOpen } = useShop();

  const searchBox = (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
      }}
      className="relative w-full"
    >
      <Search className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-muted-foreground" />
      <input
        type="search"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder="Try Saree, Kurti or Search by Product Code"
        aria-label="Search products"
        className="h-11 w-full rounded-lg border border-input bg-card pl-10 pr-10 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/10 [&::-webkit-search-cancel-button]:hidden"
      />
      {query && (
        <button
          type="button"
          onClick={() => onQueryChange("")}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1 text-muted-foreground hover:bg-muted"
        >
          <X className="size-4" />
        </button>
      )}
    </form>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/85">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 lg:gap-8">
        <Logo />
        <div className="hidden flex-1 md:block md:max-w-xl">{searchBox}</div>
        <nav className="ml-auto flex items-center gap-1 sm:gap-2" aria-label="Account">
          <button
            type="button"
            onClick={() =>
              toast("Supplier onboarding opens soon", {
                description: "Sell to crores of customers at 0% commission.",
              })
            }
            className="hidden cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-foreground transition hover:bg-accent hover:text-primary lg:flex"
          >
            <Store className="size-[18px]" /> Become a Supplier
          </button>
          <span className="hidden h-6 w-px bg-border lg:block" />
          <button
            type="button"
            onClick={() => setWishlistOpen(true)}
            className="flex cursor-pointer flex-col items-center gap-0.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-foreground transition hover:bg-accent hover:text-primary"
          >
            <span className="relative">
              <Heart className="size-5" />
              <CounterBadge count={wishlist.length} />
            </span>
            <span className="hidden sm:block">Wishlist</span>
          </button>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="flex cursor-pointer flex-col items-center gap-0.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-foreground transition hover:bg-accent hover:text-primary"
          >
            <span className="relative">
              <ShoppingBag className="size-5" />
              <CounterBadge count={totals.itemCount} />
            </span>
            <span className="hidden sm:block">Cart</span>
          </button>
        </nav>
      </div>

      <div className="px-4 pb-3 md:hidden">{searchBox}</div>

      <div className="border-t border-border/70">
        <div className="scrollbar-none mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-2.5">
          {PILLS.map((pill) => {
            const active = activePill === pill.id;
            const isBudget = pill.id === "under-299";
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => onPillSelect(pill.id)}
                aria-pressed={active}
                className={cn(
                  "shrink-0 cursor-pointer rounded-full border px-4 py-1.5 text-sm font-semibold transition-all",
                  active
                    ? "border-primary bg-primary text-primary-foreground shadow-brand"
                    : isBudget
                      ? "border-marigold bg-marigold-soft text-foreground hover:bg-marigold"
                      : "border-border bg-card text-foreground hover:border-primary/50 hover:text-primary",
                )}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
