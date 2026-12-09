"use client";

import { ArrowRight, Check, Clock, Repeat, Zap } from "lucide-react";
import {
  COURT_F7,
  type DayOption,
  type TimeSlot,
} from "@/data/mockCourts";
import { formatARS } from "@/lib/bookingUtils";

interface BookingEngineProps {
  days: DayOption[];
  selectedDayIndex: number;
  onSelectDay: (index: number) => void;
  slots: TimeSlot[];
  freeCountByDay: number[];
  selectedSlotId: string | null;
  onSelectSlot: (slot: TimeSlot) => void;
}

export function BookingEngine({
  days,
  selectedDayIndex,
  onSelectDay,
  slots,
  freeCountByDay,
  selectedSlotId,
  onSelectSlot,
}: BookingEngineProps) {
  const activeDay = days[selectedDayIndex] ?? days[0];
  const freeTodayCount = slots.filter((s) => s.status === "libre").length;

  const valleSlots = slots.filter((s) => s.band === "valle");
  const primeSlots = slots.filter((s) => s.band === "prime");

  const vallePerPlayer = Math.ceil(COURT_F7.vallePrice / COURT_F7.playersCount);
  const primePerPlayer = Math.ceil(COURT_F7.primePrice / COURT_F7.playersCount);

  const renderSlotMatrix = (groupSlots: TimeSlot[]) => (
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-px bg-[var(--border-subtle)] border border-[var(--border-subtle)]">
      {groupSlots.map((slot) => {
        const isChosen = slot.id === selectedSlotId;
        const effectiveStatus = isChosen ? "elegido" : slot.status;
        const isInteractive =
          effectiveStatus === "libre" || effectiveStatus === "elegido";

        let cellClass = "";
        if (effectiveStatus === "elegido") {
          cellClass = "bg-[var(--accent-sport)] text-[var(--accent-sport-ink)]";
        } else if (effectiveStatus === "libre") {
          cellClass =
            "bg-[var(--slot-free-bg)] text-[var(--text-primary)] hover:bg-[#133522]";
        } else if (effectiveStatus === "reservando") {
          cellClass =
            "bg-[var(--slot-peak-bg)] text-[var(--slot-peak-fg)] cursor-not-allowed";
        } else if (effectiveStatus === "fijo") {
          cellClass =
            "bg-[var(--slot-fixed-bg)] text-[var(--slot-fixed-fg)] cursor-not-allowed";
        } else {
          cellClass =
            "slot-occupied-pattern text-[var(--slot-busy-fg)] cursor-not-allowed";
        }

        return (
          <button
            key={slot.id}
            type="button"
            disabled={!isInteractive}
            onClick={() => isInteractive && onSelectSlot(slot)}
            aria-label={`Turno ${slot.timeLabel} ${
              slot.band === "prime" ? "Hora Pico" : "Valle"
            } ${formatARS(slot.price)} Estado ${effectiveStatus}`}
            className={`group min-h-[104px] p-4 rounded-none text-left flex flex-col justify-between gap-3 transition-[background-color,transform] duration-100 last:col-span-2 sm:last:col-span-1 ${
              isInteractive ? "cursor-pointer active:scale-[0.98]" : ""
            } ${cellClass}`}
          >
            <div className="flex items-start justify-between gap-2">
              <span
                className={`tabular-nums font-display text-3xl sm:text-4xl font-extrabold leading-none tracking-tight ${
                  effectiveStatus === "ocupado" ? "line-through" : ""
                }`}
              >
                {slot.timeLabel}
              </span>
              {effectiveStatus === "libre" ? (
                <ArrowRight
                  className="h-4 w-4 text-[var(--slot-free-fg)] opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-hidden="true"
                />
              ) : null}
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
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  Reservando
                </span>
              ) : null}

              {effectiveStatus === "fijo" ? (
                <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--slot-fixed-fg)] whitespace-nowrap">
                  <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
                  Fijo
                </span>
              ) : null}

              {effectiveStatus === "ocupado" ? (
                <span className="font-semibold text-[var(--slot-busy-fg)] whitespace-nowrap">
                  Ocupado
                </span>
              ) : null}
            </div>
          </button>
        );
      })}
    </div>
  );

  return (
    <section
      id="turnos"
      className="mx-auto w-full max-w-[1440px] px-5 py-14 sm:py-20 lg:px-12 lg:py-24"
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Columna izquierda: Día activo + selector limpio sin cajitas */}
        <div className="lg:col-span-4 lg:sticky lg:top-[calc(var(--banner-height)+24px)] lg:self-start flex flex-col gap-6">
          <div>
            <h2
              className="font-display text-5xl sm:text-6xl font-extrabold uppercase leading-[1.02] tracking-tight text-[var(--text-primary)] min-w-0"
              style={{ overflowWrap: "anywhere" }}
            >
              <span className="text-[var(--accent-sport)]">
                {activeDay.isToday
                  ? "HOY"
                  : activeDay.isTomorrow
                    ? "MAÑANA"
                    : activeDay.dayName}
              </span>{" "}
              {activeDay.dayNumber} {activeDay.monthShort}
            </h2>
            <p className="mt-2 font-mono-code text-xs uppercase tracking-wider text-[var(--text-secondary)] tabular-nums">
              {freeTodayCount} de {slots.length} turnos libres · Cancha única F7
            </p>
          </div>

          {/* Selector de 7 días en móvil: grilla fluida sin overflow ni botones angostos */}
          <div
            className="flex flex-wrap lg:hidden items-center gap-x-3 gap-y-1 border-b border-[var(--border-subtle)] pb-2"
            role="tablist"
            aria-label="Seleccionar día"
          >
            {days.map((day, index) => {
              const selected = index === selectedDayIndex;
              return (
                <button
                  key={day.dateISO}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => onSelectDay(index)}
                  className={`min-h-[44px] min-w-[64px] px-2.5 inline-flex items-center justify-center border-b-2 text-sm font-semibold tabular-nums transition-colors cursor-pointer whitespace-nowrap leading-none ${
                    selected
                      ? "border-[var(--accent-sport)] text-[var(--text-primary)]"
                      : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
                  }`}
                >
                  {day.isToday
                    ? "Hoy"
                    : day.isTomorrow
                      ? "Mañana"
                      : `${day.dayName} ${day.dayNumber}`}
                </button>
              );
            })}
          </div>

          {/* Selector de 7 días en desktop: lista hairline limpia */}
          <div
            className="hidden lg:flex flex-col border-b border-[var(--border-subtle)]"
            role="tablist"
            aria-label="Seleccionar día de la semana"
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
                  className={`min-h-[48px] border-t border-[var(--border-subtle)] px-3 py-2.5 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer ${
                    selected
                      ? "bg-[var(--bg-surface)] text-[var(--text-primary)]"
                      : "bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]/50"
                  }`}
                >
                  <span className="flex items-center gap-2.5 text-sm font-semibold whitespace-nowrap">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        selected
                          ? "bg-[var(--accent-sport)]"
                          : "bg-[var(--border-ui)]"
                      }`}
                      aria-hidden="true"
                    />
                    <span>
                      {day.isToday
                        ? "Hoy"
                        : day.isTomorrow
                          ? "Mañana"
                          : day.dayName}{" "}
                      · {day.dayNumber} {day.monthShort}
                    </span>
                  </span>
                  <span className="font-mono-code text-xs tabular-nums text-[var(--text-muted)] whitespace-nowrap">
                    {freeCount} libres
                  </span>
                </button>
              );
            })}
          </div>

          {/* Referencias daltonismo-seguro planas (sin pills) */}
          <div
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--text-secondary)]"
            aria-label="Referencias de estado"
          >
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span
                className="h-2.5 w-2.5 rounded-full bg-[var(--slot-free-fg)]"
                aria-hidden="true"
              />
              Libre
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <Check className="h-3.5 w-3.5 text-[var(--accent-sport)]" aria-hidden="true" />
              Elegido
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <Clock className="h-3.5 w-3.5 text-[var(--slot-peak-fg)]" aria-hidden="true" />
              Reservando
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <Repeat className="h-3.5 w-3.5 text-[var(--slot-fixed-fg)]" aria-hidden="true" />
              Fijo
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[var(--slot-busy-fg)]">
              <span
                className="inline-block h-3 w-3 border border-[var(--border-subtle)] slot-occupied-pattern"
                aria-hidden="true"
              />
              Ocupado
            </span>
          </div>
        </div>

        {/* Columna derecha: Scoreboard horario dividido en Tarde y Noche */}
        <div className="lg:col-span-8 flex flex-col gap-10">
          {/* Bloque 1: Tarde Valle */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
                Tarde · Valle (14:00 a 18:00)
              </h3>
              <div className="flex items-baseline gap-2.5">
                <span className="tabular-nums font-display text-xl sm:text-2xl font-extrabold text-[var(--text-primary)]">
                  {formatARS(COURT_F7.vallePrice)}
                </span>
                <span className="tabular-nums text-xs text-[var(--text-muted)]">
                  {formatARS(vallePerPlayer)} c/u
                </span>
              </div>
            </div>
            {renderSlotMatrix(valleSlots)}
          </div>

          {/* Bloque 2: Noche Reflectores Hora Pico */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-[var(--text-primary)] inline-flex items-center gap-2">
                <Zap className="h-5 w-5 text-[var(--slot-peak-fg)]" aria-hidden="true" />
                <span>Noche · Reflectores Pico (19:00 a 23:00)</span>
              </h3>
              <div className="flex items-baseline gap-2.5">
                <span className="tabular-nums font-display text-xl sm:text-2xl font-extrabold text-[var(--text-primary)]">
                  {formatARS(COURT_F7.primePrice)}
                </span>
                <span className="tabular-nums text-xs text-[var(--text-muted)]">
                  {formatARS(primePerPlayer)} c/u
                </span>
              </div>
            </div>
            {renderSlotMatrix(primeSlots)}
          </div>
        </div>
      </div>
    </section>
  );
}
