import { createSandboxGateway, SANDBOX_CARDS } from "@/lib/payment/gateway";
import { computeTotals, useCart } from "@/store/cart";

const initial = useCart.getState();
const customer = { name: "Ana Souza", email: "ana@exemplo.com", cpf: "529.982.247-25", phone: "(11) 91234-5678" };

beforeEach(() => {
  useCart.setState({ ...initial, gateway: createSandboxGateway(0) }, true);
  useCart.getState().setSize("M");
  useCart.getState().addVest();
  useCart.getState().setCustomer(customer);
});

describe("carrinho", () => {
  it("não adiciona o colete sem tamanho", () => {
    useCart.setState({ items: [], size: null });
    expect(useCart.getState().addVest()).toBe(false);
    expect(useCart.getState().items).toHaveLength(0);
  });

  it("agrupa a mesma variante e separa cores diferentes", () => {
    const s = useCart.getState();
    s.addVest();
    s.setColor("black");
    s.addVest();
    const items = useCart.getState().items;
    expect(items).toHaveLength(2);
    expect(items[0].qty).toBe(2);
    expect(items[1].variant).toBe("Preto · M");
  });

  it("cupom, frete grátis e total", () => {
    expect(useCart.getState().applyCoupon("bRuMa10 ")).toBe(true);
    expect(useCart.getState().applyCoupon("NAOEXISTE")).toBe(false);
    const t = computeTotals(useCart.getState().items, useCart.getState().coupon);
    expect(t).toEqual({ subtotal: 48990, discount: 4899, shipping: 0, total: 44091 });
    expect(computeTotals([{ key: "x", name: "x", price: 9990, qty: 1, hex: "" }], null).shipping).toBe(2490);
  });

  it("quantidade 0 remove o item", () => {
    const key = useCart.getState().items[0].key;
    useCart.getState().setQty(key, 0);
    expect(useCart.getState().items).toHaveLength(0);
  });
});

describe("máquina de estados do pagamento", () => {
  const status = () => useCart.getState().payment.status;

  it("idle → loading → initiated (Pix) → success", async () => {
    expect(status()).toBe("idle");
    const p = useCart.getState().startPayment({ method: "pix" });
    expect(status()).toBe("loading");
    await p;
    expect(status()).toBe("initiated");
    expect(useCart.getState().payment.initiated).toMatchObject({ method: "pix" });

    await useCart.getState().confirmPayment();
    const { payment } = useCart.getState();
    expect(payment.status).toBe("success");
    expect(payment.order?.transactionId).toMatch(/^sbx_/);
    expect(payment.order?.total).toBe(48990);
  });

  it("cartão recusado → error com mensagem amigável", async () => {
    await useCart.getState().startPayment({ method: "card", card: { number: SANDBOX_CARDS.declined, installments: 1 } });
    expect(status()).toBe("error");
    expect(useCart.getState().payment.error).toMatch(/recusou/);
  });

  it("falha de comunicação → error", async () => {
    await useCart.getState().startPayment({ method: "card", card: { number: SANDBOX_CARDS.network, installments: 1 } });
    expect(useCart.getState().payment.error).toMatch(/conexão/);
  });

  it("fechar o checkout durante o pagamento → cancelled, e a resposta atrasada é ignorada", async () => {
    useCart.getState().openCheckout();
    const p = useCart.getState().startPayment({ method: "pix" });
    useCart.getState().closeCheckout();
    expect(status()).toBe("cancelled");
    await p;
    expect(status()).toBe("cancelled");
  });

  it("retry volta para idle mantendo carrinho e comprador", async () => {
    await useCart.getState().startPayment({ method: "pix" });
    useCart.getState().cancelPayment("cancelado");
    useCart.getState().retryPayment();
    expect(status()).toBe("idle");
    expect(useCart.getState().customer).toEqual(customer);
    expect(useCart.getState().items).toHaveLength(1);
  });

  it("voltar à loja após sucesso limpa a sacola", async () => {
    await useCart.getState().startPayment({ method: "pix" });
    await useCart.getState().confirmPayment();
    useCart.getState().finishOrder();
    expect(useCart.getState().items).toHaveLength(0);
    expect(status()).toBe("idle");
  });
});
