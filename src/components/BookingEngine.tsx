"use client";

import { motion } from "motion/react";
import { Check, Clock, Repeat, Sun, Zap } from "lucide-react";
import {
  COURT_F7,
  type DayOption,
  type LightingMode,
  type TimeSlot,
} from "@/data/mockCourts";
import { formatARS } from "@/lib/bookingUtils";

interface BookingEngineProps {
  days: DayOption[];
  selectedDayIndex: number;
  onSelectDay: (index: number) => void;
  slots: TimeSlot[];
  freeCountByDay: number[];
  hasFixedInWeek: boolean;
  selectedSlotId: string | null;
  onSelectSlot: (slot: TimeSlot) => void;
  onHoverLightingMode: (mode: LightingMode) => void;
}

export function BookingEngine({
  days,
  selectedDayIndex,
  onSelectDay,
  slots,
  freeCountByDay,
  hasFixedInWeek,
  selectedSlotId,
  onSelectSlot,
  onHoverLightingMode,
}: BookingEngineProps) {
  const activeDay = days[selectedDayIndex] ?? days[0];
  const freeTodayCount = slots.filter((s) => s.status === "libre").length;

  const valleSlots = slots.filter((s) => s.band === "valle");
  const primeSlots = slots.filter((s) => s.band === "prime");
  const freePrimeCount = primeSlots.filter((s) => s.status === "libre").length;

  const vallePerPlayer = Math.ceil(COURT_F7.vallePrice / COURT_F7.playersCount);
  const primePerPlayer = Math.ceil(COURT_F7.primePrice / COURT_F7.playersCount);

  const primeTag =
    freePrimeCount === 0
      ? "Sin lugares"
      : freePrimeCount <= 2
        ? `Quedan ${freePrimeCount} libres`
        : "Más demandado";

  const renderSlotCell = (slot: TimeSlot) => {
    const isChosen = slot.id === selectedSlotId;
    const effectiveStatus = isChosen ? "elegido" : slot.status;
    const isInteractive =
      effectiveStatus === "libre" || effectiveStatus === "elegido";

    let cellStyle = "";
    if (effectiveStatus === "elegido") {
      cellStyle =
        "border-[var(--accent-sport)] bg-[var(--accent-sport)] text-[var(--accent-sport-ink)]";
    } else if (effectiveStatus === "libre") {
      cellStyle =
        "border-[var(--slot-free-border)] bg-[var(--slot-free-bg)] text-[var(--text-primary)] hover:border-[var(--accent-sport)] hover:bg-[#123622] hover:shadow-[0_0_24px_rgba(34,229,107,0.16)]";
    } else if (effectiveStatus === "reservando") {
      cellStyle =
        "border-[var(--slot-peak-border)] bg-[var(--slot-peak-bg)] text-[var(--slot-peak-fg)] cursor-not-allowed";
    } else if (effectiveStatus === "fijo") {
      cellStyle =
        "border-[var(--slot-fixed-border)] bg-[var(--slot-fixed-bg)] text-[var(--slot-fixed-fg)] cursor-not-allowed";
    } else {
      // Ocupado o Pasado: peso visual claramente rebajado (~45%)
      cellStyle =
        "border-white/[0.05] slot-occupied-pattern text-[var(--slot-busy-fg)] opacity-45 cursor-not-allowed";
    }

    return (
      <motion.button
        key={slot.id}
        type="button"
        disabled={!isInteractive}
        onClick={() => isInteractive && onSelectSlot(slot)}
        onMouseEnter={() =>
          onHoverLightingMode(slot.band === "valle" ? "afternoon" : "night")
        }
        onFocus={() =>
          onHoverLightingMode(slot.band === "valle" ? "afternoon" : "night")
        }
        whileHover={isInteractive ? { y: -2 } : undefined}
        whileTap={isInteractive ? { scale: 0.97 } : undefined}
        transition={{ type: "spring", stiffness: 460, damping: 28 }}
        aria-label={`Turno ${slot.rangeLabel} ${
          slot.band === "prime" ? "Hora Pico" : "Valle"
        } ${formatARS(slot.price)} Estado ${effectiveStatus}`}
        className={`min-h-[100px] rounded-xl border p-3.5 text-left flex flex-col justify-between gap-2.5 transition-[background-color,border-color,box-shadow] duration-150 last:col-span-2 sm:last:col-span-1 ${
          isInteractive ? "cursor-pointer" : ""
        } ${cellStyle}`}
      >
        <div className="flex flex-col gap-0.5">
          <span
            className={`tabular-nums font-display text-3xl font-extrabold leading-none tracking-tight ${
              effectiveStatus === "ocupado" || effectiveStatus === "pasado"
                ? "line-through"
                : ""
            }`}
          >
            {slot.timeLabel}
          </span>
          <span
            className={`tabular-nums text-[11px] font-medium ${
              effectiveStatus === "elegido"
                ? "text-[#04160A]/80"
                : "text-[var(--text-muted)]"
            }`}
          >
            {slot.rangeLabel}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 text-xs">
          {effectiveStatus === "libre" ? (
            <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--slot-free-fg)] whitespace-nowrap">
              <span
                className="h-2 w-2 rounded-full bg-[var(--slot-free-fg)]"
                aria-hidden="true"
              />
              Libre
            </span>
          ) : null}

          {effectiveStatus === "elegido" ? (
            <span className="inline-flex items-center gap-1.5 font-bold text-[var(--accent-sport-ink)] whitespace-nowrap">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Elegido
            </span>
          ) : null}

          {effectiveStatus === "reservando" ? (
            <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--slot-peak-fg)] whitespace-nowrap">
              <Clock
                className="h-3.5 w-3.5 animate-pulse-soft"
                aria-hidden="true"
              />
              Reservando
            </span>
          ) : null}

          {effectiveStatus === "fijo" ? (
            <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--slot-fixed-fg)] whitespace-nowrap">
              <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
              Fijo
            </span>
          ) : null}

          {effectiveStatus === "ocupado" || effectiveStatus === "pasado" ? (
            <span className="font-semibold text-[var(--slot-busy-fg)] whitespace-nowrap">
              {effectiveStatus === "pasado" ? "Pasado" : "Ocupado"}
            </span>
          ) : null}
        </div>
      </motion.button>
    );
  };

  return (
    <section
      id="turnos"
      className="mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-6 sm:py-16 lg:px-12 lg:py-20"
    >
      {/* Encabezado + Leyenda minimalista no-clickeable a la derecha */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2
            className="font-display text-4xl sm:text-5xl font-extrabold uppercase leading-[1.02] tracking-tight text-[var(--text-primary)] min-w-0"
            style={{ overflowWrap: "anywhere" }}
          >
            ELEGÍ TU HORARIO
          </h2>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)] tabular-nums">
            {activeDay.shortLabel} · {freeTodayCount} de {slots.length} turnos
            libres
          </p>
        </div>

        {/* Leyenda discreta de indicadores de 8px + texto */}
        <div
          aria-label="Referencias de estado"
          className="pointer-events-none select-none flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--text-muted)]"
        >
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span
              className="h-2 w-2 rounded-full bg-[var(--slot-free-fg)]"
              aria-hidden="true"
            />
            Libre
          </span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span
              className="h-2 w-2 rounded-full bg-[var(--accent-sport)]"
              aria-hidden="true"
            />
            Elegido
          </span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span
              className="h-2 w-2 rounded-full bg-[var(--slot-peak-fg)]"
              aria-hidden="true"
            />
            Reservando
          </span>
          {hasFixedInWeek ? (
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span
                className="h-2 w-2 rounded-full bg-[var(--slot-fixed-fg)]"
                aria-hidden="true"
              />
              Fijo
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span
              className="h-2 w-2 rounded-full bg-[var(--slot-busy-fg)]"
              aria-hidden="true"
            />
            Ocupado
          </span>
        </div>
      </div>

      {/* ÚNICO selector unificado: tira horizontal deslizable de 7 días */}
      <div
        className="mt-6 flex w-full items-stretch gap-2.5 overflow-x-auto pb-2 no-scrollbar"
        role="tablist"
        aria-label="Seleccionar día de reserva"
      >
        {days.map((day, index) => {
          const selected = index === selectedDayIndex;
          const freeCount = freeCountByDay[index] ?? 0;

          return (
            <button
              key={day.dateISO}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => onSelectDay(index)}
              className={`stadium-panel min-h-[60px] min-w-[134px] shrink-0 rounded-xl px-4 py-2.5 text-left transition-[background-color,border-color] duration-150 cursor-pointer flex flex-col justify-center gap-0.5 ${
                selected
                  ? "border-[var(--accent-sport)] bg-[var(--slot-free-bg)] text-[var(--text-primary)]"
                  : "bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
              }`}
            >
              <span
                className={`text-sm font-bold tabular-nums whitespace-nowrap ${
                  selected
                    ? "text-[var(--text-primary)]"
                    : "text-[var(--text-primary)]"
                }`}
              >
                {day.shortLabel}
              </span>
              <span
                className={`font-mono-code text-[11px] tabular-nums whitespace-nowrap ${
                  selected
                    ? "text-[var(--slot-free-fg)] font-semibold"
                    : "text-[var(--text-muted)]"
                }`}
              >
                {freeCount} {freeCount === 1 ? "libre" : "libres"}
              </span>
            </button>
          );
        })}
      </div>

      {/* Dos bloques horarios con personalidad diferenciada */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Bloque Tarde · Valle */}
        <div
          onMouseEnter={() => onHoverLightingMode("afternoon")}
          className="stadium-panel rounded-2xl bg-[var(--bg-surface)] p-5 sm:p-6 flex flex-col gap-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <Sun
                  className="h-4 w-4 text-[#FCD34D]"
                  aria-hidden="true"
                />
                <span className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                  Tarifa reducida
                </span>
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold uppercase leading-none text-[var(--text-primary)]">
                Tarde · Valle (14:00 a 18:00)
              </h3>
            </div>

            <div className="text-right">
              <div className="tabular-nums font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] leading-none">
                {formatARS(COURT_F7.vallePrice)}
              </div>
              <div className="mt-1 tabular-nums text-xs text-[var(--text-muted)]">
                {formatARS(vallePerPlayer)} c/u (÷ {COURT_F7.playersCount})
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {valleSlots.map(renderSlotCell)}
          </div>
        </div>

        {/* Bloque Noche · Reflectores Pico */}
        <div
          onMouseEnter={() => onHoverLightingMode("night")}
          className="stadium-panel rounded-2xl border-t-2 border-t-[#22E56B]/60 bg-[var(--bg-surface)] p-5 sm:p-6 flex flex-col gap-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <Zap
                  className="h-4 w-4 text-[var(--slot-peak-fg)]"
                  aria-hidden="true"
                />
                <span className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--slot-peak-fg)]">
                  {primeTag}
                </span>
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold uppercase leading-none text-[var(--text-primary)]">
                Noche · Reflectores Pico (19:00 a 23:00)
              </h3>
            </div>

            <div className="text-right">
              <div className="tabular-nums font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] leading-none">
                {formatARS(COURT_F7.primePrice)}
              </div>
              <div className="mt-1 tabular-nums text-xs text-[var(--text-muted)]">
                {formatARS(primePerPlayer)} c/u (÷ {COURT_F7.playersCount})
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {primeSlots.map(renderSlotCell)}
          </div>
        </div>
      </div>
    </section>
  );
}
