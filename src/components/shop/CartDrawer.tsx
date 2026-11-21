import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  Loader2,
  Minus,
  PartyPopper,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Trash2,
} from "lucide-react";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { useShop } from "@/hooks/use-shop";
import {
  formatINR,
  isValidPhone,
  isValidPincode,
  isValidUpiId,
  MAX_QTY_PER_LINE,
  type CartTotals,
} from "@/lib/shop";
import { cn } from "@/lib/utils";

type Step = "cart" | "address" | "payment" | "success";
type PayMethod = "cod" | "upi";

interface Address {
  name: string;
  phone: string;
  pincode: string;
  house: string;
  city: string;
}

const EMPTY_ADDRESS: Address = { name: "", phone: "", pincode: "", house: "", city: "" };

const STEPS: { id: Exclude<Step, "success">; label: string }[] = [
  { id: "cart", label: "Cart" },
  { id: "address", label: "Address" },
  { id: "payment", label: "Payment" },
];

function Stepper({ step }: { step: Step }) {
  const idx = STEPS.findIndex((s) => s.id === step);
  return (
    <ol className="flex items-center gap-2 text-xs font-bold">
      {STEPS.map((s, i) => (
        <li key={s.id} className="flex flex-1 items-center gap-2">
          <span
            className={cn(
              "grid size-6 shrink-0 place-items-center rounded-full",
              i <= idx ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
            )}
          >
            {i + 1}
          </span>
          <span className={i <= idx ? "text-foreground" : "text-muted-foreground"}>{s.label}</span>
          {i < STEPS.length - 1 && (
            <span className={cn("h-0.5 flex-1 rounded", i < idx ? "bg-primary" : "bg-border")} />
          )}
        </li>
      ))}
    </ol>
  );
}

function PriceSummary({ totals }: { totals: CartTotals }) {
  return (
    <div className="space-y-2 text-sm">
      <p className="font-bold text-foreground">Price Details ({totals.itemCount} items)</p>
      <div className="flex justify-between text-muted-foreground">
        <span>Total MRP</span>
        <span>{formatINR(totals.mrpTotal)}</span>
      </div>
      <div className="flex justify-between text-muted-foreground">
        <span>Discount on MRP</span>
        <span className="font-semibold text-success">−{formatINR(totals.savings)}</span>
      </div>
      <div className="flex justify-between text-muted-foreground">
        <span>Delivery Charges</span>
        <span className="font-semibold text-success">FREE</span>
      </div>
      <div className="flex justify-between border-t border-dashed border-border pt-2 text-base font-extrabold text-foreground">
        <span>Order Total</span>
        <span>{formatINR(totals.total)}</span>
      </div>
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string | undefined;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-bold text-foreground">{label}</span>
      {children}
      {error && <span className="block text-xs font-semibold text-destructive">{error}</span>}
    </label>
  );
}

const inputCls =
  "h-11 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/10";

export function CartDrawer() {
  const { lines, totals, setQty, removeLine, clearCart, cartOpen, setCartOpen } = useShop();
  const [step, setStep] = useState<Step>("cart");
  const [address, setAddress] = useState<Address>(EMPTY_ADDRESS);
  const [addrErrors, setAddrErrors] = useState<Partial<Record<keyof Address, string>>>({});
  const [method, setMethod] = useState<PayMethod>("cod");
  const [upiId, setUpiId] = useState("");
  const [upiError, setUpiError] = useState("");
  const [placing, setPlacing] = useState(false);
  const [order, setOrder] = useState<{ id: string; total: number; saved: number; method: PayMethod } | null>(
    null,
  );

  const handleOpenChange = (open: boolean) => {
    setCartOpen(open);
    if (!open && step === "success") {
      setStep("cart");
      setOrder(null);
    }
  };

  const submitAddress = () => {
    const errs: Partial<Record<keyof Address, string>> = {};
    if (address.name.trim().length < 2) errs.name = "Enter your full name";
    if (!isValidPhone(address.phone)) errs.phone = "Enter a valid 10-digit mobile number";
    if (!isValidPincode(address.pincode)) errs.pincode = "Enter a valid 6-digit pincode";
    if (address.house.trim().length < 5) errs.house = "Enter house no. and street";
    if (address.city.trim().length < 2) errs.city = "Enter your city";
    setAddrErrors(errs);
    if (Object.keys(errs).length === 0) setStep("payment");
  };

  const placeOrder = () => {
    if (method === "upi" && !isValidUpiId(upiId)) {
      setUpiError("Enter a valid UPI ID, e.g. name@okaxis");
      return;
    }
    setUpiError("");
    setPlacing(true);
    setTimeout(() => {
      setOrder({
        id: `SB${Date.now().toString().slice(-8)}`,
        total: totals.total,
        saved: totals.savings,
        method,
      });
      clearCart();
      setPlacing(false);
      setStep("success");
    }, 1400);
  };

  const update = (k: keyof Address) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setAddress((a) => ({ ...a, [k]: e.target.value }));

  return (
    <Sheet open={cartOpen} onOpenChange={handleOpenChange}>
      <SheetContent className="flex w-full flex-col gap-0 bg-background p-0 sm:max-w-md">
        <div className="space-y-3 border-b border-border bg-card px-5 pb-4 pt-5">
          <div className="flex items-center gap-2 pr-8">
            {(step === "address" || step === "payment") && (
              <button
                type="button"
                onClick={() => setStep(step === "payment" ? "address" : "cart")}
                className="cursor-pointer rounded-full p-1 hover:bg-muted"
                aria-label="Back"
              >
                <ArrowLeft className="size-5" />
              </button>
            )}
            <SheetTitle className="font-display text-xl font-extrabold text-foreground">
              {step === "success" ? "Order Placed" : step === "cart" ? "Your Cart" : step === "address" ? "Delivery Address" : "Payment"}
            </SheetTitle>
          </div>
          <SheetDescription className="sr-only">Review items and check out</SheetDescription>
          {step !== "success" && lines.length > 0 && <Stepper step={step} />}
        </div>

        {step === "success" && order ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <span className="grid size-20 place-items-center rounded-full bg-success-soft">
              <CheckCircle2 className="size-11 text-success" />
            </span>
            <div>
              <h3 className="text-2xl font-extrabold text-foreground">Yay! Order confirmed</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Order <span className="font-bold text-foreground">#{order.id}</span> will reach you in
                4–6 days.
              </p>
            </div>
            <div className="w-full rounded-xl bg-card p-4 text-sm shadow-card">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Amount</span>
                <span className="font-bold">{formatINR(order.total)}</span>
              </div>
              <div className="mt-1 flex justify-between">
                <span className="text-muted-foreground">Payment</span>
                <span className="font-bold">{order.method === "cod" ? "Cash on Delivery" : "UPI · Paid"}</span>
              </div>
              <div className="mt-3 flex items-center justify-center gap-2 rounded-lg bg-success-soft py-2 font-bold text-success">
                <PartyPopper className="size-4" /> You saved {formatINR(order.saved)}
              </div>
            </div>
            <Button variant="brand" size="xl" className="w-full" onClick={() => handleOpenChange(false)}>
              Continue Shopping
            </Button>
          </div>
        ) : lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <span className="grid size-20 place-items-center rounded-full bg-primary-soft">
              <ShoppingBag className="size-9 text-primary" />
            </span>
            <h3 className="text-xl font-extrabold text-foreground">Your cart is empty</h3>
            <p className="text-sm text-muted-foreground">
              Just relax, let us help you find some first-class products.
            </p>
            <Button variant="brand" size="xl" onClick={() => setCartOpen(false)}>
              Start Shopping
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
              {step === "cart" && (
                <>
                  <div className="flex items-center gap-2 rounded-xl bg-success-soft px-4 py-3 text-sm font-bold text-success">
                    <PartyPopper className="size-4 shrink-0" />
                    Yay! You're saving {formatINR(totals.savings)} on this order
                  </div>
                  <ul className="space-y-3">
                    {lines.map((line) => (
                      <li key={line.key} className="flex gap-3 rounded-xl bg-card p-3 shadow-card">
                        <img
                          src={line.product.image}
                          alt={line.product.name}
                          className="h-24 w-20 shrink-0 rounded-lg object-cover"
                        />
                        <div className="flex min-w-0 flex-1 flex-col">
                          <p className="line-clamp-2 text-sm font-semibold text-foreground">
                            {line.product.name}
                          </p>
                          <p className="text-xs text-muted-foreground">Size: {line.size}</p>
                          <div className="mt-1 flex items-baseline gap-2">
                            <span className="font-extrabold text-foreground">
                              {formatINR(line.product.price * line.qty)}
                            </span>
                            <span className="text-xs text-muted-foreground line-through">
                              {formatINR(line.product.mrp * line.qty)}
                            </span>
                          </div>
                          <div className="mt-auto flex items-center justify-between pt-2">
                            <div className="flex items-center rounded-full border border-border">
                              <button
                                type="button"
                                onClick={() => setQty(line.key, line.qty - 1)}
                                className="grid size-8 cursor-pointer place-items-center rounded-full hover:bg-muted"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="size-3.5" />
                              </button>
                              <span className="w-7 text-center text-sm font-bold tabular-nums">{line.qty}</span>
                              <button
                                type="button"
                                onClick={() => setQty(line.key, line.qty + 1)}
                                disabled={line.qty >= MAX_QTY_PER_LINE}
                                className="grid size-8 cursor-pointer place-items-center rounded-full hover:bg-muted disabled:opacity-40"
                                aria-label="Increase quantity"
                              >
                                <Plus className="size-3.5" />
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeLine(line.key)}
                              className="flex cursor-pointer items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-destructive"
                            >
                              <Trash2 className="size-3.5" /> Remove
                            </button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {step === "address" && (
                <div className="space-y-3 rounded-xl bg-card p-4 shadow-card">
                  <Field label="Full Name" error={addrErrors.name}>
                    <input className={inputCls} value={address.name} onChange={update("name")} placeholder="Priya Sharma" />
                  </Field>
                  <Field label="Mobile Number" error={addrErrors.phone}>
                    <input
                      className={inputCls}
                      value={address.phone}
                      onChange={update("phone")}
                      inputMode="numeric"
                      maxLength={10}
                      placeholder="10-digit mobile number"
                    />
                  </Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Pincode" error={addrErrors.pincode}>
                      <input
                        className={inputCls}
                        value={address.pincode}
                        onChange={update("pincode")}
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="560001"
                      />
                    </Field>
                    <Field label="City" error={addrErrors.city}>
                      <input className={inputCls} value={address.city} onChange={update("city")} placeholder="Bengaluru" />
                    </Field>
                  </div>
                  <Field label="House No., Building, Street" error={addrErrors.house}>
                    <input className={inputCls} value={address.house} onChange={update("house")} placeholder="12B, MG Road" />
                  </Field>
                </div>
              )}

              {step === "payment" && (
                <div className="space-y-3">
                  <div className="rounded-xl bg-card p-4 text-sm shadow-card">
                    <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Deliver to</p>
                    <p className="mt-1 font-bold text-foreground">
                      {address.name} · {address.phone}
                    </p>
                    <p className="text-muted-foreground">
                      {address.house}, {address.city} – {address.pincode}
                    </p>
                  </div>
                  {(
                    [
                      { id: "cod", icon: Banknote, title: "Cash on Delivery", sub: "Pay in cash when your order arrives" },
                      { id: "upi", icon: Smartphone, title: "UPI", sub: "Google Pay, PhonePe, Paytm & more" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setMethod(opt.id)}
                      aria-pressed={method === opt.id}
                      className={cn(
                        "flex w-full cursor-pointer items-center gap-3 rounded-xl border-2 bg-card p-4 text-left outline-none transition focus-visible:ring-4 focus-visible:ring-primary/15",
                        method === opt.id ? "border-primary shadow-brand" : "border-transparent shadow-card",
                      )}
                    >
                      <span
                        className={cn(
                          "grid size-10 place-items-center rounded-full",
                          method === opt.id ? "bg-primary text-primary-foreground" : "bg-muted text-foreground",
                        )}
                      >
                        <opt.icon className="size-5" />
                      </span>
                      <span className="flex-1">
                        <span className="block font-bold text-foreground">{opt.title}</span>
                        <span className="block text-xs text-muted-foreground">{opt.sub}</span>
                      </span>
                      <span
                        className={cn(
                          "size-5 rounded-full border-2",
                          method === opt.id ? "border-[6px] border-primary" : "border-input",
                        )}
                      />
                    </button>
                  ))}
                  {method === "upi" && (
                    <Field label="UPI ID" error={upiError}>
                      <input
                        className={inputCls}
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="yourname@okaxis"
                      />
                    </Field>
                  )}
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <ShieldCheck className="size-4 text-success" /> 100% safe & secure payments
                  </p>
                </div>
              )}

              <div className="rounded-xl bg-card p-4 shadow-card">
                <PriceSummary totals={totals} />
              </div>
            </div>

            <div className="flex items-center gap-3 border-t border-border bg-card px-5 py-4">
              <div className="flex-1">
                <p className="text-lg font-extrabold leading-tight text-foreground">{formatINR(totals.total)}</p>
                <p className="text-xs font-semibold text-success">Saved {formatINR(totals.savings)}</p>
              </div>
              {step === "cart" && (
                <Button variant="brand" size="xl" onClick={() => setStep("address")}>
                  Continue
                </Button>
              )}
              {step === "address" && (
                <Button variant="brand" size="xl" onClick={submitAddress}>
                  Continue to Payment
                </Button>
              )}
              {step === "payment" && (
                <Button variant="brand" size="xl" onClick={placeOrder} disabled={placing}>
                  {placing ? <Loader2 className="animate-spin" /> : null}
                  {placing ? "Placing…" : method === "upi" ? "Pay Now" : "Place Order"}
                </Button>
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
