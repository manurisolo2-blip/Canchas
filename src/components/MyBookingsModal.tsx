"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  CalendarPlus,
  Search,
  Share2,
  Trash2,
  X,
} from "lucide-react";
import type { Booking } from "@/data/mockCourts";
import {
  buildGoogleCalendarUrl,
  buildWhatsAppShareUrl,
  formatARS,
  normalizePhone,
} from "@/lib/bookingUtils";
import { BookingQRCode } from "./BookingQRCode";

interface MyBookingsModalProps {
  isOpen: boolean;
  bookings: Booking[];
  onClose: () => void;
  onCancelBooking: (bookingId: string) => void;
}

export function MyBookingsModal({
  isOpen,
  bookings,
  onClose,
  onCancelBooking,
}: MyBookingsModalProps) {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setSelectedId((prev) => {
      if (prev && bookings.some((b) => b.id === prev)) return prev;
      return bookings[0]?.id ?? null;
    });
  }, [isOpen, bookings]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const cleanQuery = query.trim().toLowerCase();
  const queryDigits = normalizePhone(query);

  const filtered = bookings.filter((b) => {
    if (!cleanQuery) return true;
    const codeMatch = b.code.toLowerCase().includes(cleanQuery);
    const nameMatch = b.captainName.toLowerCase().includes(cleanQuery);
    const phoneMatch =
      queryDigits.length >= 3 &&
      normalizePhone(b.whatsapp).includes(queryDigits);
    return codeMatch || nameMatch || phoneMatch;
  });

  const activeBooking =
    filtered.find((b) => b.id === selectedId) ?? filtered[0] ?? null;

  return (
    <AnimatePresence>
      {isOpen ? (
        <div
          className="fixed inset-0 z-[var(--z-modal)] flex items-end sm:items-center justify-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="my-bookings-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#070B0E]/80 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ type: "spring", bounce: 0, duration: 0.32 }}
            className="relative z-10 flex max-h-[90dvh] w-full max-w-2xl flex-col rounded-t-md sm:rounded-[2px] border border-[var(--border-ui)] bg-[var(--bg-surface)] overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-4">
              <div>
                <span className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--slot-free-fg)]">
                  Consulta sin login · Cancha F7
                </span>
                <h2
                  id="my-bookings-title"
                  className="font-display text-3xl font-extrabold uppercase leading-[1.02] tracking-tight text-[var(--text-primary)]"
                >
                  MIS RESERVAS Y PASES
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar Mis Reservas"
                className="min-h-[44px] min-w-[44px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-5">
              {/* Buscador */}
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscá por código (#FUT-4821) o WhatsApp (3571...)"
                  aria-label="Buscar reserva por código o WhatsApp"
                  className="min-h-[48px] w-full rounded-[2px] border border-[var(--border-ui)] bg-[var(--bg-elevated)] pl-10 pr-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--focus-ring)]"
                />
              </div>

              {/* Lista plana por hairlines */}
              {filtered.length > 0 ? (
                <div className="border-b border-[var(--border-subtle)]">
                  {filtered.map((b) => {
                    const active = activeBooking?.id === b.id;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setSelectedId(b.id)}
                        className={`min-h-[48px] w-full border-t border-[var(--border-subtle)] px-3 py-2.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                          active
                            ? "bg-[var(--bg-elevated)] text-[var(--text-primary)]"
                            : "bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]/50"
                        }`}
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <span className="font-mono-code text-xs font-semibold text-[var(--slot-free-fg)] whitespace-nowrap">
                            {b.code}
                          </span>
                          <span className="truncate text-sm font-medium">
                            {b.captainName} · {b.dateLabel}
                          </span>
                        </span>
                        <span className="tabular-nums font-mono-code text-xs text-[var(--text-primary)] whitespace-nowrap">
                          {b.timeLabel} HS
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex items-center gap-2.5 rounded-[2px] border border-[var(--slot-alert-border)] bg-[var(--slot-alert-bg)] px-4 py-3 text-sm text-[var(--slot-alert-fg)]">
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    No encontramos reservas activas para esa búsqueda. Probá con{" "}
                    <strong className="font-mono-code">#FUT-4821</strong> o limpiá
                    el filtro.
                  </span>
                </div>
              )}

              {/* Detalle del Pase tipo ticket */}
              {activeBooking ? (
                <div className="border-t border-dashed border-[var(--border-ui)] pt-5 flex flex-col sm:flex-row gap-5 items-center sm:items-start">
                  <BookingQRCode code={activeBooking.code} size={124} />

                  <div className="flex-1 w-full flex flex-col gap-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <span className="font-mono-code text-base font-semibold text-[var(--slot-free-fg)]">
                          {activeBooking.code}
                        </span>
                        <h3 className="font-display text-2xl font-extrabold uppercase leading-[1.04] text-[var(--text-primary)]">
                          Fútbol 7 · {activeBooking.timeLabel} HS
                        </h3>
                        <p className="text-xs text-[var(--text-secondary)]">
                          {activeBooking.dateLabel} · Capitán:{" "}
                          {activeBooking.captainName}
                        </p>
                      </div>

                      <span className="font-mono-code text-xs uppercase text-[var(--slot-free-fg)]">
                        Confirmada · Sin seña
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 border-y border-[var(--border-subtle)] py-3 text-xs">
                      <div>
                        <span className="text-[var(--text-muted)]">
                          Total en cancha
                        </span>
                        <div className="tabular-nums text-sm font-bold text-[var(--text-primary)]">
                          {formatARS(activeBooking.totalPrice)}
                        </div>
                      </div>
                      <div>
                        <span className="text-[var(--text-muted)]">
                          Por jugador (÷ {activeBooking.playersCount})
                        </span>
                        <div className="tabular-nums text-sm font-bold text-[var(--slot-free-fg)]">
                          {formatARS(activeBooking.perPlayerPrice)} c/u
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <a
                        href={buildWhatsAppShareUrl(activeBooking)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[44px] flex-1 rounded-[2px] bg-[var(--accent-sport)] hover:bg-[var(--accent-sport-hover)] text-[var(--accent-sport-ink)] font-bold text-xs sm:text-sm px-3.5 py-2 flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        <Share2 className="h-4 w-4" aria-hidden="true" />
                        <span>Convocatoria WA</span>
                      </a>

                      <a
                        href={buildGoogleCalendarUrl(activeBooking)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[44px] rounded-[2px] border border-[var(--border-ui)] bg-[var(--bg-elevated)] hover:border-[var(--focus-ring)] text-[var(--text-primary)] font-semibold text-xs sm:text-sm px-3.5 py-2 flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        <CalendarPlus
                          className="h-4 w-4 text-[var(--focus-ring)]"
                          aria-hidden="true"
                        />
                        <span>Calendar</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => onCancelBooking(activeBooking.id)}
                        className="min-h-[44px] rounded-[2px] border border-[var(--slot-alert-border)]/75 bg-[var(--slot-alert-bg)] hover:bg-[#3A171C] text-[var(--slot-alert-fg)] font-semibold text-xs sm:text-sm px-3.5 py-2 flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        <span>Cancelar</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
