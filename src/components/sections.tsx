import { Lock, RotateCcw, Star, Truck } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const GUARANTEES = [
  { icon: Truck, title: "Frete grátis", text: "Frete grátis em pedidos a partir de R$ 299" },
  { icon: RotateCcw, title: "Devolução em 30 dias", text: "Troca ou reembolso em até 30 dias" },
  { icon: Lock, title: "Compra segura", text: "Pagamento processado em ambiente seguro" },
];

export function Guarantees() {
  return (
    <section aria-label="Garantias" className="border-y border-border">
      <div className="mx-auto grid max-w-7xl divide-y divide-border px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 md:px-8">
        {GUARANTEES.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex items-center gap-4 py-4 sm:flex-col sm:gap-2 sm:px-3 sm:py-6 sm:text-center lg:flex-row lg:justify-center lg:gap-4 lg:px-6 lg:text-left">
            <Icon className="size-6 shrink-0" strokeWidth={1.25} aria-hidden />
            <div>
              <p className="text-sm font-medium">{title}</p>
              <p className="text-xs text-muted-foreground">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

const DISTRIBUTION = [
  { stars: 5, pct: 89 },
  { stars: 4, pct: 8 },
  { stars: 3, pct: 2 },
  { stars: 2, pct: 1 },
  { stars: 1, pct: 0 },
];

const REVIEWS = [
  {
    name: "Marina L.",
    text: "Uso quase todo dia de bicicleta. Segura bem o vento da manhã e os bolsos com zíper são ótimos.",
    meta: "Verde Sálvia · M",
  },
  {
    name: "Rafael T.",
    text: "Caimento amplo na medida certa, dá pra usar sobre moletom fino. Veio bem embalado e sem plástico.",
    meta: "Grafite · G",
  },
];

export function Reviews() {
  return (
    <section id="reviews" aria-labelledby="reviews-title" className="mx-auto max-w-7xl px-4 py-14 md:px-8 md:py-20">
      <h2 id="reviews-title" className="mb-8 text-2xl font-semibold md:text-3xl">Avaliações de clientes</h2>
      <div className="grid gap-10 lg:grid-cols-[320px_1fr]">
        <div>
          <p className="text-5xl font-semibold tabular-nums">4,87</p>
          <p className="mt-1 text-sm text-muted-foreground">de 5 · 909 avaliações</p>
          <ul className="mt-6 flex flex-col gap-2">
            {DISTRIBUTION.map(({ stars, pct }) => (
              <li key={stars} className="flex items-center gap-3 text-xs tabular-nums">
                <span className="flex w-6 items-center gap-0.5">
                  {stars}
                  <Star className="size-3 fill-star text-star" aria-hidden />
                </span>
                <div
                  className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"
                  role="meter"
                  aria-label={`${stars} estrelas`}
                  aria-valuenow={pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div className="h-full rounded-full bg-foreground" style={{ width: `${pct}%` }} />
                </div>
                <span className="w-8 text-right text-muted-foreground">{pct}%</span>
              </li>
            ))}
          </ul>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2">
          {REVIEWS.map((r) => (
            <li key={r.name} className="flex flex-col gap-3 rounded-xl border border-border p-6">
              <span className="flex" aria-label="5 de 5 estrelas">
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} className="size-3.5 fill-star text-star" aria-hidden />
                ))}
              </span>
              <p className="text-sm leading-relaxed">{r.text}</p>
              <p className="mt-auto text-xs text-muted-foreground">
                {r.name} · {r.meta}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const FAQ = [
  {
    q: "Como escolho o tamanho?",
    a: "O corte é levemente amplo. Se estiver entre dois tamanhos, escolha o menor para um caimento mais justo. Medidas do M: peito 108 cm, comprimento 68 cm.",
  },
  {
    q: "O colete é impermeável?",
    a: "É resistente à água: repele garoa e respingos. Para chuva forte e prolongada recomendamos uma jaqueta shell por cima.",
  },
  {
    q: "Como lavar?",
    a: "Máquina em água fria, ciclo delicado, sem amaciante. Secar à sombra. Não passar a ferro.",
  },
  {
    q: "Quais formas de pagamento são aceitas?",
    a: "Pix e cartão de crédito em até 6x sem juros. Nesta demonstração o pagamento roda em ambiente sandbox, sem cobrança real.",
  },
];

export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="mx-auto w-full max-w-3xl px-4 py-14 md:px-8 md:py-20">
      <h2 id="faq-title" className="mb-6 text-2xl font-semibold md:text-3xl">Perguntas frequentes</h2>
      <Accordion className="border-t border-border">
        {FAQ.map(({ q, a }) => (
          <AccordionItem key={q} value={q} className="border-b border-border">
            <AccordionTrigger className="py-5 text-base hover:no-underline">{q}</AccordionTrigger>
            <AccordionContent className="text-muted-foreground">{a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
