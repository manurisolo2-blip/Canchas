"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { CameraPresetId } from "@/data/mockCourts";
import { PitchFallback } from "./PitchFallback";

interface StadiumStageProps {
  cameraPreset: CameraPresetId;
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

export function StadiumStage({ cameraPreset }: StadiumStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [hasWebGL, setHasWebGL] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);
  const [isInView, setIsInView] = useState(true);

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

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full min-h-[340px] bg-[var(--bg-canvas)]"
    >
      {showFallback ? (
        <PitchFallback />
      ) : (
        <DynamicStadiumCanvas
          cameraPreset={cameraPreset}
          isDesktop={isDesktop}
          frameloop={isInView ? "always" : "demand"}
        />
      )}
    </div>
  );
}
