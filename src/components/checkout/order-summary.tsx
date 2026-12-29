"use client";

import { useState } from "react";
import Image from "next/image";
import { Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FREE_SHIPPING_FROM } from "@/lib/catalog";
import { formatBRL } from "@/lib/format";
import { computeTotals, useCart } from "@/store/cart";

export function OrderItems() {
  const items = useCart((s) => s.items);
  const setQty = useCart((s) => s.setQty);

  return (
    <ul className="flex flex-col divide-y divide-border">
      {items.map((item) => (
        <li key={item.key} className="flex gap-4 py-4">
          {item.image ? (
            <div className="relative size-20 shrink-0 overflow-hidden rounded-md bg-stone">
              <Image src={item.image} alt="" fill sizes="80px" className="object-cover" />
            </div>
          ) : (
            <div className="size-20 shrink-0 rounded-md bg-stone p-3">
              <div className="size-full rounded" style={{ background: item.hex }} />
            </div>
          )}
          <div className="flex flex-1 flex-col gap-1">
            <div className="flex justify-between gap-2">
              <p className="text-sm font-medium">{item.name}</p>
              <p className="text-sm tabular-nums">{formatBRL(item.price * item.qty)}</p>
            </div>
            {item.variant && <p className="text-xs text-muted-foreground">{item.variant}</p>}
            <div className="mt-auto flex items-center justify-between">
              <div className="flex items-center rounded-full border border-border">
                <button
                  type="button"
                  onClick={() => setQty(item.key, item.qty - 1)}
                  aria-label={`Diminuir quantidade de ${item.name}`}
                  className="grid size-8 place-items-center"
                >
                  <Minus className="size-3.5" />
                </button>
                <span className="w-6 text-center text-sm tabular-nums" aria-live="polite">
                  {item.qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty(item.key, item.qty + 1)}
                  aria-label={`Aumentar quantidade de ${item.name}`}
                  className="grid size-8 place-items-center"
                >
                  <Plus className="size-3.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => setQty(item.key, 0)}
                aria-label={`Remover ${item.name}`}
                className="grid size-8 place-items-center rounded-full text-muted-foreground hover:text-foreground"
              >
                <Trash2 className="size-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function CouponField() {
  const coupon = useCart((s) => s.coupon);
  const applyCoupon = useCart((s) => s.applyCoupon);
  const removeCoupon = useCart((s) => s.removeCoupon);
  const [code, setCode] = useState("");
  const [error, setError] = useState(false);

  if (coupon) {
    return (
      <div className="flex items-center justify-between rounded-md border border-dashed border-border px-3 py-2 text-sm">
        <span>
          Cupom <strong className="font-medium">{coupon}</strong> aplicado
        </span>
        <button type="button" onClick={removeCoupon} className="text-muted-foreground underline underline-offset-4">
          Remover
        </button>
      </div>
    );
  }

  return (
    <form
      className="flex flex-col gap-1.5"
      onSubmit={(e) => {
        e.preventDefault();
        setError(!applyCoupon(code));
      }}
    >
      <label htmlFor="coupon" className="text-xs text-muted-foreground">
        Cupom promocional
      </label>
      <div className="flex gap-2">
        <Input
          id="coupon"
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            setError(false);
          }}
          placeholder="Ex: BRUMA10"
          aria-invalid={error || undefined}
          aria-describedby={error ? "coupon-error" : undefined}
          className="uppercase placeholder:normal-case"
        />
        <Button type="submit" variant="outline" className="h-11 px-5">
          Aplicar
        </Button>
      </div>
      {error && (
        <p id="coupon-error" role="alert" className="text-xs text-destructive">
          Cupom inválido ou expirado.
        </p>
      )}
    </form>
  );
}

export function Totals() {
  const items = useCart((s) => s.items);
  const coupon = useCart((s) => s.coupon);
  const { subtotal, discount, shipping, total } = computeTotals(items, coupon);
  const missing = FREE_SHIPPING_FROM - subtotal;

  return (
    <div className="flex flex-col gap-2 text-sm tabular-nums">
      {missing > 0 ? (
        <p className="text-xs text-muted-foreground">
          Faltam <strong className="font-medium text-foreground">{formatBRL(missing)}</strong> para frete grátis
        </p>
      ) : (
        <p className="text-xs text-[#4d6447]">Você ganhou frete grátis</p>
      )}
      <div className="h-1 overflow-hidden rounded-full bg-border" aria-hidden>
        <div
          className="h-full rounded-full bg-sage transition-[width]"
          style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING_FROM) * 100)}%` }}
        />
      </div>
      <dl className="mt-2 flex flex-col gap-2">
        <Row label="Subtotal" value={formatBRL(subtotal)} />
        {discount > 0 && <Row label={`Desconto (${coupon})`} value={`− ${formatBRL(discount)}`} />}
        <Row label="Frete" value={shipping === 0 ? "Grátis" : formatBRL(shipping)} />
        <div className="mt-1 flex justify-between border-t border-border pt-3 text-base font-semibold">
          <dt>Total</dt>
          <dd data-testid="order-total">{formatBRL(total)}</dd>
        </div>
      </dl>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-muted-foreground">
      <dt>{label}</dt>
      <dd className="text-foreground">{value}</dd>
    </div>
  );
}
