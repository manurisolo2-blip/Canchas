"use client";

import { ArrowUpRight, MessageCircle } from "lucide-react";
import { VENUE_INFO } from "@/data/mockCourts";
import { BrandMark } from "./BrandMark";

interface FooterProps {
  onOpenMyBookings: () => void;
}

export function Footer({ onOpenMyBookings }: FooterProps) {
  return (
    <footer className="relative overflow-hidden border-t border-white/[0.06] bg-[var(--bg-canvas)]">
      <div className="mx-auto max-w-[1440px] px-4 pt-12 pb-6 sm:px-6 lg:px-12 lg:pt-16">
        <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between pb-10 border-b border-white/[0.06]">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2.5">
              <BrandMark className="h-7 w-7 shrink-0" />
              <span className="font-display text-2xl font-extrabold uppercase tracking-wide text-[var(--text-primary)]">
                {VENUE_INFO.name}
              </span>
            </div>
            <p className="font-display text-3xl sm:text-4xl font-bold uppercase leading-[1.04] tracking-tight text-[var(--text-primary)]">
              Nos vemos bajo los reflectores
            </p>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-6 text-sm">
            <a
              href={VENUE_INFO.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center gap-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
            >
              <span>{VENUE_INFO.address}</span>
              <ArrowUpRight
                className="h-4 w-4 text-[var(--slot-free-fg)]"
                aria-hidden="true"
              />
            </a>

            <a
              href={VENUE_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center gap-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
              <span>Instagram</span>
            </a>

            <a
              href={VENUE_INFO.whatsappContactUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center gap-1.5 text-[var(--text-secondary)] hover:text-[var(--slot-free-fg)] transition-colors whitespace-nowrap"
            >
              <MessageCircle
                className="h-4 w-4 text-[var(--slot-free-fg)]"
                aria-hidden="true"
              />
              <span>WhatsApp (Consultas / clima)</span>
            </a>

            <div className="flex items-center gap-5">
              <a
                href="#turnos"
                className="min-h-[44px] inline-flex items-center font-semibold text-[var(--text-primary)] hover:text-[var(--slot-free-fg)] transition-colors whitespace-nowrap"
              >
                Turnos
              </a>
              <button
                type="button"
                onClick={onOpenMyBookings}
                className="min-h-[44px] inline-flex items-center font-semibold text-[var(--text-primary)] hover:text-[var(--slot-free-fg)] transition-colors cursor-pointer whitespace-nowrap"
              >
                Mis Reservas
              </button>
            </div>
          </div>
        </div>

        {/* Marca de agua tipográfica gigante apoyada sobre el borde inferior */}
        <div
          aria-hidden="true"
          className="pt-6 -mb-4 sm:-mb-6 font-display text-[clamp(3.2rem,13.2vw,11.5rem)] font-extrabold uppercase leading-[0.88] tracking-tight text-[#F3F7FA]/[0.045] select-none"
        >
          {VENUE_INFO.name}
        </div>
      </div>
    </footer>
  );
}
