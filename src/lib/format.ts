const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export const formatBRL = (cents: number) => brl.format(cents / 100);

export const onlyDigits = (v: string) => v.replace(/\D/g, "");

// Applies a pattern where "9" is a digit slot, e.g. "999.999.999-99".
function mask(value: string, pattern: string) {
  const digits = onlyDigits(value);
  let out = "";
  let i = 0;
  for (const ch of pattern) {
    if (i >= digits.length) break;
    out += ch === "9" ? digits[i++] : ch;
  }
  return out;
}

export const maskCPF = (v: string) => mask(v, "999.999.999-99");
export const maskCEP = (v: string) => mask(v, "99999-999");
export const maskPhone = (v: string) =>
  onlyDigits(v).length > 10 ? mask(v, "(99) 99999-9999") : mask(v, "(99) 9999-9999");
export const maskCard = (v: string) => mask(v, "9999 9999 9999 9999");
export const maskExpiry = (v: string) => mask(v, "99/99");
export const maskCVV = (v: string) => mask(v, "9999");

export function isValidCPF(value: string) {
  const cpf = onlyDigits(value);
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
  const digit = (len: number) => {
    let sum = 0;
    for (let i = 0; i < len; i++) sum += Number(cpf[i]) * (len + 1 - i);
    const rest = (sum * 10) % 11;
    return rest === 10 ? 0 : rest;
  };
  return digit(9) === Number(cpf[9]) && digit(10) === Number(cpf[10]);
}

export function isValidLuhn(value: string) {
  const digits = onlyDigits(value);
  if (digits.length < 13) return false;
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}

// "MM/AA" not in the past, relative to `now`.
export function isValidExpiry(value: string, now = new Date()) {
  const m = /^(\d{2})\/(\d{2})$/.exec(value);
  if (!m) return false;
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) return false;
  return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1);
}
