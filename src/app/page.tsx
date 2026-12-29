import { Header } from "@/components/header";
import { Gallery } from "@/components/product/gallery";
import { BuyBox } from "@/components/product/buy-box";
import { Faq, Guarantees, Reviews } from "@/components/sections";
import { FeatureBento } from "@/components/feature-bento";
import { ECO_TECH_VEST_FEATURES } from "@/lib/features";
import { AlsoLike } from "@/components/also-like";
import { CheckoutSheet } from "@/components/checkout/checkout-sheet";

export default function Home() {
  return (
    <>
      <Header />
      <main className="flex-1 pt-16">
        <section className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-6 md:grid-cols-2 md:gap-8 md:px-8 md:py-8 lg:grid-cols-[minmax(0,55fr)_minmax(0,45fr)] lg:gap-14 lg:py-12">
          <Gallery />
          <BuyBox />
        </section>
        <Guarantees />
        <FeatureBento data={ECO_TECH_VEST_FEATURES} />
        <AlsoLike />
        <Reviews />
        <Faq />
      </main>
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-2 px-4 py-8 text-xs text-muted-foreground md:flex-row md:px-8">
          <p>© 2026 BRUMA. Projeto de demonstração para desafio técnico.</p>
          <p>Pagamentos em ambiente sandbox client-side — nenhuma cobrança real.</p>
        </div>
      </footer>
      <CheckoutSheet />
    </>
  );
}
