import type { Metadata } from "next";
import {
  Barlow_Condensed,
  IBM_Plex_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { MotionProvider } from "@/components/MotionProvider";
import "./globals.css";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "LA CANCHA ARENA · Fútbol 7 en Río Tercero",
  description:
    "Reservá tu turno en nuestra cancha única de Fútbol 7 en Río Tercero. Sin seña online y con pelota, 14 pecheras, duchas y estacionamiento incluidos.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es-AR"
      className={`${barlowCondensed.variable} ${plusJakartaSans.variable} ${ibmPlexMono.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-full flex flex-col bg-[var(--bg-canvas)] stadium-ambient text-[var(--text-primary)] font-sans selection:bg-[var(--accent-sport)] selection:text-[var(--accent-sport-ink)]">
        {/* Capa fija de grano cinematográfico sutil no interactiva */}
        <svg
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[var(--z-base)] h-full w-full opacity-[0.025]"
        >
          <filter id="estadio-grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.82"
              numOctaves="3"
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#estadio-grain)" />
        </svg>

        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
