"use client";

export function PitchFallback() {
  return (
    <div
      className="relative h-full w-full overflow-hidden bg-[var(--bg-canvas)] flex items-center justify-center lg:justify-end lg:pr-12"
      role="img"
      aria-label="Plano nocturno de la cancha de Fútbol 7"
    >
      <svg
        viewBox="0 0 640 380"
        className="h-full w-full max-w-[640px] opacity-90"
        fill="none"
      >
        <defs>
          <pattern
            id="f7-turf-stripes"
            width="44"
            height="380"
            patternUnits="userSpaceOnUse"
          >
            <rect width="22" height="380" fill="#0D3B22" />
            <rect x="22" width="22" height="380" fill="#134C2C" />
          </pattern>
        </defs>

        <rect
          x="36"
          y="42"
          width="568"
          height="296"
          fill="url(#f7-turf-stripes)"
          stroke="#F3F7FA"
          strokeWidth="2.5"
          strokeOpacity="0.88"
        />

        <line
          x1="320"
          y1="42"
          x2="320"
          y2="338"
          stroke="#F3F7FA"
          strokeWidth="2.5"
          strokeOpacity="0.88"
        />
        <circle
          cx="320"
          cy="190"
          r="46"
          stroke="#F3F7FA"
          strokeWidth="2.5"
          strokeOpacity="0.88"
        />
        <circle cx="320" cy="190" r="4.5" fill="#F3F7FA" />

        <rect
          x="36"
          y="112"
          width="76"
          height="156"
          stroke="#F3F7FA"
          strokeWidth="2"
          strokeOpacity="0.85"
        />
        <rect
          x="528"
          y="112"
          width="76"
          height="156"
          stroke="#F3F7FA"
          strokeWidth="2"
          strokeOpacity="0.85"
        />
        <rect
          x="26"
          y="152"
          width="10"
          height="76"
          fill="#16212B"
          stroke="#F3F7FA"
          strokeWidth="2"
        />
        <rect
          x="604"
          y="152"
          width="10"
          height="76"
          fill="#16212B"
          stroke="#F3F7FA"
          strokeWidth="2"
        />

        {[
          [26, 32],
          [614, 32],
          [26, 348],
          [614, 348],
        ].map(([cx, cy], idx) => (
          <circle key={idx} cx={cx} cy={cy} r="5" fill="#F3F7FA" />
        ))}
      </svg>
    </div>
  );
}
