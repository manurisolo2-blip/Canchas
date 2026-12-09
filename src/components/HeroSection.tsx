"use client";

import { ArrowDown, ArrowUpRight, Rotate3D } from "lucide-react";
import {
  CAMERA_PRESETS,
  COURT_F7,
  VENUE_INFO,
  type CameraPresetId,
  type TimeSlot,
} from "@/data/mockCourts";
import { formatARS } from "@/lib/bookingUtils";
import { StadiumStage } from "@/components/stadium/StadiumStage";

interface HeroSectionProps {
  cameraPreset: CameraPresetId;
  onChangeCameraPreset: (preset: CameraPresetId) => void;
  nextAvailableSlot: TimeSlot | null;
  onJumpToSlots: () => void;
  onQuickBookSlot: (slot: TimeSlot) => void;
}

export function HeroSection({
  cameraPreset,
  onChangeCameraPreset,
  nextAvailableSlot,
  onJumpToSlots,
  onQuickBookSlot,
}: HeroSectionProps) {
  const vallePerPlayer = Math.ceil(COURT_F7.vallePrice / COURT_F7.playersCount);
  const primePerPlayer = Math.ceil(COURT_F7.primePrice / COURT_F7.playersCount);

  return (
    <section id="top" className="relative bg-[var(--bg-canvas)]">
      {/* Hero inmersivo full-bleed 3D */}
      <div className="relative lg:h-[82svh] lg:min-h-[580px] lg:max-h-[760px] flex flex-col lg:justify-end">
        {/* Escena 3D: arriba full-bleed en móvil, fondo edge-to-edge en desktop */}
        <div className="relative h-[340px] sm:h-[400px] w-full lg:absolute lg:inset-0 lg:h-full">
          <StadiumStage cameraPreset={cameraPreset} />

          {/* Fundido direccional en desktop para lectura sin bordes */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden lg:block absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(90deg, #070B0E 12%, rgba(7,11,14,0.82) 42%, rgba(7,11,14,0.12) 76%, rgba(7,11,14,0.02) 100%)",
            }}
          />

          {/* Fundido inferior hacia el canvas */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 lg:h-40"
            style={{
              backgroundImage:
                "linear-gradient(to top, #070B0E 4%, rgba(7,11,14,0.65) 45%, transparent 100%)",
            }}
          />
        </div>

        {/* Capa editorial anclada a la izquierda */}
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 pb-10 pt-2 lg:px-12 lg:pb-14">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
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
                <span className="text-[var(--accent-sport)]">
                  BAJO REFLECTORES.
                </span>
              </h1>

              <p className="max-w-[46ch] text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
                Cancha única de{" "}
                <strong className="font-semibold text-[var(--text-primary)]">
                  {COURT_F7.dimensionsLabel}
                </strong>{" "}
                para {COURT_F7.playersCount} jugadores. Confirmás online sin
                seña; pelota, pecheras, duchas y cochera están incluidos.
              </p>

              <div className="mt-1 flex flex-wrap items-center gap-x-6 gap-y-3">
                <button
                  type="button"
                  onClick={onJumpToSlots}
                  className="min-h-[48px] rounded-[2px] bg-[var(--accent-sport)] hover:bg-[var(--accent-sport-hover)] active:scale-[0.98] text-[var(--accent-sport-ink)] font-display text-xl font-extrabold uppercase tracking-wide px-7 py-2.5 transition-[background-color,transform] duration-100 cursor-pointer inline-flex items-center gap-2 whitespace-nowrap leading-none"
                >
                  <span>Ver turnos de hoy</span>
                  <ArrowDown className="h-5 w-5" aria-hidden="true" />
                </button>

                {nextAvailableSlot ? (
                  <button
                    type="button"
                    onClick={() => onQuickBookSlot(nextAvailableSlot)}
                    className="min-h-[44px] inline-flex items-center gap-2 text-left text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--slot-free-fg)] transition-colors cursor-pointer whitespace-nowrap leading-none"
                  >
                    <span className="font-mono-code text-xs uppercase text-[var(--text-muted)]">
                      Próximo libre:
                    </span>
                    <span className="tabular-nums text-[var(--slot-free-fg)]">
                      Hoy {nextAvailableSlot.timeLabel} ·{" "}
                      {formatARS(nextAvailableSlot.price)}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-[var(--slot-free-fg)]" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            </div>

            {/* Controles sobrios de cámara 3D en desktop (sin tarjetas) */}
            <div className="hidden lg:flex flex-wrap items-center gap-5 lg:pb-1">
              <div
                className="flex items-center gap-4"
                role="group"
                aria-label="Ángulos de vista de la cancha"
              >
                {CAMERA_PRESETS.map((preset) => {
                  const active = cameraPreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onChangeCameraPreset(preset.id)}
                      aria-pressed={active}
                      className={`min-h-[44px] border-b-2 pb-1 text-xs font-mono-code uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap leading-none ${
                        active
                          ? "border-[var(--accent-sport)] text-[var(--text-primary)]"
                          : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] whitespace-nowrap">
                <Rotate3D className="h-3.5 w-3.5 text-[var(--slot-free-fg)]" aria-hidden="true" />
                Arrastrá para rotar
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Franja Scoreboard full-bleed (cero tarjetas) */}
      <div className="border-y border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[var(--border-subtle)]">
          <div className="px-5 py-4 lg:px-8 lg:py-5 flex flex-col gap-1">
            <span className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Tarde Valle · 14 a 18 hs
            </span>
            <div className="flex items-baseline gap-2.5">
              <span className="tabular-nums font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
                {formatARS(COURT_F7.vallePrice)}
              </span>
              <span className="tabular-nums text-xs text-[var(--text-secondary)]">
                {formatARS(vallePerPlayer)} c/u
              </span>
            </div>
          </div>

          <div className="px-5 py-4 lg:px-8 lg:py-5 flex flex-col gap-1">
            <span className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--slot-peak-fg)]">
              Noche Pico · 19 a 23 hs
            </span>
            <div className="flex items-baseline gap-2.5">
              <span className="tabular-nums font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
                {formatARS(COURT_F7.primePrice)}
              </span>
              <span className="tabular-nums text-xs text-[var(--text-secondary)]">
                {formatARS(primePerPlayer)} c/u
              </span>
            </div>
          </div>

          <div className="px-5 py-4 lg:px-8 lg:py-5 flex flex-col gap-1">
            <span className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--slot-free-fg)]">
              Todo incluido
            </span>
            <span className="text-sm sm:text-base font-semibold text-[var(--text-primary)]">
              Pelota, 14 pecheras, duchas y cochera
            </span>
          </div>

          <div className="px-5 py-4 lg:px-8 lg:py-5 flex flex-col gap-1">
            <span className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Modalidad F7 · {COURT_F7.playersCount} jug.
            </span>
            <span className="text-sm sm:text-base font-semibold text-[var(--text-primary)]">
              Sin seña · Pagás al llegar
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
