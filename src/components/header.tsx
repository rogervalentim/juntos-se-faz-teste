"use client";

import { Heart, Menu, Search, ShoppingBag, User } from "lucide-react";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useCart } from "@/store/cart";

const NAV = ["Especiais", "Unissex", "Acessórios", "Estilo de vida", "Editorial"];

export function Header() {
  const count = useCart((s) => s.items.reduce((n, i) => n + i.qty, 0));
  const openCheckout = useCart((s) => s.openCheckout);

  return (
    <header className="fixed inset-x-0 top-0 z-40 h-16 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-6 px-4 md:px-8">
        <div className="flex items-center gap-1">
        <Sheet>
          <SheetTrigger aria-label="Abrir menu" className="-ml-2 grid size-9 place-items-center rounded-full hover:bg-muted lg:hidden">
            <Menu className="size-5" strokeWidth={1.5} />
          </SheetTrigger>
          <SheetContent side="left" className="gap-0 p-6 pt-14">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <label className="mb-6 flex h-11 items-center gap-2 rounded-full border border-border px-4 text-sm text-muted-foreground md:hidden">
              <Search className="size-4" aria-hidden />
              <input
                type="search"
                placeholder="Buscar"
                aria-label="Buscar produtos"
                className="w-full bg-transparent text-foreground outline-none placeholder:text-muted-foreground"
              />
            </label>
            <nav aria-label="Categorias" className="flex flex-col">
              {NAV.map((item) => (
                <SheetClose
                  key={item}
                  render={<a href="#" />}
                  nativeButton={false}
                  className="border-b border-border py-4 text-lg font-medium"
                >
                  {item}
                </SheetClose>
              ))}
            </nav>
          </SheetContent>
        </Sheet>
        <a href="#" className="flex items-center gap-2 text-sm font-semibold tracking-[0.2em]">
          <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
            <rect x="3" y="3" width="8" height="8" fill="currentColor" />
            <circle cx="17" cy="17" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
          BRUMA
        </a>
        </div>

        <nav aria-label="Categorias" className="hidden items-center gap-7 text-sm text-muted-foreground lg:flex">
          {NAV.map((item) => (
            <a key={item} href="#" className="transition-colors hover:text-foreground">
              {item}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <label className="mr-2 hidden h-9 items-center gap-2 rounded-full border border-border px-3 text-sm text-muted-foreground md:flex">
            <Search className="size-4" aria-hidden />
            <input
              type="search"
              placeholder="Buscar"
              aria-label="Buscar produtos"
              className="w-28 bg-transparent text-foreground outline-none placeholder:text-muted-foreground"
            />
          </label>
          <button type="button" aria-label="Minha conta" className="hidden size-9 sm:grid place-items-center rounded-full hover:bg-muted">
            <User className="size-[18px]" strokeWidth={1.5} />
          </button>
          <button type="button" aria-label="Favoritos" className="grid size-9 place-items-center rounded-full hover:bg-muted">
            <Heart className="size-[18px]" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={openCheckout}
            aria-label={`Abrir sacola, ${count} ${count === 1 ? "item" : "itens"}`}
            className="relative grid size-9 place-items-center rounded-full hover:bg-muted"
          >
            <ShoppingBag className="size-[18px]" strokeWidth={1.5} />
            {count > 0 && (
              <span className="absolute -top-0.5 -right-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-medium text-primary-foreground tabular-nums">
                {count}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
