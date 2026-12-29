"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, Heart, Plus, Share2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { COLORS, CROSS_SELL, PRODUCT, SIZES } from "@/lib/catalog";
import { formatBRL } from "@/lib/format";
import { computeTotals, useCart } from "@/store/cart";

export function BuyBox() {
  const [expanded, setExpanded] = useState(false);
  const [sizeError, setSizeError] = useState(false);
  const [added, setAdded] = useState(false);
  const { color, size, setColor, setSize, addVest, openCheckout } = useCart();
  const colorName = COLORS.find((c) => c.id === color)?.name;
  const discountPct = Math.round((1 - PRODUCT.price / PRODUCT.originalPrice) * 100);

  function add() {
    const ok = addVest();
    setSizeError(!ok);
    if (ok) {
      setAdded(true);
      setTimeout(() => setAdded(false), 1500);
    }
    return ok;
  }

  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Navegação estrutural" className="text-xs text-muted-foreground">
        <ol className="flex gap-1.5">
          <li><a href="#" className="hover:text-foreground">Início</a> /</li>
          <li><a href="#" className="hover:text-foreground">Coletes</a> /</li>
          <li aria-current="page" className="text-foreground">{PRODUCT.name}</li>
        </ol>
      </nav>

      <div className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-2xl font-semibold sm:text-3xl lg:text-4xl">{PRODUCT.name}</h1>
          <div className="flex gap-1">
            <button type="button" aria-label="Compartilhar" className="grid size-9 place-items-center rounded-full border border-border hover:bg-muted">
              <Share2 className="size-4" strokeWidth={1.5} />
            </button>
            <button type="button" aria-label="Favoritar" className="grid size-9 place-items-center rounded-full border border-border hover:bg-muted">
              <Heart className="size-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="flex" aria-hidden>
            {Array.from({ length: 5 }, (_, i) => (
              <Star key={i} className="size-4 fill-star text-star" />
            ))}
          </span>
          <span className="tabular-nums">{PRODUCT.rating.toLocaleString("pt-BR")}</span>
          <a href="#reviews" className="text-muted-foreground underline-offset-4 hover:underline">
            ({PRODUCT.reviews} avaliações)
          </a>
        </div>
        <div className="flex items-baseline gap-3 tabular-nums">
          <span className="text-2xl font-semibold">{formatBRL(PRODUCT.price)}</span>
          <s className="text-muted-foreground">{formatBRL(PRODUCT.originalPrice)}</s>
          <span className="rounded-full bg-sage/15 px-2 py-0.5 text-xs font-medium text-[#4d6447]">
            -{discountPct}%
          </span>
        </div>
      </div>

      <div className="text-sm leading-relaxed text-muted-foreground">
        <p className={cn(!expanded && "line-clamp-2")}>{PRODUCT.description}</p>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="mt-1 font-medium text-foreground underline underline-offset-4"
        >
          {expanded ? "Mostrar menos" : "Mostrar mais"}
        </button>
      </div>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 text-sm">
          Cor: <span className="text-muted-foreground">{colorName}</span>
        </legend>
        <div className="flex flex-wrap gap-3">
          {COLORS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setColor(c.id)}
              aria-label={c.name}
              aria-pressed={color === c.id}
              className={cn(
                "size-9 rounded-full border-2 p-0.5 transition-colors",
                color === c.id ? "border-foreground" : "border-transparent hover:border-border",
              )}
            >
              <span className="block size-full rounded-full border border-black/10" style={{ background: c.hex }} />
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 flex w-full items-center justify-between text-sm">
          <span>Tamanho{size && <span className="text-muted-foreground">: {size}</span>}</span>
          <a href="#faq" className="text-muted-foreground underline underline-offset-4 hover:text-foreground">
            Ver guia de tamanhos
          </a>
        </legend>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8 md:grid-cols-4 lg:grid-cols-8">
          {SIZES.map((s) => (
            <button
              key={s.id}
              type="button"
              disabled={!s.available}
              onClick={() => {
                setSize(s.id);
                setSizeError(false);
              }}
              aria-pressed={size === s.id}
              className={cn(
                "h-10 rounded-md border text-sm tabular-nums transition-colors",
                size === s.id
                  ? "border-foreground bg-foreground text-background"
                  : "border-border hover:border-foreground",
                !s.available && "cursor-not-allowed text-muted-foreground/50 line-through hover:border-border",
              )}
            >
              {s.id}
            </button>
          ))}
        </div>
        {sizeError && (
          <p role="alert" className="text-sm text-destructive">
            Selecione um tamanho para continuar.
          </p>
        )}
      </fieldset>

      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
        <Button size="pill" onClick={() => add() && openCheckout()}>
          Finalizar compra
        </Button>
        <Button size="pill" variant="outline" onClick={add}>
          {added ? (
            <>
              <Check /> Adicionado
            </>
          ) : (
            "Adicionar à sacola"
          )}
        </Button>
      </div>

      <PairItWith />
    </div>
  );
}

function PairItWith() {
  const addItem = useCart((s) => s.addItem);
  const items = useCart((s) => s.items);
  const { subtotal } = computeTotals(items, null);

  return (
    <section aria-labelledby="pair-title" className="flex flex-col gap-3 border-t border-border pt-6">
      <div className="flex items-baseline justify-between">
        <h2 id="pair-title" className="text-sm font-medium">Combine com</h2>
        <span className="text-xs text-muted-foreground tabular-nums" aria-live="polite">
          Subtotal da sacola: {formatBRL(subtotal)}
        </span>
      </div>
      <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto scroll-px-4 px-4 pb-1 [scrollbar-width:none] md:mx-0 md:scroll-px-0 md:px-0">
        {CROSS_SELL.map((p) => (
          <li key={p.id} className="flex w-44 shrink-0 snap-start flex-col gap-2 rounded-lg border border-border p-2">
            <div className="relative aspect-[3/4] overflow-hidden rounded-md bg-stone">
              {p.image ? (
                <Image src={p.image} alt="" fill sizes="160px" className="object-cover" />
              ) : (
                <div className="absolute inset-4 rounded-md" style={{ background: p.hex }} />
              )}
            </div>
            <p className="line-clamp-2 text-xs leading-snug">{p.name}</p>
            <div className="mt-auto flex items-center justify-between gap-2">
              <span className="text-xs font-medium tabular-nums">{formatBRL(p.price)}</span>
              <button
                type="button"
                onClick={() => addItem({ key: p.id, name: p.name, price: p.price, hex: p.hex, image: p.image })}
                aria-label={`Adicionar ${p.name} à sacola`}
                className="flex items-center gap-0.5 rounded-full border border-border px-2 py-1 text-[11px] hover:border-foreground"
              >
                <Plus className="size-3" /> Adicionar
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
