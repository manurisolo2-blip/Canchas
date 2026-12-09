"use client";

import { useEffect, useState } from "react";
import { VENUE_INFO } from "@/data/mockCourts";
import { BrandMark } from "./BrandMark";

interface NavbarProps {
  bookingsCount: number;
  isOpenNow: boolean;
  onOpenMyBookings: () => void;
}

export function Navbar({
  bookingsCount,
  isOpenNow,
  onOpenMyBookings,
}: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      style={{
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        borderBottom: isScrolled
          ? "1px solid rgba(255, 255, 255, 0.11)"
          : "1px solid rgba(255, 255, 255, 0.06)",
      }}
      className={`nav-translucent fixed top-0 inset-x-0 z-[var(--z-sticky-nav)] h-[var(--banner-height)] transition-[background-color,border-color] duration-200 ${
        isScrolled ? "bg-[#070B0E]/88" : "bg-[#070B0E]/60"
      }`}
    >
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-12">
        {/* Marca unificada + isotipo geométrico */}
        <a
          href="#top"
          className="flex items-center gap-2.5 min-h-[44px] py-1.5 whitespace-nowrap"
        >
          <BrandMark className="h-7 w-7 shrink-0" />
          <span className="flex flex-col leading-none">
            <span className="font-display text-xl sm:text-2xl font-extrabold uppercase tracking-wide text-[var(--text-primary)]">
              {VENUE_INFO.name}
            </span>
            <span className="font-mono-code text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
              F7 · Río Tercero
            </span>
          </span>
        </a>

        {/* Estado en vivo de Argentina + enlaces + Mis Reservas */}
        <nav
          aria-label="Navegación principal"
          className="flex items-center gap-4 sm:gap-6"
        >
          <a
            href="#turnos"
            className="hidden md:inline-flex items-center min-h-[44px] text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap leading-none"
          >
            Turnos
          </a>
          <a
            href="#incluido"
            className="hidden lg:inline-flex items-center min-h-[44px] text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap leading-none"
          >
            Todo incluido
          </a>
          <a
            href="#ubicacion"
            className="hidden lg:inline-flex items-center min-h-[44px] text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap leading-none"
          >
            Ubicación
          </a>

          {/* Indicador en vivo calculado con hora real de Argentina */}
          <div className="hidden sm:inline-flex items-center gap-2 text-xs text-[var(--text-secondary)] whitespace-nowrap tabular-nums">
            <span
              className={`h-2 w-2 rounded-full ${
                isOpenNow
                  ? "bg-[var(--accent-sport)] animate-pulse-soft"
                  : "bg-[var(--slot-peak-fg)]"
              }`}
              aria-hidden="true"
            />
            <span>
              {isOpenNow
                ? `Abierto hoy · hasta ${VENUE_INFO.openUntil}`
                : `Abre hoy a las ${VENUE_INFO.openFrom}`}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenMyBookings}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-white/10 bg-[#0E151B]/80 px-3.5 py-2 text-xs sm:text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--accent-sport)] transition-colors cursor-pointer whitespace-nowrap leading-none"
          >
            <span>Mis Reservas</span>
            {bookingsCount > 0 ? (
              <span className="font-mono-code rounded bg-[var(--slot-free-bg)] border border-[var(--slot-free-border)] px-1.5 py-0.5 text-[11px] font-bold text-[var(--slot-free-fg)] tabular-nums">
                {bookingsCount}
              </span>
            ) : null}
          </button>
        </nav>
      </div>
    </header>
  );
}
