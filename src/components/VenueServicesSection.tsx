"use client";

import { CloudRain } from "lucide-react";
import { INCLUDED_ITEMS } from "@/data/mockCourts";

export function VenueServicesSection() {
  return (
    <section
      id="incluido"
      className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]"
    >
      <div className="mx-auto max-w-[1440px] px-5 py-16 sm:py-20 lg:px-12 lg:py-24">
        {/* Cabecera asimétrica 5/7 */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end pb-10">
          <h2
            className="lg:col-span-6 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase leading-[1.02] tracking-tight text-[var(--text-primary)] min-w-0"
            style={{ overflowWrap: "anywhere" }}
          >
            TODO INCLUIDO EN EL VALOR DEL TURNO.
          </h2>
          <p className="lg:col-span-5 lg:col-start-8 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)] max-w-[48ch]">
            Pagás una sola tarifa por la cancha de 7. No cobramos adicional por
            pelota, pecheras, duchas ni estacionamiento.
          </p>
        </div>

        {/* Lista tabular editorial por hairlines (sin tarjetas ni íconos en cajitas) */}
        <dl className="border-b border-[var(--border-subtle)]">
          {INCLUDED_ITEMS.map((item) => (
            <div
              key={item.id}
              className="border-t border-[var(--border-subtle)] py-6 grid grid-cols-1 gap-2 md:grid-cols-12 md:items-baseline md:gap-6"
            >
              <dt className="md:col-span-4 font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-[var(--text-primary)]">
                {item.title}
              </dt>
              <dd className="md:col-span-6 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)] max-w-[54ch]">
                {item.detail}
              </dd>
              <dd className="md:col-span-2 md:text-right font-mono-code text-xs uppercase tracking-wider text-[var(--slot-free-fg)]">
                {item.tag}
              </dd>
            </div>
          ))}
        </dl>

        {/* Política de lluvia abierta, sin caja roja de error */}
        <div className="mt-14 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-4 flex items-center gap-2.5 text-[var(--slot-alert-fg)]">
            <CloudRain className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="font-mono-code text-xs uppercase tracking-wider font-semibold">
              Política de lluvia · Cancha descubierta
            </span>
          </div>

          <div className="lg:col-span-7 lg:col-start-6 flex flex-col gap-2">
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold uppercase leading-[1.04] text-[var(--text-primary)]">
              Si llueve, reprogramás sin cargo hasta 15 días.
            </h3>
            <p className="text-sm sm:text-base leading-relaxed text-[var(--text-secondary)] max-w-[58ch]">
              Si el clima obliga a suspender el partido antes de empezar, no
              perdés el turno ni pagás penalidad: te queda crédito libre durante
              15 días para elegir otro horario disponible.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
