"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Check, Copy, CreditCard, Loader2, QrCode, ShieldCheck, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { MAX_INSTALLMENTS } from "@/lib/catalog";
import { formatBRL, maskCard, maskCVV, maskExpiry } from "@/lib/format";
import { cardSchema, type CardData } from "@/lib/schemas";
import { GatewayError, SANDBOX_CARDS, type PaymentMethod } from "@/lib/payment/gateway";
import { computeTotals, useCart } from "@/store/cart";
import { Field } from "./field";

export function PaymentStep({ onBack }: { onBack: () => void }) {
  const [method, setMethod] = useState<PaymentMethod>("pix");
  const payment = useCart((s) => s.payment);
  const startPayment = useCart((s) => s.startPayment);
  const retryPayment = useCart((s) => s.retryPayment);
  const total = useCart((s) => computeTotals(s.items, s.coupon).total);

  // Form lives here (always mounted) so values survive cancel/error and retries.
  const form = useForm<CardData>({
    resolver: zodResolver(cardSchema),
    mode: "onTouched",
    defaultValues: { number: "", holder: "", expiry: "", cvv: "", installments: "1" },
  });

  const { status } = payment;
  const busy = status === "loading";

  if (status === "initiated" && payment.initiated) {
    return payment.initiated.method === "pix" ? (
      <PixInitiated copyPaste={payment.initiated.copyPaste} expiresAt={payment.initiated.expiresAt} total={total} />
    ) : (
      <CardInitiated last4={payment.initiated.last4} installments={payment.initiated.installments} total={total} />
    );
  }

  const pay = () => {
    if (method === "pix") return startPayment({ method: "pix" });
    return form.handleSubmit((card) =>
      startPayment({ method: "card", card: { number: card.number, installments: Number(card.installments) } }),
    )();
  };

  const masked = (name: "number" | "expiry" | "cvv", fn: (v: string) => string) => {
    const field = form.register(name);
    return {
      ...field,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
        e.target.value = fn(e.target.value);
        return field.onChange(e);
      },
    };
  };
  const errors = form.formState.errors;

  return (
    <div className="flex flex-col gap-5">
      {status === "cancelled" && (
        <Notice tone="neutral" icon={XCircle} title="Pagamento cancelado">
          {payment.cancelReason} Seus dados foram mantidos: é só tentar novamente.
        </Notice>
      )}
      {status === "error" && (
        <Notice tone="error" icon={AlertCircle} title="Não foi possível concluir o pagamento">
          {payment.error}
        </Notice>
      )}

      <fieldset disabled={busy} className="flex flex-col gap-3">
        <legend className="mb-3 text-sm font-medium">Forma de pagamento</legend>
        <div role="radiogroup" aria-label="Forma de pagamento" className="grid grid-cols-2 gap-3">
          {(
            [
              { id: "pix", label: "Pix", hint: "Aprovação imediata", icon: QrCode },
              { id: "card", label: "Cartão de crédito", hint: `Até ${MAX_INSTALLMENTS}x sem juros`, icon: CreditCard },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={method === m.id}
              onClick={() => {
                setMethod(m.id);
                if (status === "cancelled" || status === "error") retryPayment();
              }}
              className={cn(
                "flex items-start gap-3 rounded-lg border p-4 text-left transition-colors",
                method === m.id ? "border-foreground" : "border-border hover:border-muted-foreground",
              )}
            >
              <m.icon className="mt-0.5 size-5" strokeWidth={1.5} aria-hidden />
              <span>
                <span className="block text-sm font-medium">{m.label}</span>
                <span className="block text-xs text-muted-foreground">{m.hint}</span>
              </span>
            </button>
          ))}
        </div>
      </fieldset>

      {method === "card" && (
        <fieldset disabled={busy} className="flex flex-col gap-4">
          <legend className="sr-only">Dados do cartão</legend>
          <Field
            id="card-number"
            label="Número do cartão"
            inputMode="numeric"
            autoComplete="cc-number"
            placeholder="0000 0000 0000 0000"
            error={errors.number?.message}
            {...masked("number", maskCard)}
          />
          <Field
            id="card-holder"
            label="Nome do titular (como impresso)"
            autoComplete="cc-name"
            error={errors.holder?.message}
            {...form.register("holder")}
          />
          <div className="grid grid-cols-2 gap-4">
            <Field
              id="card-expiry"
              label="Validade"
              inputMode="numeric"
              autoComplete="cc-exp"
              placeholder="MM/AA"
              error={errors.expiry?.message}
              {...masked("expiry", maskExpiry)}
            />
            <Field
              id="card-cvv"
              label="CVV"
              inputMode="numeric"
              autoComplete="cc-csc"
              placeholder="123"
              error={errors.cvv?.message}
              {...masked("cvv", maskCVV)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="card-installments" className="text-xs font-normal text-muted-foreground">
              Parcelas
            </Label>
            <select
              id="card-installments"
              {...form.register("installments")}
              className="h-11 rounded-md border border-input bg-transparent px-3 text-sm tabular-nums outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {Array.from({ length: MAX_INSTALLMENTS }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n}x de {formatBRL(Math.round(total / n))} sem juros
                </option>
              ))}
            </select>
          </div>
          <p className="rounded-md bg-stone px-3 py-2 text-xs leading-relaxed text-muted-foreground">
            Cartões de teste: <span className="tabular-nums">{SANDBOX_CARDS.approved}</span> aprovado ·{" "}
            <span className="tabular-nums">{SANDBOX_CARDS.declined}</span> recusado ·{" "}
            <span className="tabular-nums">{SANDBOX_CARDS.network}</span> falha de comunicação. Use qualquer validade
            futura e CVV.
          </p>
        </fieldset>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row">
        <Button type="button" size="pill" variant="outline" onClick={onBack} disabled={busy} className="sm:w-40">
          Voltar
        </Button>
        <Button type="button" size="pill" onClick={pay} disabled={busy} className="sm:flex-1" aria-live="polite">
          {busy ? (
            <>
              <Loader2 className="animate-spin" aria-hidden /> Conectando ao ambiente seguro...
            </>
          ) : status === "cancelled" || status === "error" ? (
            `Tentar novamente · ${formatBRL(total)}`
          ) : (
            `Pagar ${formatBRL(total)}`
          )}
        </Button>
      </div>
      <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
        <ShieldCheck className="size-3.5" aria-hidden /> Nenhum dado de cartão é enviado a servidores nesta demonstração.
      </p>
    </div>
  );
}

function Notice({
  tone,
  icon: Icon,
  title,
  children,
}: {
  tone: "neutral" | "error";
  icon: typeof AlertCircle;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex gap-3 rounded-lg border p-4 text-sm",
        tone === "error" ? "border-destructive/30 bg-destructive/5" : "border-border bg-stone",
      )}
    >
      <Icon className={cn("mt-0.5 size-5 shrink-0", tone === "error" && "text-destructive")} aria-hidden />
      <div>
        <p className="font-medium">{title}</p>
        <p className="mt-0.5 text-muted-foreground">{children}</p>
      </div>
    </div>
  );
}

function useCountdown(expiresAt: number) {
  const [left, setLeft] = useState(() => Math.max(0, expiresAt - Date.now()));
  useEffect(() => {
    const id = setInterval(() => setLeft(Math.max(0, expiresAt - Date.now())), 1000);
    return () => clearInterval(id);
  }, [expiresAt]);
  return left;
}

function PixInitiated({ copyPaste, expiresAt, total }: { copyPaste: string; expiresAt: number; total: number }) {
  const confirmPayment = useCart((s) => s.confirmPayment);
  const cancelPayment = useCart((s) => s.cancelPayment);
  const failPayment = useCart((s) => s.failPayment);
  const left = useCountdown(expiresAt);
  const [copied, setCopied] = useState(false);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (left === 0) failPayment(new GatewayError("expired"));
  }, [left, failPayment]);

  const mm = String(Math.floor(left / 60000)).padStart(2, "0");
  const ss = String(Math.floor((left % 60000) / 1000)).padStart(2, "0");

  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <div>
        <p className="text-sm text-muted-foreground">Pague com Pix para concluir</p>
        <p className="text-2xl font-semibold tabular-nums">{formatBRL(total)}</p>
      </div>
      <div className="rounded-xl border border-border bg-white p-4">
        <FakeQr seed={copyPaste} />
      </div>
      <p className="text-sm">
        Expira em{" "}
        <span className="font-medium tabular-nums" role="timer" aria-label={`Expira em ${mm} minutos e ${ss} segundos`}>
          {mm}:{ss}
        </span>
      </p>
      <div className="flex w-full flex-col gap-1.5 text-left">
        <Label htmlFor="pix-code" className="text-xs font-normal text-muted-foreground">
          Pix copia e cola
        </Label>
        <div className="flex gap-2">
          <input
            id="pix-code"
            readOnly
            value={copyPaste}
            className="h-11 min-w-0 flex-1 truncate rounded-md border border-input bg-stone px-3 font-mono text-xs"
          />
          <Button
            type="button"
            variant="outline"
            className="h-11 px-4"
            onClick={async () => {
              await navigator.clipboard?.writeText(copyPaste);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
          >
            {copied ? <Check /> : <Copy />} {copied ? "Copiado" : "Copiar"}
          </Button>
        </div>
      </div>
      <div className="flex w-full flex-col gap-3">
        <Button
          size="pill"
          disabled={confirming}
          onClick={() => {
            setConfirming(true);
            confirmPayment();
          }}
        >
          {confirming ? <Loader2 className="animate-spin" aria-hidden /> : null}
          Simular pagamento confirmado (sandbox)
        </Button>
        <Button
          size="pill"
          variant="outline"
          disabled={confirming}
          onClick={() => cancelPayment("O pagamento via Pix foi cancelado.")}
        >
          Cancelar pagamento
        </Button>
      </div>
    </div>
  );
}

function CardInitiated({ last4, installments, total }: { last4: string; installments: number; total: number }) {
  const confirmPayment = useCart((s) => s.confirmPayment);
  const cancelPayment = useCart((s) => s.cancelPayment);
  const [confirming, setConfirming] = useState(false);

  return (
    <div role="dialog" aria-labelledby="auth-title" className="flex flex-col gap-5 rounded-xl border border-border p-6">
      <div className="flex items-center gap-3">
        <ShieldCheck className="size-6" strokeWidth={1.5} aria-hidden />
        <div>
          <h3 id="auth-title" className="font-medium">Autenticação do banco emissor</h3>
          <p className="text-xs text-muted-foreground">Ambiente seguro da gateway · sandbox</p>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-y-2 rounded-lg bg-stone p-4 text-sm tabular-nums">
        <dt className="text-muted-foreground">Cartão</dt>
        <dd className="text-right">•••• {last4}</dd>
        <dt className="text-muted-foreground">Valor</dt>
        <dd className="text-right">{formatBRL(total)}</dd>
        <dt className="text-muted-foreground">Parcelas</dt>
        <dd className="text-right">
          {installments}x de {formatBRL(Math.round(total / installments))}
        </dd>
      </dl>
      <p className="text-sm text-muted-foreground">
        Confirme a compra como faria no app do seu banco. Nesta demonstração nenhum valor é cobrado.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row-reverse">
        <Button
          size="pill"
          className="sm:flex-1"
          disabled={confirming}
          onClick={() => {
            setConfirming(true);
            confirmPayment();
          }}
        >
          {confirming ? <Loader2 className="animate-spin" aria-hidden /> : null}
          Autorizar pagamento
        </Button>
        <Button
          size="pill"
          variant="outline"
          className="sm:flex-1"
          disabled={confirming}
          onClick={() => cancelPayment("A autenticação no banco emissor foi cancelada.")}
        >
          Cancelar
        </Button>
      </div>
    </div>
  );
}

// Decorative, deterministic QR-like pattern (the sandbox payload is not a real BR Code).
function FakeQr({ seed }: { seed: string }) {
  const n = 25;
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const finder = (x: number, y: number) =>
    [
      [0, 0],
      [n - 7, 0],
      [0, n - 7],
    ].some(([fx, fy]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7);
  const cells: React.ReactNode[] = [];
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      if (finder(x, y)) continue;
      h = Math.imul(h ^ (x * 31 + y), 2654435761);
      if ((h >>> 16) & 1) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />);
    }
  return (
    <svg viewBox={`-1 -1 ${n + 2} ${n + 2}`} className="size-44" role="img" aria-label="QR Code Pix ilustrativo (sandbox)">
      <g fill="#141414">
        {cells}
        {[
          [0, 0],
          [n - 7, 0],
          [0, n - 7],
        ].map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <rect x={x} y={y} width="7" height="7" />
            <rect x={x + 1} y={y + 1} width="5" height="5" fill="#fff" />
            <rect x={x + 2} y={y + 2} width="3" height="3" />
          </g>
        ))}
      </g>
    </svg>
  );
}
