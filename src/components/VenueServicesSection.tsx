"use client";

import { CloudRain } from "lucide-react";
import { INCLUDED_ITEMS } from "@/data/mockCourts";

export function VenueServicesSection() {
  const featuredItem = INCLUDED_ITEMS[0];
  const secondaryItems = INCLUDED_ITEMS.slice(1);

  return (
    <section
      id="incluido"
      className="border-t border-white/[0.06] bg-[#0B1116]"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 sm:py-18 lg:px-12 lg:py-22 flex flex-col gap-10">
        {/* Cabecera sin punto final */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <h2
            className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase leading-[1.02] tracking-tight text-[var(--text-primary)] max-w-2xl min-w-0"
            style={{ overflowWrap: "anywhere" }}
          >
            TODO INCLUIDO EN EL VALOR DEL TURNO
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-[var(--text-secondary)] max-w-[46ch]">
            Pagás una única tarifa por la cancha de 7. Pelota, pecheras, duchas
            y cochera no tienen recargo.
          </p>
        </div>

        {/* Bento Grid asimétrico (sin badge repetido "Incluido") */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          {/* Tarjeta principal ancha */}
          <article className="stadium-panel md:col-span-7 rounded-2xl bg-[var(--bg-surface)] p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-[var(--slot-free-fg)] tabular-nums leading-none">
              {featuredItem.stat}
            </div>
            <div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase text-[var(--text-primary)]">
                {featuredItem.title}
              </h3>
              <p className="mt-1.5 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)] max-w-[52ch]">
                {featuredItem.detail}
              </p>
            </div>
          </article>

          {/* Tarjeta derecha superior */}
          <article className="stadium-panel md:col-span-5 rounded-2xl bg-[var(--bg-surface)] p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-[var(--text-primary)] tabular-nums leading-none">
              {secondaryItems[0].stat}
            </div>
            <div>
              <h3 className="font-display text-2xl font-bold uppercase text-[var(--text-primary)]">
                {secondaryItems[0].title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {secondaryItems[0].detail}
              </p>
            </div>
          </article>

          {/* Dos tarjetas inferiores asimétricas 6 / 6 */}
          {secondaryItems.slice(1).map((item) => (
            <article
              key={item.id}
              className="stadium-panel md:col-span-6 rounded-2xl bg-[var(--bg-surface)] p-6 flex flex-col justify-between gap-5"
            >
              <div className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-[var(--text-primary)] tabular-nums leading-none">
                {item.stat}
              </div>
              <div>
                <h3 className="font-display text-xl sm:text-2xl font-bold uppercase text-[var(--text-primary)]">
                  {item.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {item.detail}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Banner horizontal de garantía por lluvia */}
        <aside className="stadium-panel relative overflow-hidden rounded-2xl border-l-4 border-l-[#38BDF8] bg-[#0B1926] px-6 py-6 sm:px-8 sm:py-7">
          <CloudRain
            aria-hidden="true"
            className="pointer-events-none absolute -right-4 top-1/2 h-36 w-36 -translate-y-1/2 text-[#38BDF8] opacity-[0.09]"
          />

          <div className="relative z-10 flex flex-col gap-2 max-w-3xl">
            <span className="font-mono-code text-xs uppercase tracking-wider font-semibold text-[#38BDF8]">
              Garantía climática · Cancha descubierta
            </span>
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold uppercase leading-[1.04] text-[var(--text-primary)]">
              SI LLUEVE, REPROGRAMÁS SIN CARGO HASTA 15 DÍAS
            </h3>
            <p className="text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
              Si la lluvia obliga a suspender el turno antes del inicio, no
              perdés la reserva ni abonás penalidad: te queda crédito libre por
              15 días para tomar otro horario disponible.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
