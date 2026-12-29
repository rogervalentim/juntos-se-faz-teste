"use client";

import { useState } from "react";
import { FramedImage } from "@/components/framed-image";
import { cn } from "@/lib/utils";
import { COLORS } from "@/lib/catalog";
import { useCart } from "@/store/cart";

// Each view is a framing of the same photo: the point (x, y) in 0–1 is centred at `zoom`.
const VIEWS = [
  { label: "Frente", x: 0.5, y: 0.5, zoom: 1 },
  { label: "Capuz", x: 0.5, y: 0.2, zoom: 2.2 },
  { label: "Bolso do peito", x: 0.36, y: 0.42, zoom: 2.6 },
  { label: "Bolso inferior", x: 0.36, y: 0.64, zoom: 2.4 },
  { label: "Mosquetão e garrafa", x: 0.57, y: 0.74, zoom: 2.2 },
];

export function Gallery() {
  const [active, setActive] = useState(0);
  const colorId = useCart((s) => s.color);
  const color = COLORS.find((c) => c.id === colorId) ?? COLORS[0];

  return (
    <div className="flex flex-col gap-3 md:sticky md:top-24 md:self-start">
      <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-stone">
        <FramedImage
          key={`${color.id}-${active}`}
          src={color.image}
          alt={`Colete Eco Tech ${color.name} — ${VIEWS[active].label}`}
          framing={VIEWS[active]}
          sizes={`(min-width: 768px) ${Math.round(55 * VIEWS[active].zoom)}vw, ${Math.round(100 * VIEWS[active].zoom)}vw`}
          priority={active === 0}
        />
      </div>
      <div className="grid grid-cols-5 gap-2 sm:gap-3">
        {VIEWS.map((view, i) => (
          <button
            key={view.label}
            type="button"
            onClick={() => setActive(i)}
            aria-label={`Ver ${view.label}`}
            aria-pressed={active === i}
            className={cn(
              "relative aspect-[4/5] overflow-hidden rounded-md border bg-stone transition-colors",
              active === i ? "border-foreground" : "border-transparent hover:border-border",
            )}
          >
            <FramedImage src={color.image} alt="" framing={view} sizes={`(min-width: 1024px) ${Math.round(11 * view.zoom)}vw, ${Math.round(20 * view.zoom)}vw`} />
          </button>
        ))}
      </div>
    </div>
  );
}
