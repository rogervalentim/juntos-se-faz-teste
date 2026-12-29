import { create } from "zustand";
import { COLORS, COUPONS, FREE_SHIPPING_FROM, PRODUCT, SHIPPING_FEE } from "@/lib/catalog";
import type { Customer } from "@/lib/schemas";
import {
  friendlyError,
  gateway as defaultGateway,
  type PaymentGateway,
  type PaymentInitiated,
  type PaymentRequest,
} from "@/lib/payment/gateway";

export type CartItem = {
  key: string;
  name: string;
  price: number;
  qty: number;
  hex: string;
  image?: string;
  variant?: string;
};

export type PaymentStatus = "idle" | "loading" | "initiated" | "success" | "cancelled" | "error";
export type CheckoutStep = "summary" | "customer" | "payment";

type PaymentState = {
  status: PaymentStatus;
  initiated?: PaymentInitiated;
  error?: string;
  cancelReason?: string;
  order?: { transactionId: string; items: CartItem[]; total: number };
};

type State = {
  color: string;
  size: string | null;
  items: CartItem[];
  coupon: string | null;
  checkoutOpen: boolean;
  step: CheckoutStep;
  customer: Customer | null;
  payment: PaymentState;
  attempt: number;
  gateway: PaymentGateway;
};

type Actions = {
  setColor: (id: string) => void;
  setSize: (id: string) => void;
  addVest: () => boolean;
  addItem: (item: Omit<CartItem, "qty">) => void;
  setQty: (key: string, qty: number) => void;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;
  openCheckout: () => void;
  closeCheckout: () => void;
  setStep: (step: CheckoutStep) => void;
  setCustomer: (c: Customer) => void;
  startPayment: (req: Omit<PaymentRequest, "amount" | "customer">) => Promise<void>;
  confirmPayment: () => Promise<void>;
  cancelPayment: (reason: string) => void;
  failPayment: (err: unknown) => void;
  retryPayment: () => void;
  finishOrder: () => void;
};

export function computeTotals(items: CartItem[], coupon: string | null) {
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const discount = coupon ? Math.round(subtotal * (COUPONS[coupon] ?? 0)) : 0;
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
  return { subtotal, discount, shipping, total: subtotal - discount + shipping };
}

const initialPayment: PaymentState = { status: "idle" };

export const useCart = create<State & Actions>()((set, get) => ({
  color: COLORS[0].id,
  size: null,
  items: [],
  coupon: null,
  checkoutOpen: false,
  step: "summary",
  customer: null,
  payment: initialPayment,
  attempt: 0,
  gateway: defaultGateway,

  setColor: (color) => set({ color }),
  setSize: (size) => set({ size }),

  addVest: () => {
    const { color, size, addItem } = get();
    if (!size) return false;
    const c = COLORS.find((x) => x.id === color) ?? COLORS[0];
    addItem({
      key: `${PRODUCT.id}-${c.id}-${size}`,
      name: PRODUCT.name,
      price: PRODUCT.price,
      hex: c.hex,
      image: c.image,
      variant: `${c.name} · ${size}`,
    });
    return true;
  },

  addItem: (item) =>
    set((s) => {
      const found = s.items.find((i) => i.key === item.key);
      return {
        items: found
          ? s.items.map((i) => (i.key === item.key ? { ...i, qty: i.qty + 1 } : i))
          : [...s.items, { ...item, qty: 1 }],
      };
    }),

  setQty: (key, qty) =>
    set((s) => ({
      items:
        qty <= 0
          ? s.items.filter((i) => i.key !== key)
          : s.items.map((i) => (i.key === key ? { ...i, qty: Math.min(qty, 10) } : i)),
    })),

  applyCoupon: (code) => {
    const normalized = code.trim().toUpperCase();
    if (!(normalized in COUPONS)) return false;
    set({ coupon: normalized });
    return true;
  },
  removeCoupon: () => set({ coupon: null }),

  openCheckout: () => set({ checkoutOpen: true }),

  closeCheckout: () => {
    const { payment, cancelPayment } = get();
    if (payment.status === "loading" || payment.status === "initiated") {
      cancelPayment("Você fechou a compra antes de concluir o pagamento.");
    }
    if (payment.status === "success") get().finishOrder();
    set({ checkoutOpen: false });
  },

  setStep: (step) => set({ step }),
  setCustomer: (customer) => set({ customer, step: "payment" }),

  startPayment: async (req) => {
    const { customer, items, coupon, gateway } = get();
    if (!customer) return;
    const attempt = get().attempt + 1;
    set({ attempt, payment: { status: "loading" } });
    try {
      const initiated = await gateway.createPayment({
        ...req,
        amount: computeTotals(items, coupon).total,
        customer,
      });
      if (get().attempt !== attempt) return; // cancelled while loading
      set({ payment: { status: "initiated", initiated } });
    } catch (err) {
      if (get().attempt !== attempt) return;
      get().failPayment(err);
    }
  },

  confirmPayment: async () => {
    const { payment, attempt, gateway, items, coupon } = get();
    if (payment.status !== "initiated" || !payment.initiated) return;
    try {
      const { transactionId } = await gateway.confirmPayment(payment.initiated.transactionId);
      if (get().attempt !== attempt) return;
      set({
        payment: {
          status: "success",
          order: { transactionId, items, total: computeTotals(items, coupon).total },
        },
      });
    } catch (err) {
      if (get().attempt !== attempt) return;
      get().failPayment(err);
    }
  },

  cancelPayment: (cancelReason) =>
    set((s) => ({ attempt: s.attempt + 1, payment: { status: "cancelled", cancelReason } })),

  failPayment: (err) => set({ payment: { status: "error", error: friendlyError(err) } }),

  retryPayment: () => set({ payment: initialPayment }),

  finishOrder: () =>
    set({
      items: [],
      coupon: null,
      checkoutOpen: false,
      step: "summary",
      payment: initialPayment,
    }),
}));
