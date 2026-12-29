"use client";

import { CheckCircle2, FlaskConical, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { formatBRL } from "@/lib/format";
import { useCart, type CheckoutStep } from "@/store/cart";
import { CouponField, OrderItems, Totals } from "./order-summary";
import { CustomerForm } from "./customer-form";
import { PaymentStep } from "./payment-step";

const STEPS: { id: CheckoutStep; label: string }[] = [
  { id: "summary", label: "Resumo" },
  { id: "customer", label: "Seus dados" },
  { id: "payment", label: "Pagamento" },
];

export function CheckoutSheet() {
  const open = useCart((s) => s.checkoutOpen);
  const closeCheckout = useCart((s) => s.closeCheckout);
  const status = useCart((s) => s.payment.status);
  const gatewayLabel = useCart((s) => s.gateway.label);
  const isMock = useCart((s) => s.gateway.isSandboxMock);

  return (
    <Sheet open={open} onOpenChange={(next) => !next && closeCheckout()}>
      <SheetContent
        side="right"
        className="gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-xl"
      >
        <SheetHeader className="gap-2 border-b border-border px-6 py-5">
          <SheetTitle className="text-lg font-semibold">Finalizar compra</SheetTitle>
          <SheetDescription className="sr-only">Revise o pedido, informe seus dados e pague.</SheetDescription>
          {isMock && (
            <p className="flex w-fit items-center gap-1.5 rounded-full bg-sage/15 px-2.5 py-1 text-[11px] font-medium text-[#4d6447]">
              <FlaskConical className="size-3.5" aria-hidden />
              Modo Demonstração / Sandbox Client-Side · {gatewayLabel}
            </p>
          )}
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {status === "success" ? <SuccessView /> : <Steps />}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function Steps() {
  const step = useCart((s) => s.step);
  const setStep = useCart((s) => s.setStep);
  const items = useCart((s) => s.items);
  const customer = useCart((s) => s.customer);
  const setCustomer = useCart((s) => s.setCustomer);
  const closeCheckout = useCart((s) => s.closeCheckout);
  const paymentStatus = useCart((s) => s.payment.status);
  const locked = paymentStatus === "loading" || paymentStatus === "initiated";

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <ShoppingBag className="size-10 text-muted-foreground" strokeWidth={1.25} aria-hidden />
        <p className="text-sm text-muted-foreground">Sua sacola está vazia.</p>
        <Button size="pill" variant="outline" onClick={closeCheckout}>
          Continuar comprando
        </Button>
      </div>
    );
  }

  const current = STEPS.findIndex((s) => s.id === step);

  return (
    <div className="flex flex-col gap-6">
      <ol className="grid grid-cols-3 gap-2 text-xs" aria-label="Etapas da compra">
        {STEPS.map((s, i) => {
          // Only steps already reached are clickable, and never mid-payment.
          const reachable = i < current && !locked;
          return (
            <li key={s.id}>
              <button
                type="button"
                disabled={!reachable}
                onClick={() => setStep(s.id)}
                aria-current={i === current ? "step" : undefined}
                className="flex w-full flex-col gap-2 text-left disabled:cursor-default"
              >
                <span className={cn("h-0.5 rounded-full", i <= current ? "bg-foreground" : "bg-border")} />
                <span className={cn(i === current ? "font-medium text-foreground" : "text-muted-foreground")}>
                  {i + 1}. {s.label}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      {step === "summary" && (
        <>
          <OrderItems />
          <div className="flex flex-col gap-5 rounded-xl bg-stone p-5">
            <CouponField />
            <Totals />
          </div>
          <Button size="pill" onClick={() => setStep("customer")}>
            Continuar
          </Button>
        </>
      )}

      {step === "customer" && (
        <>
          <h2 className="text-base font-medium">Dados do comprador</h2>
          <CustomerForm defaultValues={customer} onSubmit={setCustomer} onBack={() => setStep("summary")} />
        </>
      )}

      {step === "payment" && (
        <>
          <div className="rounded-xl bg-stone p-5">
            <Totals />
          </div>
          <PaymentStep onBack={() => setStep("customer")} />
        </>
      )}
    </div>
  );
}

function SuccessView() {
  const order = useCart((s) => s.payment.order);
  const customer = useCart((s) => s.customer);
  const finishOrder = useCart((s) => s.finishOrder);
  if (!order) return null;

  return (
    <div className="flex flex-col items-center gap-6 text-center" role="status">
      <CheckCircle2 className="size-12 text-sage" strokeWidth={1.25} aria-hidden />
      <div>
        <h2 className="text-2xl font-semibold">Pagamento confirmado</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Obrigado{customer ? `, ${customer.name.split(" ")[0]}` : ""}! Confira o resumo do seu pedido abaixo.
        </p>
      </div>
      <div className="w-full rounded-xl bg-stone p-5 text-left">
        <p className="text-xs text-muted-foreground">ID da transação (sandbox)</p>
        <p className="font-mono text-sm break-all" data-testid="transaction-id">
          {order.transactionId}
        </p>
        <ul className="mt-4 flex flex-col gap-2 border-t border-border pt-4 text-sm">
          {order.items.map((i) => (
            <li key={i.key} className="flex justify-between gap-3 tabular-nums">
              <span>
                {i.qty}× {i.name}
                {i.variant && <span className="text-muted-foreground"> · {i.variant}</span>}
              </span>
              <span>{formatBRL(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 flex justify-between border-t border-border pt-4 font-semibold tabular-nums">
          <span>Total pago</span>
          <span>{formatBRL(order.total)}</span>
        </p>
      </div>
      <Button size="pill" className="w-full" onClick={finishOrder}>
        Voltar à loja
      </Button>
    </div>
  );
}
