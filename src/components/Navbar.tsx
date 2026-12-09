"use client";

import { useEffect, useState } from "react";
import { VENUE_INFO } from "@/data/mockCourts";

interface NavbarProps {
  bookingsCount: number;
  onOpenMyBookings: () => void;
}

export function Navbar({ bookingsCount, onOpenMyBookings }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-[var(--z-sticky-nav)] h-[var(--banner-height)] transition-[background-color,border-color] duration-200 ${
        isScrolled
          ? "nav-translucent bg-[#070B0E]/92 backdrop-blur-md border-b border-[var(--border-subtle)]/80"
          : "bg-gradient-to-b from-[#070B0E]/90 via-[#070B0E]/55 to-transparent border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-4 px-5 lg:px-12">
        {/* Marca tipográfica pura sin cajita */}
        <a
          href="#top"
          className="flex items-baseline gap-3 min-h-[44px] py-2 whitespace-nowrap"
        >
          <span className="font-display text-2xl font-extrabold uppercase tracking-wide text-[var(--text-primary)] leading-none">
            {VENUE_INFO.shortName}
          </span>
          <span className="hidden sm:inline font-mono-code text-[11px] uppercase tracking-wider text-[var(--text-muted)] leading-none">
            F7 · Río Tercero
          </span>
        </a>

        {/* Navegación minimalista edge-aligned */}
        <nav
          aria-label="Navegación principal"
          className="flex items-center gap-5 sm:gap-7"
        >
          <a
            href="#turnos"
            className="hidden md:inline-flex items-center min-h-[44px] text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap leading-none"
          >
            Turnos
          </a>
          <a
            href="#incluido"
            className="hidden md:inline-flex items-center min-h-[44px] text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap leading-none"
          >
            Qué incluye
          </a>
          <span className="hidden lg:inline-flex items-center font-mono-code text-xs text-[var(--text-muted)] whitespace-nowrap leading-none tabular-nums">
            {VENUE_INFO.openFrom}–{VENUE_INFO.openUntil} HS
          </span>

          <button
            type="button"
            onClick={onOpenMyBookings}
            className="min-h-[44px] inline-flex items-center gap-2 text-xs sm:text-sm font-semibold uppercase tracking-wide text-[var(--text-primary)] hover:text-[var(--slot-free-fg)] transition-colors cursor-pointer whitespace-nowrap leading-none"
          >
            <span>Mis Reservas</span>
            <span className="font-mono-code text-xs font-semibold text-[var(--accent-sport)] tabular-nums">
              [{bookingsCount}]
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}
