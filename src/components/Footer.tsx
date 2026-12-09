"use client";

import { ArrowUpRight } from "lucide-react";
import { VENUE_INFO } from "@/data/mockCourts";

interface FooterProps {
  onOpenMyBookings: () => void;
}

export function Footer({ onOpenMyBookings }: FooterProps) {
  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] overflow-hidden">
      <div className="mx-auto max-w-[1440px] px-5 pt-14 pb-8 lg:px-12 lg:pt-20">
        {/* Statement + datos del predio */}
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between pb-10 border-b border-[var(--border-subtle)]">
          <p className="font-display text-3xl sm:text-5xl font-bold uppercase leading-[1.04] tracking-tight text-[var(--text-primary)] max-w-[20ch]">
            Nos vemos bajo los reflectores.
          </p>

          <div className="flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-8 text-sm">
            <a
              href={VENUE_INFO.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center gap-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
            >
              <span>{VENUE_INFO.address}</span>
              <ArrowUpRight className="h-4 w-4 text-[var(--slot-free-fg)]" aria-hidden="true" />
            </a>

            <span className="font-mono-code text-xs uppercase text-[var(--text-muted)] tabular-nums whitespace-nowrap">
              Todos los días · {VENUE_INFO.openFrom} a {VENUE_INFO.openUntil} hs
            </span>

            <div className="flex items-center gap-6">
              <a
                href="#turnos"
                className="min-h-[44px] inline-flex items-center text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--slot-free-fg)] transition-colors whitespace-nowrap"
              >
                Turnos
              </a>
              <button
                type="button"
                onClick={onOpenMyBookings}
                className="min-h-[44px] inline-flex items-center text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--slot-free-fg)] transition-colors cursor-pointer whitespace-nowrap"
              >
                Mis Reservas
              </button>
            </div>
          </div>
        </div>

        {/* Wordmark arquitectónico de cierre */}
        <div
          aria-hidden="true"
          className="pt-8 font-display text-[clamp(3rem,12.5vw,10.5rem)] font-extrabold uppercase leading-[1.02] tracking-tight text-[#111B24] select-none"
        >
          {VENUE_INFO.name}
        </div>
      </div>
    </footer>
  );
}
