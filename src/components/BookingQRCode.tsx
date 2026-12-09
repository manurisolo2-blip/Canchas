"use client";

import { useMemo } from "react";

interface BookingQRCodeProps {
  code: string;
  size?: number;
}

const GRID_SIZE = 21;

function isFinderCell(r: number, c: number): boolean {
  const inTopLeft = r < 7 && c < 7;
  const inTopRight = r < 7 && c >= GRID_SIZE - 7;
  const inBottomLeft = r >= GRID_SIZE - 7 && c < 7;
  if (!inTopLeft && !inTopRight && !inBottomLeft) return false;

  const localR = inBottomLeft ? r - (GRID_SIZE - 7) : r;
  const localC = inTopRight ? c - (GRID_SIZE - 7) : c;

  if (localR === 0 || localR === 6 || localC === 0 || localC === 6) return true;
  if (localR >= 2 && localR <= 4 && localC >= 2 && localC <= 4) return true;
  return false;
}

function isTimingOrSeparator(r: number, c: number): boolean {
  if (r < 8 && c === 7) return false;
  if (r === 7 && c < 8) return false;
  if (r < 8 && c === GRID_SIZE - 8) return false;
  if (r === 7 && c >= GRID_SIZE - 8) return false;
  if (r >= GRID_SIZE - 8 && c === 7) return false;
  if (r === GRID_SIZE - 8 && c < 8) return false;
  if (r === 6 && c >= 8 && c <= GRID_SIZE - 9) return c % 2 === 0;
  if (c === 6 && r >= 8 && r <= GRID_SIZE - 9) return r % 2 === 0;
  return false;
}

export function BookingQRCode({ code, size = 132 }: BookingQRCodeProps) {
  const cells = useMemo(() => {
    let seed = 2166136261;
    for (let i = 0; i < code.length; i++) {
      seed ^= code.charCodeAt(i);
      seed = Math.imul(seed, 16777619);
    }

    const matrix: boolean[][] = [];
    for (let r = 0; r < GRID_SIZE; r++) {
      const row: boolean[] = [];
      for (let c = 0; c < GRID_SIZE; c++) {
        if (
          (r < 7 && c < 7) ||
          (r < 7 && c >= GRID_SIZE - 7) ||
          (r >= GRID_SIZE - 7 && c < 7)
        ) {
          row.push(isFinderCell(r, c));
        } else if (
          (r < 8 && c === 7) ||
          (r === 7 && c < 8) ||
          (r < 8 && c === GRID_SIZE - 8) ||
          (r === 7 && c >= GRID_SIZE - 8) ||
          (r >= GRID_SIZE - 8 && c === 7) ||
          (r === GRID_SIZE - 8 && c < 8)
        ) {
          row.push(false);
        } else if (
          (r === 6 && c >= 8 && c <= GRID_SIZE - 9) ||
          (c === 6 && r >= 8 && r <= GRID_SIZE - 9)
        ) {
          row.push(isTimingOrSeparator(r, c));
        } else {
          seed ^= r * 31 + c * 17;
          seed = Math.imul(seed, 16777619);
          row.push(((seed >>> 0) % 100) < 48);
        }
      }
      matrix.push(row);
    }
    return matrix;
  }, [code]);

  return (
    <div
      className="inline-flex items-center justify-center rounded-xl border border-[var(--border-ui)] bg-[#F3F7FA] p-2.5"
      role="img"
      aria-label={`Código QR de ingreso para la reserva ${code}`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${GRID_SIZE} ${GRID_SIZE}`}
        shapeRendering="crispEdges"
      >
        <rect width={GRID_SIZE} height={GRID_SIZE} fill="#F3F7FA" />
        {cells.map((row, r) =>
          row.map((filled, c) =>
            filled ? (
              <rect
                key={`${r}-${c}`}
                x={c}
                y={r}
                width={1}
                height={1}
                fill="#070B0E"
              />
            ) : null
          )
        )}
      </svg>
    </div>
  );
}
