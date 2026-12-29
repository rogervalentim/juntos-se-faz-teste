/**
 * Payment gateway adapter (SPEC §1 + §4).
 *
 * MODO DEMONSTRAÇÃO / SANDBOX CLIENT-SIDE.
 * Pagsmile's order creation (POST /trade/create) is authenticated with
 * Basic base64(app_id:security_key), a secret that cannot live in the browser,
 * and the challenge forbids any back-end. So this adapter simulates the gateway
 * entirely client-side behind the same interface a real adapter would implement.
 * No card data leaves the browser: the mock only reads the last 4 digits to pick
 * a sandbox scenario.
 */

export type PaymentMethod = "pix" | "card";

export type PaymentRequest = {
  method: PaymentMethod;
  amount: number; // cents
  customer: { name: string; email: string; cpf: string; phone: string };
  card?: { number: string; installments: number };
};

export type PaymentInitiated =
  | { method: "pix"; transactionId: string; copyPaste: string; expiresAt: number }
  | { method: "card"; transactionId: string; last4: string; installments: number };

export type GatewayErrorCode = "card_declined" | "network" | "expired" | "unknown";

export class GatewayError extends Error {
  constructor(public code: GatewayErrorCode) {
    super(code);
    this.name = "GatewayError";
  }
}

export interface PaymentGateway {
  readonly label: string;
  readonly isSandboxMock: boolean;
  createPayment(req: PaymentRequest): Promise<PaymentInitiated>;
  confirmPayment(transactionId: string): Promise<{ transactionId: string }>;
}

/** Sandbox test cards: final 0002 = recusado, final 0119 = falha de comunicação. */
export const SANDBOX_CARDS = {
  approved: "4111 1111 1111 1111",
  declined: "4000 0000 0000 0002",
  network: "4000 0000 0000 0119",
};

export const PIX_TTL_MS = 10 * 60 * 1000;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const newId = () => `sbx_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;

export function createSandboxGateway(latencyMs = 1200): PaymentGateway {
  return {
    label: "Juntos Se Faz · Sandbox",
    isSandboxMock: true,
    async createPayment(req) {
      await wait(latencyMs);
      const transactionId = newId();
      if (req.method === "pix") {
        const amount = (req.amount / 100).toFixed(2);
        return {
          method: "pix",
          transactionId,
          copyPaste: `00020126580014BR.GOV.BCB.PIX0136sandbox-juntos-se-faz5204000053039865406${amount}5802BR5905BRUMA6009SAO PAULO62${transactionId}6304SBX0`,
          expiresAt: Date.now() + PIX_TTL_MS,
        };
      }
      const last4 = (req.card?.number ?? "").replace(/\D/g, "").slice(-4);
      if (last4 === "0002") throw new GatewayError("card_declined");
      if (last4 === "0119") throw new GatewayError("network");
      return { method: "card", transactionId, last4, installments: req.card?.installments ?? 1 };
    },
    async confirmPayment(transactionId) {
      await wait(latencyMs / 2);
      return { transactionId };
    },
  };
}

export function friendlyError(err: unknown): string {
  const code = err instanceof GatewayError ? err.code : "unknown";
  switch (code) {
    case "card_declined":
      return "O banco emissor recusou o pagamento. Confira os dados do cartão ou use outro método.";
    case "network":
      return "Não conseguimos falar com a gateway de pagamento. Verifique sua conexão e tente novamente.";
    case "expired":
      return "O código Pix expirou antes da confirmação. Gere um novo código para continuar.";
    default:
      return "Algo deu errado ao processar o pagamento. Nenhuma cobrança foi feita; tente novamente.";
  }
}

export const gateway = createSandboxGateway();
