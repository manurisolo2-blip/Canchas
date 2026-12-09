"use client";

import { useState } from "react";
import { ArrowUpRight, Clock, LocateFixed, MapPin, Minus, Plus } from "lucide-react";
import { VENUE_INFO } from "@/data/mockCourts";

export function LocationSection() {
  const [zoom, setZoom] = useState(1);

  const handleZoomIn = () => setZoom((z) => Math.min(1.45, Number((z + 0.15).toFixed(2))));
  const handleZoomOut = () => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))));
  const handleReset = () => setZoom(1);

  return (
    <section
      id="ubicacion"
      className="border-t border-white/[0.06] bg-[var(--bg-canvas)]"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 sm:py-18 lg:px-12 lg:py-20">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          {/* Información de acceso */}
          <div className="lg:col-span-5 flex flex-col items-start gap-4">
            <span className="font-mono-code text-xs uppercase tracking-wider text-[var(--slot-free-fg)]">
              Cómo llegar al complejo
            </span>

            <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase leading-[1.02] tracking-tight text-[var(--text-primary)]">
              RÍO TERCERO · ZONA ACCESO SUR
            </h2>

            <div className="flex flex-col gap-2.5 text-sm sm:text-base text-[var(--text-secondary)]">
              <p className="inline-flex items-center gap-2 text-[var(--text-primary)] font-medium">
                <MapPin
                  className="h-4 w-4 text-[var(--slot-free-fg)] shrink-0"
                  aria-hidden="true"
                />
                <span>{VENUE_INFO.address}</span>
              </p>
              <p className="inline-flex items-center gap-2 tabular-nums">
                <Clock
                  className="h-4 w-4 text-[var(--text-muted)] shrink-0"
                  aria-hidden="true"
                />
                <span>
                  Todos los días de {VENUE_INFO.openFrom} a{" "}
                  {VENUE_INFO.openUntil} hs · Playa de estacionamiento iluminada
                </span>
              </p>
            </div>

            <a
              href={VENUE_INFO.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 min-h-[48px] rounded-xl border border-[var(--border-ui)] bg-[var(--bg-elevated)] hover:border-[var(--accent-sport)] px-5 py-3 text-sm font-bold text-[var(--text-primary)] inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <span>Cómo llegar en Google Maps</span>
              <ArrowUpRight
                className="h-4 w-4 text-[var(--slot-free-fg)]"
                aria-hidden="true"
              />
            </a>
          </div>

          {/* Mapa vectorial interactivo en Dark Mode (sin tiles externos rotos ni fotos) */}
          <div className="lg:col-span-7">
            <div className="stadium-panel relative h-[280px] sm:h-[320px] w-full overflow-hidden rounded-2xl bg-[#0A1015]">
              <svg
                viewBox="0 0 720 360"
                className="h-full w-full transition-transform duration-300 ease-out"
                style={{ transform: `scale(${zoom})`, transformOrigin: "52% 52%" }}
                role="img"
                aria-label={`Plano de acceso a ${VENUE_INFO.name} en ${VENUE_INFO.address}`}
              >
                <defs>
                  <pattern
                    id="rio3-blocks"
                    width="48"
                    height="48"
                    patternUnits="userSpaceOnUse"
                  >
                    <rect
                      x="4"
                      y="4"
                      width="40"
                      height="40"
                      rx="3"
                      fill="#0E151B"
                      stroke="#1B2834"
                      strokeWidth="1"
                    />
                  </pattern>
                  <radialGradient id="arena-beacon" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#22E56B" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#22E56B" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Manzanas urbanas en modo oscuro */}
                <rect width="720" height="360" fill="#080D11" />
                <rect width="720" height="360" fill="url(#rio3-blocks)" opacity="0.9" />

                {/* Calles secundarias */}
                <g stroke="#1C2A36" strokeWidth="6" strokeLinecap="round">
                  <line x1="0" y1="96" x2="720" y2="96" />
                  <line x1="0" y1="264" x2="720" y2="264" />
                  <line x1="168" y1="0" x2="168" y2="360" />
                  <line x1="552" y1="0" x2="552" y2="360" />
                </g>

                {/* Arterias principales: Av. Savio & Acceso Sur */}
                <path
                  d="M -20 205 L 320 182 L 740 162"
                  stroke="#2B3E50"
                  strokeWidth="16"
                  fill="none"
                />
                <path
                  d="M -20 205 L 320 182 L 740 162"
                  stroke="#38BDF8"
                  strokeOpacity="0.35"
                  strokeWidth="2"
                  strokeDasharray="8 8"
                  fill="none"
                />

                <path
                  d="M 420 -10 L 385 178 L 352 370"
                  stroke="#233240"
                  strokeWidth="12"
                  fill="none"
                />

                {/* Rotonda de acceso */}
                <circle
                  cx="385"
                  cy="178"
                  r="20"
                  fill="#0E151B"
                  stroke="#38BDF8"
                  strokeOpacity="0.45"
                  strokeWidth="2.5"
                />

                {/* Etiquetas de vías */}
                <text
                  x="110"
                  y="178"
                  fill="#8298AC"
                  fontSize="11"
                  fontFamily="monospace"
                  letterSpacing="1.2"
                >
                  AV. SAVIO
                </text>
                <text
                  x="530"
                  y="150"
                  fill="#8298AC"
                  fontSize="11"
                  fontFamily="monospace"
                  letterSpacing="1.2"
                >
                  ACCESO SUR · RÍO TERCERO
                </text>
                <text
                  x="408"
                  y="68"
                  fill="#5B748C"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  HACIA EL CENTRO
                </text>

                {/* Halo y marcador de LA CANCHA ARENA */}
                <circle cx="332" cy="154" r="64" fill="url(#arena-beacon)" />
                <rect
                  x="308"
                  y="138"
                  width="48"
                  height="30"
                  rx="3"
                  fill="#0D2618"
                  stroke="#22E56B"
                  strokeWidth="2"
                />
                <line
                  x1="332"
                  y1="138"
                  x2="332"
                  y2="168"
                  stroke="#4DF38B"
                  strokeWidth="1.2"
                />
                <circle cx="332" cy="153" r="5" fill="#22E56B" />
              </svg>

              {/* Controles de zoom accesibles >= 44x44px */}
              <div
                role="group"
                aria-label="Controles de zoom del mapa"
                className="absolute top-3 right-3 z-10 flex flex-col gap-1.5"
              >
                <button
                  type="button"
                  onClick={handleZoomIn}
                  aria-label="Acercar mapa"
                  className="min-h-[44px] min-w-[44px] rounded-xl border border-white/10 bg-[#0E151B]/90 backdrop-blur-md text-[var(--text-primary)] hover:border-[var(--accent-sport)] flex items-center justify-center cursor-pointer"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleZoomOut}
                  aria-label="Alejar mapa"
                  className="min-h-[44px] min-w-[44px] rounded-xl border border-white/10 bg-[#0E151B]/90 backdrop-blur-md text-[var(--text-primary)] hover:border-[var(--accent-sport)] flex items-center justify-center cursor-pointer"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Centrar mapa en LA CANCHA ARENA"
                  className="min-h-[44px] min-w-[44px] rounded-xl border border-white/10 bg-[#0E151B]/90 backdrop-blur-md text-[var(--slot-free-fg)] hover:border-[var(--accent-sport)] flex items-center justify-center cursor-pointer"
                >
                  <LocateFixed className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Etiqueta de pin inferior */}
              <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg border border-white/10 bg-[#0E151B]/90 backdrop-blur-md px-3 py-1.5 text-xs font-mono-code text-[var(--text-primary)] flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[var(--accent-sport)]" aria-hidden="true" />
                <span>{VENUE_INFO.address}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
