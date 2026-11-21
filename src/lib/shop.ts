import type { CategoryId, Product } from "./catalog";

export type PriceRangeId = "under-199" | "200-499" | "500-plus";

export const PRICE_RANGES: { id: PriceRangeId; label: string; min: number; max: number }[] = [
  { id: "under-199", label: "Under ₹199", min: 0, max: 199 },
  { id: "200-499", label: "₹200 – ₹499", min: 200, max: 499 },
  { id: "500-plus", label: "₹500+", min: 500, max: Number.POSITIVE_INFINITY },
];

export const DISCOUNT_OPTIONS = [10, 30, 50, 70] as const;
export const RATING_OPTIONS = [4, 3.5] as const;
export const BUDGET_STORE_MAX = 299;

export type SortId = "relevance" | "price-asc" | "price-desc" | "rating" | "discount";

export const SORT_OPTIONS: { id: SortId; label: string }[] = [
  { id: "relevance", label: "Relevance" },
  { id: "price-asc", label: "Price: Low to High" },
  { id: "price-desc", label: "Price: High to Low" },
  { id: "rating", label: "Customer Rating" },
  { id: "discount", label: "Discount" },
];

export interface Filters {
  categories: CategoryId[];
  priceRanges: PriceRangeId[];
  minRating: number | null;
  minDiscount: number | null;
  /** "Under ₹299 Store" cap. */
  maxPrice: number | null;
  query: string;
}

export const EMPTY_FILTERS: Filters = {
  categories: [],
  priceRanges: [],
  minRating: null,
  minDiscount: null,
  maxPrice: null,
  query: "",
};

export function discountPercent(product: Pick<Product, "price" | "mrp">): number {
  if (product.mrp <= 0 || product.price >= product.mrp) return 0;
  return Math.round(((product.mrp - product.price) / product.mrp) * 100);
}

export function inPriceRange(price: number, rangeId: PriceRangeId): boolean {
  const range = PRICE_RANGES.find((r) => r.id === rangeId);
  if (!range) return false;
  return price >= range.min && price <= range.max;
}

export function matchesQuery(product: Product, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  if (product.code.toLowerCase() === q) return true;
  const haystack = `${product.name} ${product.code} ${product.fabric} ${product.category}`.toLowerCase();
  return q.split(/\s+/).every((word) => haystack.includes(word));
}

export function filterProducts(products: Product[], filters: Filters): Product[] {
  return products.filter((p) => {
    if (filters.categories.length && !filters.categories.includes(p.category)) return false;
    if (filters.priceRanges.length && !filters.priceRanges.some((r) => inPriceRange(p.price, r)))
      return false;
    if (filters.minRating !== null && p.rating < filters.minRating) return false;
    if (filters.minDiscount !== null && discountPercent(p) < filters.minDiscount) return false;
    if (filters.maxPrice !== null && p.price > filters.maxPrice) return false;
    return matchesQuery(p, filters.query);
  });
}

export function sortProducts(products: Product[], sort: SortId): Product[] {
  const list = [...products];
  switch (sort) {
    case "price-asc":
      return list.sort((a, b) => a.price - b.price);
    case "price-desc":
      return list.sort((a, b) => b.price - a.price);
    case "rating":
      return list.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    case "discount":
      return list.sort((a, b) => discountPercent(b) - discountPercent(a));
    default:
      return list;
  }
}

export function activeFilterCount(filters: Filters): number {
  return (
    filters.categories.length +
    filters.priceRanges.length +
    (filters.minRating !== null ? 1 : 0) +
    (filters.minDiscount !== null ? 1 : 0) +
    (filters.maxPrice !== null ? 1 : 0)
  );
}

export interface CartLine {
  key: string;
  product: Product;
  size: string;
  qty: number;
}

export const MAX_QTY_PER_LINE = 10;

export function cartLineKey(productId: string, size: string): string {
  return `${productId}__${size}`;
}

export interface CartTotals {
  itemCount: number;
  mrpTotal: number;
  subtotal: number;
  savings: number;
  delivery: number;
  total: number;
}

export function cartTotals(lines: CartLine[]): CartTotals {
  let itemCount = 0;
  let mrpTotal = 0;
  let subtotal = 0;
  for (const line of lines) {
    itemCount += line.qty;
    mrpTotal += line.product.mrp * line.qty;
    subtotal += line.product.price * line.qty;
  }
  const delivery = 0; // Free delivery on every order
  return {
    itemCount,
    mrpTotal,
    subtotal,
    savings: mrpTotal - subtotal,
    delivery,
    total: subtotal + delivery,
  };
}

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export function formatCount(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "")}k`;
  return String(n);
}

export const isValidPhone = (v: string) => /^[6-9]\d{9}$/.test(v.trim());
export const isValidPincode = (v: string) => /^[1-9]\d{5}$/.test(v.trim());
export const isValidUpiId = (v: string) => /^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(v.trim());
