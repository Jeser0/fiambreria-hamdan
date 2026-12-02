"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuIcon, WhatsAppIcon } from "./Icons";
import OrderCartButton from "./OrderCartButton";
import { whatsappUrl } from "@/data/business";

const navItems = [
  ["Inicio", "/"],
  ["Quiénes somos", "/#historia"],
  ["Tienda", "/tienda"],
  ["Cómo pedir", "/#como-pedir"],
  ["Contacto", "/#contacto"],
] as const;

export default function HamdanHeader() {
  const pathname = usePathname();
  function isActive(href: string) {
    if (href === "/tienda") {
      return ["/tienda", "/mayorista", "/minorista", "/pedido"].some(
        (path) => pathname === path || pathname.startsWith(`${path}/`),
      );
    }
    return pathname === href;
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#7a221f]/10 bg-[#fffaf0]/95 shadow-[0_8px_30px_rgba(72,32,18,0.08)] backdrop-blur-xl">
      <div className="relative mx-auto flex max-w-[1500px] items-center justify-between gap-3 px-4 py-3 sm:gap-6 sm:px-6 lg:px-8 xl:grid xl:grid-cols-[1fr_auto_1fr] xl:gap-8">
        <Link href="/" className="checkout-focus flex w-fit shrink-0 items-center gap-3 rounded-lg" aria-label="Fiambrería Hamdan, inicio">
          <Image
            src="/brand/logo-hamdan.webp"
            alt="Logo Fiambrería Hamdan"
            width={78}
            height={78}
            className="h-14 w-14 rounded-full object-cover shadow-sm sm:h-16 sm:w-16"
            priority
          />
          <div className="hidden sm:block">
            <p className="font-display text-[1.15rem] font-bold leading-none text-[#3f2018]">Fiambrería</p>
            <p className="font-display text-[1.75rem] font-black leading-none tracking-tight text-[#6f1719]">HAMDAN</p>
            <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#866a54]">Fiambres · Quesos · Tiendas</p>
          </div>
        </Link>

        <nav aria-label="Navegación principal" className="hidden items-center justify-center gap-6 text-sm font-bold text-[#4b362d] xl:flex">
          {navItems.map(([label, href]) => {
            const active = isActive(href);
            return (
              <Link
                key={label}
                href={href}
                aria-current={active ? (href === pathname ? "page" : "location") : undefined}
                className={`checkout-focus relative whitespace-nowrap rounded-sm py-3 transition hover:text-[#8f1f23] ${active ? "text-[#8f1f23] after:absolute after:inset-x-0 after:bottom-1 after:h-0.5 after:bg-[#8f1f23]" : ""}`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3 xl:justify-self-end">
          <a
            href={whatsappUrl()}
            target="_blank"
            rel="noreferrer"
            aria-label="Pedir por WhatsApp"
            className="checkout-focus soft-press inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl border border-[#15975d]/40 bg-[#15975d]/12 px-3 py-2.5 text-sm font-black text-[#0b7145] shadow-sm transition hover:-translate-y-0.5 hover:border-[#15975d]/60 hover:bg-[#15975d]/18 hover:shadow-md"
          >
            <WhatsAppIcon size={19} />
            <span className="hidden md:inline">WhatsApp</span>
          </a>

          <OrderCartButton />
          <details
            className="xl:hidden"
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.currentTarget.open = false;
                event.currentTarget.querySelector("summary")?.focus();
              }
            }}
          >
            <summary className="checkout-focus flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-xl border border-[#7a221f]/15 bg-white/60 text-[#6d2a24] transition hover:bg-[#f5e7d4] [&::-webkit-details-marker]:hidden">
              <MenuIcon size={22} />
              <span className="sr-only">Menú principal</span>
            </summary>
            <nav aria-label="Navegación móvil" className="absolute inset-x-4 top-full mt-2 grid gap-1 rounded-2xl border border-[#7a221f]/10 bg-[#fffaf0] p-3 text-base font-semibold text-[#4b362d] shadow-lg sm:left-auto sm:right-6 sm:w-80 lg:right-8">
              {navItems.map(([label, href]) => (
                <Link
                  key={label}
                  href={href}
                  aria-current={isActive(href) ? (href === pathname ? "page" : "location") : undefined}
                  onClick={(event) => {
                    event.currentTarget.closest("details")?.removeAttribute("open");
                  }}
                  className={`checkout-focus rounded-xl px-4 py-3 transition hover:bg-[#f5e7d4] hover:text-[#8f1f23] ${isActive(href) ? "bg-[#f5e7d4] text-[#8f1f23]" : ""}`}
                >
                  {label}
                </Link>
              ))}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
