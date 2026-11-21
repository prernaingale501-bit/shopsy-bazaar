import { Banknote, RotateCcw, Truck } from "lucide-react";

import { Logo } from "./SiteHeader";

const COLS = [
  { title: "Shop", links: ["Women Ethnic", "Women Western", "Men", "Kids", "Under ₹299 Store"] },
  { title: "Help", links: ["Track Order", "Returns & Refunds", "Cash on Delivery", "Contact Us"] },
  { title: "Sell", links: ["Become a Supplier", "Supplier Hub", "0% Commission"] },
];

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border bg-card">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-[1.3fr_repeat(3,1fr)]">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-xs text-sm text-muted-foreground">
            India's value fashion bazaar — lowest prices from trusted local suppliers, delivered free
            to 28,000+ pincodes.
          </p>
          <ul className="flex flex-wrap gap-4 text-xs font-semibold text-foreground">
            <li className="flex items-center gap-1.5"><Truck className="size-4 text-primary" /> Free Delivery</li>
            <li className="flex items-center gap-1.5"><Banknote className="size-4 text-primary" /> COD</li>
            <li className="flex items-center gap-1.5"><RotateCcw className="size-4 text-primary" /> 7-Day Returns</li>
          </ul>
        </div>
        {COLS.map((col) => (
          <div key={col.title}>
            <h4 className="mb-3 font-sans text-xs font-bold uppercase tracking-wider text-foreground">
              {col.title}
            </h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {col.links.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border py-5 text-center text-xs text-muted-foreground">
        © 2026 Shopsy Bazaar. Prices inclusive of all taxes.
      </div>
    </footer>
  );
}
