import {
  formatBRL,
  isValidCPF,
  isValidExpiry,
  isValidLuhn,
  maskCard,
  maskCPF,
  maskExpiry,
  maskPhone,
} from "@/lib/format";
import { cardSchema, customerSchema } from "@/lib/schemas";

describe("CPF", () => {
  it("aceita CPF com dígitos verificadores corretos, com ou sem máscara", () => {
    expect(isValidCPF("529.982.247-25")).toBe(true);
    expect(isValidCPF("52998224725")).toBe(true);
  });

  it("rejeita dígito verificador errado, sequências repetidas e tamanho errado", () => {
    expect(isValidCPF("529.982.247-24")).toBe(false);
    expect(isValidCPF("111.111.111-11")).toBe(false);
    expect(isValidCPF("123")).toBe(false);
  });
});

describe("máscaras", () => {
  it("formatam enquanto o usuário digita e ignoram caracteres extras", () => {
    expect(maskCPF("52998224725999")).toBe("529.982.247-25");
    expect(maskPhone("11912345678")).toBe("(11) 91234-5678");
    expect(maskPhone("1132345678")).toBe("(11) 3234-5678");
    expect(maskCard("4111111111111111")).toBe("4111 1111 1111 1111");
    expect(maskExpiry("1229")).toBe("12/29");
    expect(maskCPF("529.9")).toBe("529.9");
  });
});

describe("cartão", () => {
  it("valida Luhn", () => {
    expect(isValidLuhn("4111 1111 1111 1111")).toBe(true);
    expect(isValidLuhn("4111 1111 1111 1112")).toBe(false);
  });

  it("valida validade MM/AA sem aceitar cartão vencido", () => {
    const now = new Date(2026, 11, 28); // dez/2026
    expect(isValidExpiry("12/26", now)).toBe(true);
    expect(isValidExpiry("11/26", now)).toBe(false);
    expect(isValidExpiry("13/30", now)).toBe(false);
  });

  it("cardSchema aponta cada campo inválido", () => {
    const r = cardSchema.safeParse({ number: "1234", holder: "", expiry: "00/00", cvv: "1", installments: "9" });
    expect(r.success).toBe(false);
    const fields = r.error!.issues.map((i) => i.path[0]);
    expect(fields).toEqual(expect.arrayContaining(["number", "holder", "expiry", "cvv", "installments"]));
  });
});

describe("customerSchema", () => {
  const valid = { name: "Ana Souza", email: "ana@exemplo.com", cpf: "529.982.247-25", phone: "(11) 91234-5678" };

  it("aceita dados válidos", () => {
    expect(customerSchema.safeParse(valid).success).toBe(true);
  });

  it.each([
    ["name", "Ana", "Informe nome e sobrenome"],
    ["email", "ana@", "E-mail inválido"],
    ["cpf", "111.111.111-11", "CPF inválido"],
    ["phone", "(11) 1234", "Telefone inválido (DDD + número)"],
  ])("rejeita %s inválido com mensagem amigável", (field, value, message) => {
    const r = customerSchema.safeParse({ ...valid, [field]: value });
    expect(r.success).toBe(false);
    expect(r.error!.issues[0].message).toBe(message);
  });
});

it("formata BRL", () => {
  expect(formatBRL(48990).replace(/\s/g, " ")).toBe("R$ 489,90");
});
