import type { Framing } from "@/components/framed-image";

export type FeatureImage = { src: string; alt: string; framing?: Framing };

export type ProductFeatureBentoData = {
  title: string;
  cards: [FeatureCard, FeatureCard];
  materials: {
    hero: FeatureImage;
    left: [Material, Material];
    right: [Material, Material];
  };
};

type FeatureCard = { eyebrow: string; title: string; description: string; image: FeatureImage };
type Material = { title: string; description: string };

// Card 1 uses its final photo. The rest is placeholder art: crops of the product photos until the final macro shots and the
// transparent cut-out land in /public/images/features/. Swap `src` and drop `framing` then.
export const ECO_TECH_VEST_FEATURES: ProductFeatureBentoData = {
  title: "Feito para durar, pensado nos detalhes",
  cards: [
    {
      eyebrow: "DWR sem PFC",
      title: "Proteção contra o clima",
      description: "Acabamento DWR sem PFC repele garoa e vento, mantendo o tecido respirável no uso diário.",
      image: {
        src: "/colete-garoa.jpeg",
        alt: "Gotas de garoa sobre o tecido do colete verde sálvia, sem encharcar",
      },
    },
    {
      eyebrow: "Bolsos cargo",
      title: "Design funcional",
      description: "Quatro bolsos com aba e botão de pressão, e cordão de ajuste para um caimento sob medida.",
      image: {
        src: "/coletes/sage-green.webp",
        alt: "Quatro bolsos cargo com aba, botão de pressão e cordão de ajuste",
        framing: { x: 0.5, y: 0.55, zoom: 1.25 },
      },
    },
  ],
  materials: {
    hero: { src: "/coletes/sage-green.webp", alt: "Colete Eco Tech Verde Sálvia" },
    left: [
      {
        title: "Poliéster reciclado",
        description: "Casca externa feita com o equivalente a 18 garrafas PET recicladas por peça.",
      },
      {
        title: "Algodão orgânico",
        description: "Forro em algodão orgânico certificado, macio em contato com a pele e livre de pesticidas.",
      },
    ],
    right: [
      {
        title: "TENCEL™ Lyocell",
        description: "Fibras de origem sustentável com toque sedoso e controle natural de umidade.",
      },
      {
        title: "Ripstop reforçado",
        description: "Trama de alta durabilidade produzida com baixo consumo hídrico e excelente respirabilidade.",
      },
    ],
  },
};
