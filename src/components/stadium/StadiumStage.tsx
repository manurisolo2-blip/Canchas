"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Hand, Rotate3D } from "lucide-react";
import {
  CAMERA_PRESETS,
  type CameraPresetId,
  type LightingMode,
} from "@/data/mockCourts";
import { PitchFallback } from "./PitchFallback";

interface StadiumStageProps {
  cameraPreset: CameraPresetId;
  lightingMode: LightingMode;
  onChangeCameraPreset: (preset: CameraPresetId) => void;
}

const DynamicStadiumCanvas = dynamic(
  () => import("./StadiumCanvas").then((mod) => mod.StadiumCanvas),
  { ssr: false, loading: () => <PitchFallback /> }
);

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl");
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function StadiumStage({
  cameraPreset,
  lightingMode,
  onChangeCameraPreset,
}: StadiumStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [hasWebGL, setHasWebGL] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);
  const [isInView, setIsInView] = useState(true);
  const [mobileInteractive, setMobileInteractive] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    setHasWebGL(detectWebGLSupport());

    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(motionMq.matches);
    const onMotionChange = (e: MediaQueryListEvent) =>
      setReducedMotion(e.matches);
    motionMq.addEventListener("change", onMotionChange);

    const desktopMq = window.matchMedia("(min-width: 1024px)");
    setIsDesktop(desktopMq.matches);
    const onDesktopChange = (e: MediaQueryListEvent) =>
      setIsDesktop(e.matches);
    desktopMq.addEventListener("change", onDesktopChange);

    return () => {
      motionMq.removeEventListener("change", onMotionChange);
      desktopMq.removeEventListener("change", onDesktopChange);
    };
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const showFallback = !isMounted || !hasWebGL || reducedMotion;
  const isInteractive = isDesktop || mobileInteractive;

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full min-h-[290px] bg-[var(--bg-canvas)]"
    >
      {/* Glow radial esmeralda/atardecer detrás del campo para fundir sin costuras */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          backgroundImage:
            lightingMode === "afternoon"
              ? "radial-gradient(52% 52% at 64% 48%, rgba(251, 191, 36, 0.12), transparent 72%)"
              : "radial-gradient(52% 52% at 64% 48%, rgba(16, 185, 84, 0.14), transparent 72%)",
        }}
      />

      <div
        className={`relative h-full w-full ${
          isInteractive ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        {showFallback ? (
          <PitchFallback lightingMode={lightingMode} />
        ) : (
          <DynamicStadiumCanvas
            cameraPreset={cameraPreset}
            lightingMode={lightingMode}
            isDesktop={isDesktop}
            isInteractive={isInteractive}
            reducedMotion={reducedMotion}
            frameloop={isInView ? "always" : "demand"}
            onFirstInteract={() => setHasInteracted(true)}
          />
        )}
      </div>

      {/* Toggle táctil en móvil para no secuestrar el scroll vertical */}
      {!showFallback && !isDesktop ? (
        <button
          type="button"
          onClick={() => {
            setMobileInteractive((prev) => !prev);
            setHasInteracted(true);
          }}
          aria-pressed={mobileInteractive}
          className="absolute bottom-3 right-3 z-20 min-h-[44px] rounded-full border border-white/15 bg-[#0E151B]/80 backdrop-blur-md px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <Hand className="h-3.5 w-3.5 text-[var(--slot-free-fg)]" aria-hidden="true" />
          <span>{mobileInteractive ? "Soltar 3D" : "Interactuar 3D"}</span>
        </button>
      ) : null}

      {/* HUD de cámaras estilo transmisión deportiva en desktop */}
      {!showFallback ? (
        <div className="hidden lg:flex items-center gap-3 absolute bottom-6 right-12 z-20">
          <span
            className={`pointer-events-none inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] transition-opacity duration-300 whitespace-nowrap ${
              hasInteracted ? "opacity-0" : "opacity-100"
            }`}
          >
            <Rotate3D className="h-3.5 w-3.5 text-[var(--slot-free-fg)]" aria-hidden="true" />
            <span>Arrastrá para rotar</span>
          </span>

          <div
            role="group"
            aria-label="Cámaras de transmisión 3D"
            className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#0E151B]/72 backdrop-blur-md p-1"
            style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.08)" }}
          >
            {CAMERA_PRESETS.map((preset) => {
              const active = cameraPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    onChangeCameraPreset(preset.id);
                    setHasInteracted(true);
                  }}
                  aria-pressed={active}
                  className={`min-h-[44px] rounded-full px-3.5 py-1.5 text-xs font-mono-code uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap leading-none ${
                    active
                      ? "bg-[var(--accent-sport)] text-[var(--accent-sport-ink)] font-bold"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {preset.code} · {preset.label}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
