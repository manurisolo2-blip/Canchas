"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  CalendarPlus,
  Check,
  Copy,
  MapPin,
  Share2,
  X,
} from "lucide-react";
import {
  COURT_F7,
  VENUE_INFO,
  type Booking,
  type TimeSlot,
} from "@/data/mockCourts";
import {
  buildGoogleCalendarUrl,
  buildWhatsAppShareUrl,
  formatARS,
  formatWhatsAppInput,
  isValidWhatsApp,
} from "@/lib/bookingUtils";
import { BookingQRCode } from "./BookingQRCode";

interface CheckoutDrawerProps {
  isOpen: boolean;
  slot: TimeSlot | null;
  dateLabel: string;
  confirmedBooking: Booking | null;
  onClose: () => void;
  onConfirmBooking: (payload: {
    captainName: string;
    whatsapp: string;
    email?: string;
  }) => void;
}

export function CheckoutDrawer({
  isOpen,
  slot,
  dateLabel,
  confirmedBooking,
  onClose,
  onConfirmBooking,
}: CheckoutDrawerProps) {
  const [captainName, setCaptainName] = useState("");
  const [whatsapp, setWhatsapp] = useState("+54 9 3571 ");
  const [email, setEmail] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 640px)");
    setIsDesktop(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (isOpen && slot && !confirmedBooking) {
      setErrorMsg(null);
      setCopiedCode(false);
    }
  }, [isOpen, slot?.id, confirmedBooking]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const totalPrice = slot?.price ?? 0;
  const perPlayer = Math.ceil(totalPrice / COURT_F7.playersCount);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = captainName.trim();
    if (cleanName.length < 2) {
      setErrorMsg("Ingresá el nombre del capitán para confirmar el turno.");
      return;
    }
    if (!isValidWhatsApp(whatsapp)) {
      setErrorMsg("Ingresá un WhatsApp válido (ej. +54 9 3571 54-2210).");
      return;
    }
    setErrorMsg(null);
    onConfirmBooking({
      captainName: cleanName,
      whatsapp: whatsapp.trim(),
      email: email.trim() || undefined,
    });
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Silencio si el navegador bloquea clipboard
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (slot ? true : Boolean(confirmedBooking)) ? (
        <div
          className="fixed inset-0 z-[var(--z-modal)] flex items-end sm:items-stretch sm:justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-drawer-title"
        >
          {/* Scrim */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#070B0E]/82 backdrop-blur-xs"
          />

          <motion.div
            initial={isDesktop ? { x: "100%", y: 0 } : { y: "100%", x: 0 }}
            animate={{ x: 0, y: 0 }}
            exit={isDesktop ? { x: "100%", y: 0 } : { y: "100%", x: 0 }}
            transition={{ type: "spring", bounce: 0, duration: 0.34 }}
            className="relative z-10 flex max-h-[92dvh] w-full flex-col rounded-t-2xl border-t border-white/10 bg-[var(--bg-surface)] sm:max-h-full sm:w-[460px] sm:rounded-none sm:border-t-0 sm:border-l"
          >
            <div className="flex justify-center pt-2.5 sm:hidden">
              <span className="h-1 w-10 rounded-full bg-[var(--border-ui)]" />
            </div>

            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
              <div>
                <span className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--slot-free-fg)]">
                  {confirmedBooking
                    ? "Pase de Partido · Entrada Oficial"
                    : "Reserva Directa · Sin Seña"}
                </span>
                <h2
                  id="checkout-drawer-title"
                  className="mt-1 font-display text-3xl font-extrabold uppercase leading-[1.02] tracking-tight text-[var(--text-primary)]"
                >
                  {confirmedBooking
                    ? "TURNO CONFIRMADO"
                    : `${slot?.timeLabel} HS · FÚTBOL 7`}
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  {confirmedBooking
                    ? `${confirmedBooking.dateLabel} · ${confirmedBooking.rangeLabel} hs`
                    : `${dateLabel} · ${slot?.rangeLabel} hs`}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar panel de reserva"
                className="min-h-[44px] min-w-[44px] rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {confirmedBooking ? (
              <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-5">
                {/* Comprobante tipo ticket deportivo troquelado */}
                <div className="stadium-panel relative overflow-hidden rounded-2xl bg-[var(--bg-canvas)]">
                  {/* Parte superior del ticket: Código + QR */}
                  <div className="p-5 flex items-center justify-between gap-4">
                    <div className="flex flex-col gap-2">
                      <div>
                        <span className="font-mono-code text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                          Código de acceso
                        </span>
                        <div className="font-mono-code text-3xl font-semibold text-[var(--slot-free-fg)]">
                          {confirmedBooking.code}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCopyCode(confirmedBooking.code)}
                        className="min-h-[44px] self-start rounded-lg border border-white/10 bg-[var(--bg-elevated)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-sport)] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        {copiedCode ? (
                          <>
                            <Check className="h-4 w-4 text-[var(--slot-free-fg)]" />
                            Copiado
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4 text-[var(--text-secondary)]" />
                            Copiar código
                          </>
                        )}
                      </button>
                    </div>

                    <BookingQRCode code={confirmedBooking.code} size={112} />
                  </div>

                  {/* Línea divisoria troquelada con muescas laterales */}
                  <div className="relative flex items-center px-4">
                    <span
                      aria-hidden="true"
                      className="absolute -left-3 h-6 w-6 rounded-full bg-[var(--bg-surface)] border-r border-white/10"
                    />
                    <div className="w-full border-t border-dashed border-[var(--border-ui)]" />
                    <span
                      aria-hidden="true"
                      className="absolute -right-3 h-6 w-6 rounded-full bg-[var(--bg-surface)] border-l border-white/10"
                    />
                  </div>

                  {/* Parte inferior del ticket: Detalles de partido y cobro */}
                  <div className="p-5 flex flex-col gap-2.5 text-sm">
                    <div className="flex justify-between gap-2">
                      <span className="text-[var(--text-secondary)]">Capitán</span>
                      <span className="font-semibold text-[var(--text-primary)]">
                        {confirmedBooking.captainName}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[var(--text-secondary)]">
                        Fecha y hora
                      </span>
                      <span className="tabular-nums font-semibold text-[var(--text-primary)]">
                        {confirmedBooking.dateLabel} · {confirmedBooking.rangeLabel}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[var(--text-secondary)]">Incluye</span>
                      <span className="text-right font-medium text-[var(--text-primary)]">
                        Pelota, 14 pecheras, duchas y cochera
                      </span>
                    </div>
                    <div className="flex justify-between gap-2 pt-1.5 border-t border-white/[0.06]">
                      <span className="font-bold text-[var(--text-primary)]">
                        Sin seña · Pagás al llegar
                      </span>
                      <span className="tabular-nums font-extrabold text-[var(--text-primary)]">
                        {formatARS(confirmedBooking.totalPrice)}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2 text-xs text-[var(--slot-free-fg)]">
                      <span>Divisor ({confirmedBooking.playersCount} jug.)</span>
                      <span className="tabular-nums font-bold">
                        {formatARS(confirmedBooking.perPlayerPrice)} c/u
                      </span>
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                      <MapPin
                        className="h-3.5 w-3.5 text-[var(--slot-free-fg)] shrink-0"
                        aria-hidden="true"
                      />
                      <span>{VENUE_INFO.address}</span>
                    </p>
                  </div>
                </div>

                {/* Acciones */}
                <div className="mt-auto flex flex-col gap-2.5 pt-1">
                  <a
                    href={buildWhatsAppShareUrl(confirmedBooking)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[50px] w-full rounded-xl bg-[var(--accent-sport)] hover:bg-[var(--accent-sport-hover)] text-[var(--accent-sport-ink)] font-display text-lg font-extrabold uppercase tracking-wide px-4 py-3 flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <Share2 className="h-4 w-4" aria-hidden="true" />
                    <span>Compartir convocatoria por WhatsApp</span>
                  </a>

                  <a
                    href={buildGoogleCalendarUrl(confirmedBooking)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[46px] w-full rounded-xl border border-white/10 bg-[var(--bg-elevated)] hover:border-[var(--focus-ring)] text-[var(--text-primary)] font-semibold text-sm px-4 py-2.5 flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <CalendarPlus
                      className="h-4 w-4 text-[var(--focus-ring)]"
                      aria-hidden="true"
                    />
                    <span>Agregar a Google Calendar</span>
                  </a>

                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-[44px] w-full text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
                  >
                    Volver a la grilla
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="flex flex-1 flex-col overflow-hidden"
                noValidate
              >
                <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-5">
                  <div className="stadium-panel rounded-xl bg-[var(--bg-canvas)] p-4 flex flex-col gap-2 text-sm">
                    <div className="flex items-center justify-between text-[var(--text-secondary)]">
                      <span>Cancha F7 · Todo incluido</span>
                      <span className="tabular-nums font-semibold text-[var(--text-primary)]">
                        {formatARS(totalPrice)}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)]">
                      Pelota N° 5, 14 pecheras limpias, duchas y estacionamiento
                      propio incluidos.
                    </p>
                    <div className="flex items-center justify-between pt-1 text-[var(--text-secondary)]">
                      <span>Seña online</span>
                      <span className="tabular-nums font-bold text-[var(--slot-free-fg)]">
                        {formatARS(0)} (Sin seña)
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-t border-white/[0.06] pt-2.5 text-base">
                      <span className="font-bold text-[var(--text-primary)]">
                        Pagás al llegar
                      </span>
                      <span className="tabular-nums font-extrabold text-[var(--text-primary)]">
                        {formatARS(totalPrice)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs font-semibold text-[var(--slot-free-fg)]">
                      <span>Divisor ({COURT_F7.playersCount} jugadores)</span>
                      <span className="tabular-nums font-bold">
                        ÷ {COURT_F7.playersCount} = {formatARS(perPlayer)} c/u
                      </span>
                    </div>
                  </div>

                  {/* Formulario de 3 campos */}
                  <div className="flex flex-col gap-3.5">
                    <div>
                      <label
                        htmlFor="captain-name"
                        className="mb-1.5 block font-mono-code text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
                      >
                        Nombre del capitán *
                      </label>
                      <input
                        id="captain-name"
                        type="text"
                        required
                        placeholder="Ej. Mateo Rossi"
                        value={captainName}
                        onChange={(e) => setCaptainName(e.target.value)}
                        className="min-h-[48px] w-full rounded-xl border border-white/15 bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--focus-ring)]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="captain-whatsapp"
                        className="mb-1.5 block font-mono-code text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
                      >
                        WhatsApp *
                      </label>
                      <input
                        id="captain-whatsapp"
                        type="tel"
                        inputMode="tel"
                        required
                        placeholder="+54 9 3571 54-2210"
                        value={whatsapp}
                        onChange={(e) =>
                          setWhatsapp(formatWhatsAppInput(e.target.value))
                        }
                        className="min-h-[48px] w-full rounded-xl border border-white/15 bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] tabular-nums placeholder:text-[var(--text-muted)] focus:border-[var(--focus-ring)]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="captain-email"
                        className="mb-1.5 block font-mono-code text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
                      >
                        Email (opcional)
                      </label>
                      <input
                        id="captain-email"
                        type="email"
                        placeholder="Para enviarte copia del pase"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="min-h-[48px] w-full rounded-xl border border-white/15 bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--focus-ring)]"
                      />
                    </div>
                  </div>

                  <div className="min-h-[2.75rem]" aria-live="polite">
                    {errorMsg ? (
                      <div
                        role="alert"
                        className="flex items-start gap-2 rounded-xl border border-[var(--slot-alert-border)] bg-[var(--slot-alert-bg)] px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[var(--slot-alert-fg)]"
                      >
                        <AlertTriangle
                          className="h-4 w-4 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{errorMsg}</span>
                      </div>
                    ) : null}
                  </div>
                </div>

                <div className="border-t border-white/[0.07] bg-[var(--bg-surface)] px-5 py-4">
                  <button
                    type="submit"
                    className="min-h-[52px] w-full rounded-xl bg-[var(--accent-sport)] hover:bg-[var(--accent-sport-hover)] active:scale-[0.99] text-[var(--accent-sport-ink)] font-display text-xl font-extrabold uppercase tracking-wide px-5 py-3 transition-[background-color,transform] duration-100 cursor-pointer whitespace-nowrap"
                  >
                    Confirmar Reserva (Sin Seña)
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
