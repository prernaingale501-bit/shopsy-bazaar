import { Banknote, RotateCcw, Timer, Truck } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { heroImages } from "@/lib/catalog";

const TRUST = [
  { icon: Truck, label: "Free Delivery" },
  { icon: Banknote, label: "Cash on Delivery" },
  { icon: RotateCcw, label: "Easy 7-Day Returns" },
];

function useCountdownToMidnight() {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(24, 0, 0, 0);
      setLeft(Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000)));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return left;
}

export function FlashSaleTimer() {
  const left = useCountdownToMidnight();
  const parts =
    left === null
      ? ["--", "--", "--"]
      : [Math.floor(left / 3600), Math.floor((left % 3600) / 60), left % 60].map((n) =>
          String(n).padStart(2, "0"),
        );
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-card/95 p-3 pr-4 shadow-lift backdrop-blur">
      <span className="grid size-10 place-items-center rounded-xl bg-marigold-gradient text-marigold-foreground">
        <Timer className="size-5" />
      </span>
      <div>
        <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
          Flash sale ends in
        </p>
        <div className="flex items-center gap-1 font-display text-lg font-extrabold tabular-nums text-foreground">
          {parts.map((p, i) => (
            <span key={i} className="flex items-center gap-1">
              <span className="rounded-md bg-primary px-1.5 py-0.5 text-primary-foreground">{p}</span>
              {i < 2 && <span className="text-primary">:</span>}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function HeroBanner({ onShopNow }: { onShopNow: () => void }) {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-5">
      <div className="relative grid overflow-hidden rounded-3xl bg-hero text-primary-foreground lg:grid-cols-[1.15fr_1fr]">
        <div className="hero-pattern pointer-events-none absolute inset-0 opacity-60" />
        <div className="relative z-10 flex flex-col justify-center gap-6 px-6 py-10 sm:px-10 lg:py-14">
          <span className="w-fit rounded-full bg-marigold px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-marigold-foreground">
            Mega Value Days · Up to 80% off
          </span>
          <h1 className="font-display text-4xl font-extrabold leading-[1.02] sm:text-5xl lg:text-6xl">
            Lowest Prices,
            <br />
            <span className="text-marigold">Best Quality</span> Shopping
          </h1>
          <p className="max-w-md text-base text-primary-foreground/80 sm:text-lg">
            Sarees, kurtis, oversized tees, jhumkas & sneakers from 2 lakh+ Indian suppliers —
            starting at just ₹99.
          </p>
          <div>
            <Button variant="hero-light" size="xl" onClick={onShopNow}>
              Shop Now
            </Button>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-3 border-t border-primary-foreground/20 pt-5">
            {TRUST.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2 text-sm font-semibold">
                <span className="grid size-8 place-items-center rounded-full bg-primary-foreground/15">
                  <Icon className="size-4 text-marigold" />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative min-h-[320px] sm:min-h-[400px]">
          <img
            src={heroImages.main}
            alt="Woman wearing a rani pink Kanjivaram style saree"
            className="absolute inset-0 h-full w-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-primary/60 via-transparent to-transparent lg:from-primary/70" />
          <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-3 sm:bottom-6 sm:left-6 sm:right-6">
            <FlashSaleTimer />
            <div className="hidden rotate-3 overflow-hidden rounded-2xl border-4 border-card shadow-lift sm:block">
              <img
                src={heroImages.side}
                alt="Banarasi silk saree"
                className="h-36 w-28 object-cover"
              />
              <div className="bg-marigold px-2 py-1 text-center text-xs font-extrabold text-marigold-foreground">
                Sarees from ₹549
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
