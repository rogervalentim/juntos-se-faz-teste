// Prices are integer cents (BRL) to avoid float rounding in totals.

export type ColorOption = { id: string; name: string; hex: string; image: string };

export const COLORS: ColorOption[] = [
  { id: "sage", name: "Verde Sálvia", hex: "#7E9A76", image: "/coletes/sage-green.webp" },
  { id: "charcoal", name: "Grafite", hex: "#3B3B3B", image: "/coletes/charcoal.jpeg" },
  { id: "sand", name: "Areia", hex: "#CDBA9A", image: "/coletes/sand.jpeg" },
  { id: "slate", name: "Azul Ardósia", hex: "#5B6E8C", image: "/coletes/slate-blue.jpeg" },
  { id: "lightgray", name: "Cinza Claro", hex: "#C9C9C6", image: "/coletes/light-grey.jpeg" },
  { id: "black", name: "Preto", hex: "#1A1A1A", image: "/coletes/black.jpeg" },
];

export type SizeOption = { id: string; available: boolean };

export const SIZES: SizeOption[] = [
  { id: "PP", available: true },
  { id: "P", available: true },
  { id: "M", available: true },
  { id: "G", available: true },
  { id: "GG", available: true },
  { id: "XG", available: true },
  { id: "2XG", available: false },
  { id: "3XG", available: false },
];

export const PRODUCT = {
  id: "eco-tech-vest",
  name: "Colete Eco Tech",
  price: 48990,
  originalPrice: 61238,
  rating: 4.9,
  reviews: 909,
  description:
    "Colete técnico leve, feito com poliéster reciclado e forro de algodão orgânico. Repele garoa, guarda o essencial em bolsos utilitários com zíper e se dobra dentro do próprio bolso para viagem. Corte unissex, levemente amplo, pensado para usar sobre camisetas ou malhas finas nas trocas de estação.",
};

export type CrossSellProduct = {
  id: string;
  name: string;
  price: number;
  hex: string;
  image?: string;
};

export const CROSS_SELL: CrossSellProduct[] = [
  { id: "cargo-pants", name: "Calça Cargo Utilitária Verdant", price: 32990, hex: "#6F7F5C", image: "/pair-it-with/verdant-utility-cargo-pants.jpeg" },
  { id: "canvas-tote", name: "Bolsa Tote de Lona Chamomile", price: 15990, hex: "#E3D3A8", image: "/pair-it-with/chamomile-canvas-carry-tote.jpeg" },
  { id: "long-sleeve", name: "Camiseta Manga Longa PureLayer", price: 18990, hex: "#D9D6CF", image: "/pair-it-with/purelayer-essential-long-sleeve.jpeg" },
];

export const ALSO_LIKE: CrossSellProduct[] = [
  { id: "trail-shell", name: "Jaqueta Shell Trailmark", price: 69990, hex: "#5B6E8C", image: "/you-may-also/trailmark-shell-jacket.jpeg" },
  { id: "field-cap", name: "Boné de Algodão Fieldnote", price: 12990, hex: "#CDBA9A", image: "/you-may-also/fieldnote-cotton-cap.jpeg" },
  { id: "knit-crew", name: "Suéter de Tricô Driftwood", price: 29990, hex: "#A8A39A", image: "/you-may-also/driftwood-knit-crew.jpeg" },
  { id: "rib-beanie", name: "Gorro Canelado Ridge", price: 9990, hex: "#3B3B3B", image: "/you-may-also/ridge-rib-beanie.jpeg" },
  { id: "sling-bag", name: "Bolsa Transversal Commute", price: 21990, hex: "#7E9A76", image: "/you-may-also/commute-sling-bag.jpeg" },
];

export const COUPONS: Record<string, number> = { BRUMA10: 0.1 };

export const FREE_SHIPPING_FROM = 29900;
export const SHIPPING_FEE = 2490;
export const MAX_INSTALLMENTS = 6;
