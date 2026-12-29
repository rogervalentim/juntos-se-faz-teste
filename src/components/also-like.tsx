"use client";

import { useRef } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ALSO_LIKE } from "@/lib/catalog";
import { formatBRL } from "@/lib/format";

export function AlsoLike() {
  const track = useRef<HTMLUListElement>(null);
  const scroll = (dir: 1 | -1) =>
    track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <section aria-labelledby="also-title" className="mx-auto w-full max-w-7xl px-4 py-20 md:px-8">
      <div className="mb-8 flex items-end justify-between">
        <h2 id="also-title" className="text-2xl font-semibold md:text-3xl">Você também pode gostar</h2>
        <div className="flex gap-2">
          <button type="button" onClick={() => scroll(-1)} aria-label="Anterior" className="grid size-10 place-items-center rounded-full border border-border transition-colors hover:border-foreground hover:bg-foreground hover:text-background">
            <ChevronLeft className="size-4" />
          </button>
          <button type="button" onClick={() => scroll(1)} aria-label="Próximo" className="grid size-10 place-items-center rounded-full border border-border transition-colors hover:border-foreground hover:bg-foreground hover:text-background">
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>
      <ul ref={track} className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none]">
        {ALSO_LIKE.map((p) => (
          <li key={p.id} className="group w-60 shrink-0 snap-start md:w-72">
            <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-stone">
              {p.image ? (
                <Image
                  src={p.image}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 288px, 240px"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
                />
              ) : (
                <div className="absolute inset-10 rounded-md" style={{ background: p.hex }} />
              )}
            </div>
            <p className="mt-3 text-sm font-medium">{p.name}</p>
            <p className="text-sm text-muted-foreground tabular-nums">{formatBRL(p.price)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
