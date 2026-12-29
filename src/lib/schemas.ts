import { z } from "zod";
import { isValidCPF, isValidExpiry, isValidLuhn, onlyDigits } from "./format";

export const customerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Informe seu nome completo")
    .refine((v) => v.split(/\s+/).length >= 2, "Informe nome e sobrenome"),
  email: z.string().trim().min(1, "Informe seu e-mail").pipe(z.email("E-mail inválido")),
  cpf: z.string().refine(isValidCPF, "CPF inválido"),
  phone: z
    .string()
    .refine((v) => [10, 11].includes(onlyDigits(v).length), "Telefone inválido (DDD + número)"),
});

export type Customer = z.infer<typeof customerSchema>;

export const cardSchema = z.object({
  number: z.string().refine(isValidLuhn, "Número de cartão inválido"),
  holder: z.string().trim().min(3, "Informe o nome impresso no cartão"),
  expiry: z.string().refine((v) => isValidExpiry(v), "Validade inválida ou vencida"),
  cvv: z.string().regex(/^\d{3,4}$/, "CVV inválido"),
  installments: z.string().regex(/^[1-6]$/, "Selecione as parcelas"),
});

export type CardData = z.infer<typeof cardSchema>;
