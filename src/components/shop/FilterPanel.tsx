import { Star } from "lucide-react";
import type { ReactNode } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { CATEGORIES, PRODUCTS, type CategoryId } from "@/lib/catalog";
import {
  activeFilterCount,
  DISCOUNT_OPTIONS,
  EMPTY_FILTERS,
  PRICE_RANGES,
  RATING_OPTIONS,
  type Filters,
  type PriceRangeId,
} from "@/lib/shop";
import { cn } from "@/lib/utils";

interface FilterPanelProps {
  filters: Filters;
  onChange: (next: Filters) => void;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="border-b border-border py-4 last:border-b-0">
      <h4 className="mb-3 font-sans text-xs font-bold uppercase tracking-wider text-foreground">
        {title}
      </h4>
      {children}
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex cursor-pointer items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition",
        active
          ? "border-primary bg-primary-soft text-primary"
          : "border-border bg-card text-foreground hover:border-primary/50",
      )}
    >
      {children}
    </button>
  );
}

const countByCategory = PRODUCTS.reduce<Record<string, number>>((acc, p) => {
  acc[p.category] = (acc[p.category] ?? 0) + 1;
  return acc;
}, {});

export function FilterPanel({ filters, onChange }: FilterPanelProps) {
  const toggleCategory = (id: CategoryId) =>
    onChange({
      ...filters,
      categories: filters.categories.includes(id)
        ? filters.categories.filter((c) => c !== id)
        : [...filters.categories, id],
    });

  const togglePrice = (id: PriceRangeId) =>
    onChange({
      ...filters,
      priceRanges: filters.priceRanges.includes(id)
        ? filters.priceRanges.filter((r) => r !== id)
        : [...filters.priceRanges, id],
    });

  const count = activeFilterCount(filters);

  return (
    <div>
      <div className="flex items-center justify-between pb-2">
        <h3 className="text-lg font-extrabold text-foreground">Filters</h3>
        {count > 0 && (
          <button
            type="button"
            onClick={() => onChange({ ...EMPTY_FILTERS, query: filters.query })}
            className="cursor-pointer text-xs font-bold uppercase tracking-wide text-primary hover:underline"
          >
            Clear all ({count})
          </button>
        )}
      </div>

      <Section title="Category">
        <ul className="space-y-2.5">
          {CATEGORIES.map((c) => {
            const id = `cat-${c.id}`;
            return (
              <li key={c.id} className="flex items-center gap-2.5">
                <Checkbox
                  id={id}
                  checked={filters.categories.includes(c.id)}
                  onCheckedChange={() => toggleCategory(c.id)}
                  className="border-input data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
                />
                <label htmlFor={id} className="flex-1 cursor-pointer text-sm text-foreground">
                  {c.label}
                </label>
                <span className="text-xs text-muted-foreground">{countByCategory[c.id] ?? 0}</span>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section title="Price">
        <div className="flex flex-wrap gap-2">
          {PRICE_RANGES.map((r) => (
            <Chip key={r.id} active={filters.priceRanges.includes(r.id)} onClick={() => togglePrice(r.id)}>
              {r.label}
            </Chip>
          ))}
        </div>
      </Section>

      <Section title="Customer Rating">
        <div className="flex flex-wrap gap-2">
          {RATING_OPTIONS.map((r) => (
            <Chip
              key={r}
              active={filters.minRating === r}
              onClick={() => onChange({ ...filters, minRating: filters.minRating === r ? null : r })}
            >
              {r.toFixed(1)}
              <Star className="size-3 fill-marigold text-marigold" /> & above
            </Chip>
          ))}
        </div>
      </Section>

      <Section title="Discount">
        <div className="flex flex-wrap gap-2">
          {DISCOUNT_OPTIONS.map((d) => (
            <Chip
              key={d}
              active={filters.minDiscount === d}
              onClick={() =>
                onChange({ ...filters, minDiscount: filters.minDiscount === d ? null : d })
              }
            >
              {d}% or more
            </Chip>
          ))}
        </div>
      </Section>
    </div>
  );
}
