import { FramedImage } from "@/components/framed-image";
import type { ProductFeatureBentoData } from "@/lib/features";

export function FeatureBento({ data }: { data: ProductFeatureBentoData }) {
  const { hero, left, right } = data.materials;

  return (
    <section aria-labelledby="features-title" className="mx-auto max-w-7xl px-4 py-14 md:px-8 md:py-20">
      <h2 id="features-title" className="mb-6 text-2xl md:mb-8 font-semibold md:text-3xl">
        {data.title}
      </h2>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
        {data.cards.map((card) => (
          <article
            key={card.title}
            className="group relative flex aspect-square items-end overflow-hidden rounded-2xl bg-[#3b3b3b] sm:aspect-[16/10]"
          >
            <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100">
              <FramedImage
                src={card.image.src}
                alt={card.image.alt}
                framing={card.image.framing}
                sizes={`(min-width: 1024px) ${Math.round(50 * (card.image.framing?.zoom ?? 1))}vw, ${Math.round(100 * (card.image.framing?.zoom ?? 1))}vw`}
              />
            </div>
            <div
              className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,12,10,0)_35%,rgba(10,12,10,0.45)_65%,rgba(10,12,10,0.88)_100%)]"
              aria-hidden
            />
            <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/12" aria-hidden />
            <div className="relative p-5 sm:p-6 md:p-8">
              <span className="inline-block rounded-full border border-white/20 bg-black/30 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
                {card.eyebrow}
              </span>
              <h3 className="mt-3 text-lg font-medium tracking-[-0.01em] text-white md:text-xl">{card.title}</h3>
              <p className="mt-1.5 max-w-md text-sm leading-relaxed text-white/90">{card.description}</p>
            </div>
          </article>
        ))}

        <article
          aria-label="Composição de materiais"
          className="relative grid min-h-[340px] grid-cols-1 items-center gap-8 overflow-hidden rounded-2xl bg-[#5d6858] px-6 py-10 sm:grid-cols-2 md:min-h-[400px] md:px-10 lg:col-span-2 lg:grid-cols-[1fr_minmax(0,340px)_1fr] lg:bg-[radial-gradient(ellipse_at_center,#8f9a86_0%,#6e7a68_35%,#525d4e_75%)] lg:py-14"
        >
          {/* Photo multiplied into the studio backdrop: its white background disappears. */}
          <div className="relative mx-auto aspect-[4/5] w-full max-w-[240px] -rotate-6 mix-blend-multiply [mask-image:radial-gradient(ellipse_60%_55%_at_50%_50%,black_60%,transparent_100%)] sm:col-span-2 lg:order-2 lg:col-span-1 lg:max-w-[340px]">
            <FramedImage
              src={hero.src}
              alt={hero.alt}
              framing={hero.framing}
              sizes="(min-width: 1024px) 340px, 240px"
              className="object-contain"
            />
          </div>
          {[left, right].map((column, i) => (
            <div key={i} className={i === 0 ? "flex flex-col gap-8 lg:order-1 lg:text-right" : "flex flex-col gap-8 lg:order-3"}>
              {column.map((m) => (
                <div key={m.title} className={i === 0 ? "lg:ml-auto lg:max-w-xs" : "lg:max-w-xs"}>
                  <h3 className="text-base font-medium tracking-[-0.01em] text-white md:text-lg">{m.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/82">{m.description}</p>
                </div>
              ))}
            </div>
          ))}
        </article>
      </div>
    </section>
  );
}
