export function BrandMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Silueta geométrica limpia de media cancha + haz de reflector LED */}
      <path
        d="M5 7V25H27V7"
        stroke="#F3F7FA"
        strokeWidth="2"
        strokeLinecap="square"
      />
      <path d="M5 7H27" stroke="#233240" strokeWidth="1.5" />
      <path
        d="M11 25V20H21V25"
        stroke="#F3F7FA"
        strokeWidth="1.75"
        strokeLinecap="square"
      />
      <path
        d="M11 7A5 5 0 0 0 21 7"
        stroke="#22E56B"
        strokeWidth="2"
      />
      <circle cx="16" cy="14" r="1.6" fill="#22E56B" />
    </svg>
  );
}
