"use client";

import { ArrowDown, ArrowUpRight, Zap } from "lucide-react";
import {
  COURT_F7,
  VENUE_INFO,
  type CameraPresetId,
  type DayOption,
  type LightingMode,
  type TimeSlot,
} from "@/data/mockCourts";
import { formatARS } from "@/lib/bookingUtils";
import { StadiumStage } from "@/components/stadium/StadiumStage";

interface HeroSectionProps {
  cameraPreset: CameraPresetId;
  lightingMode: LightingMode;
  onChangeCameraPreset: (preset: CameraPresetId) => void;
  nextAvailable: { slot: TimeSlot; day: DayOption; dayIndex: number } | null;
  onJumpToSlots: () => void;
  onQuickBookNext: () => void;
}

export function HeroSection({
  cameraPreset,
  lightingMode,
  onChangeCameraPreset,
  nextAvailable,
  onJumpToSlots,
  onQuickBookNext,
}: HeroSectionProps) {
  const nextLabel = nextAvailable
    ? nextAvailable.day.isToday
      ? `Hoy ${nextAvailable.slot.timeLabel}`
      : nextAvailable.day.isTomorrow
        ? `Mañana ${nextAvailable.slot.timeLabel}`
        : `${nextAvailable.day.dayName} ${nextAvailable.day.dayNumber} · ${nextAvailable.slot.timeLabel}`
    : null;

  return (
    <section id="top" className="relative bg-[var(--bg-canvas)]">
      {/* Hero inmersivo full-bleed 3D */}
      <div className="relative lg:h-[82svh] lg:min-h-[580px] lg:max-h-[760px] flex flex-col lg:justify-end pt-[var(--banner-height)] lg:pt-0">
        {/* Escena 3D sin bordes rígidos */}
        <div className="relative h-[290px] sm:h-[340px] w-full lg:absolute lg:inset-0 lg:h-full">
          <StadiumStage
            cameraPreset={cameraPreset}
            lightingMode={lightingMode}
            onChangeCameraPreset={onChangeCameraPreset}
          />

          {/* Fundido direccional en desktop para jerarquía editorial */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden lg:block absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(90deg, #070B0E 14%, rgba(7,11,14,0.82) 42%, rgba(7,11,14,0.12) 76%, rgba(7,11,14,0.02) 100%)",
            }}
          />

          {/* Fundido inferior al canvas */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 lg:h-36"
            style={{
              backgroundImage:
                "linear-gradient(to top, #070B0E 4%, rgba(7,11,14,0.65) 48%, transparent 100%)",
            }}
          />
        </div>

        {/* Contenido editorial izquierdo */}
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 pb-8 pt-2 sm:px-6 lg:px-12 lg:pb-14">
          <div className="max-w-2xl min-w-0 flex flex-col items-start gap-4">
            <p className="font-mono-code text-xs uppercase tracking-widest text-[var(--text-muted)]">
              {VENUE_INFO.address}
            </p>

            <h1
              className="font-display text-5xl sm:text-7xl lg:text-[84px] font-extrabold uppercase leading-[1.02] tracking-[-0.02em] text-[var(--text-primary)] min-w-0"
              style={{ overflowWrap: "anywhere" }}
            >
              FÚTBOL 7
              <br />
              BAJO REFLECTORES
              <span className="text-[var(--accent-sport)]">.</span>
            </h1>

            <p className="max-w-[46ch] text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
              Cancha única de{" "}
              <strong className="font-semibold text-[var(--text-primary)]">
                {COURT_F7.dimensionsLabel}
              </strong>{" "}
              para {COURT_F7.playersCount} jugadores. Reservás sin seña; pelota,
              pecheras, duchas y cochera van incluidos.
            </p>

            <div className="mt-1 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onJumpToSlots}
                className="min-h-[48px] rounded-xl bg-[var(--accent-sport)] hover:bg-[var(--accent-sport-hover)] active:scale-[0.98] text-[var(--accent-sport-ink)] font-display text-xl font-extrabold uppercase tracking-wide px-7 py-2.5 transition-[background-color,transform] duration-100 cursor-pointer inline-flex items-center gap-2 whitespace-nowrap leading-none"
              >
                <span>Ver turnos de hoy</span>
                <ArrowDown className="h-5 w-5" aria-hidden="true" />
              </button>

              {nextAvailable && nextLabel ? (
                <button
                  type="button"
                  onClick={onQuickBookNext}
                  className="stadium-panel min-h-[48px] rounded-xl bg-[#0E151B]/90 hover:bg-[#16212B] hover:border-[var(--slot-free-border)] active:scale-[0.98] px-4 py-2.5 text-left transition-[background-color,border-color,transform] duration-100 cursor-pointer inline-flex items-center gap-2.5 whitespace-nowrap"
                >
                  <Zap
                    className="h-4 w-4 text-[var(--slot-free-fg)] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                    Próximo libre: {nextLabel} ·{" "}
                    <span className="text-[var(--slot-free-fg)]">
                      {formatARS(nextAvailable.slot.price)}
                    </span>
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 text-[var(--slot-free-fg)] shrink-0"
                    aria-hidden="true"
                  />
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      {/* Línea única minimalista de 3 datos separados por divisores finos */}
      <div className="border-y border-white/[0.06] bg-[#0E151B]/45">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6 lg:px-12 text-xs text-[var(--text-secondary)]">
          <span className="font-mono-code uppercase tracking-wider">
            {COURT_F7.dimensionsLabel} · Césped Sintético FIFA
          </span>
          <span
            className="hidden sm:inline h-3.5 w-px bg-[var(--border-subtle)]"
            aria-hidden="true"
          />
          <span className="font-mono-code uppercase tracking-wider tabular-nums">
            Valle {formatARS(COURT_F7.vallePrice)} · Pico{" "}
            {formatARS(COURT_F7.primePrice)}
          </span>
          <span
            className="hidden sm:inline h-3.5 w-px bg-[var(--border-subtle)]"
            aria-hidden="true"
          />
          <span className="font-mono-code uppercase tracking-wider text-[var(--slot-free-fg)]">
            Sin seña · Todo incluido
          </span>
        </div>
      </div>
    </section>
  );
}
