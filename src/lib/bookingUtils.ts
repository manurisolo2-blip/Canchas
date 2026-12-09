import { VENUE_INFO, type Booking } from "@/data/mockCourts";

const STORAGE_KEY = "la-cancha-arena:f7-bookings:v2";

export function formatARS(amount: number): string {
  const rounded = Math.round(amount);
  const formatted = rounded.toLocaleString("es-AR");
  return `$ ${formatted}`;
}

export function formatWhatsAppInput(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";

  let local = digits;
  if (local.startsWith("549")) {
    local = local.slice(3);
  } else if (local.startsWith("54")) {
    local = local.slice(2);
  }
  if (local.startsWith("0")) {
    local = local.slice(1);
  }

  local = local.slice(0, 10);

  if (!local) return "+54 9 ";
  if (local.length <= 4) {
    return `+54 9 ${local}`;
  }
  if (local.length <= 6) {
    return `+54 9 ${local.slice(0, 4)} ${local.slice(4)}`;
  }
  return `+54 9 ${local.slice(0, 4)} ${local.slice(4, 6)}-${local.slice(6)}`;
}

export function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, "");
}

export function isValidWhatsApp(phone: string): boolean {
  const digits = normalizePhone(phone);
  return digits.length >= 10;
}

export function generateBookingCode(existing: Booking[]): string {
  const used = new Set(existing.map((b) => b.code.toUpperCase()));
  for (let i = 0; i < 40; i++) {
    const num = Math.floor(1000 + Math.random() * 9000);
    const candidate = `#FUT-${num}`;
    if (!used.has(candidate)) return candidate;
  }
  return `#FUT-${String(Date.now()).slice(-4)}`;
}

export function buildWhatsAppShareUrl(booking: Booking): string {
  const lines = [
    `*CONVOCATORIA F7 — ${VENUE_INFO.name}*`,
    `Cancha: Fútbol 7 (42 × 24 m · Césped FIFA)`,
    `Día: ${booking.dateLabel}`,
    `Hora: ${booking.timeLabel} hs (llegar 10 min antes)`,
    `Lugar: ${VENUE_INFO.address}`,
    `Código de ingreso: ${booking.code}`,
    `Incluye: Pelota, 14 pecheras, vestuarios con duchas y cochera`,
    `Valor total: ${formatARS(booking.totalPrice)} (Sin seña, se abona al llegar)`,
    `Por jugador (÷ ${booking.playersCount}): ${formatARS(booking.perPlayerPrice)} c/u`,
  ];

  return `https://wa.me/?text=${encodeURIComponent(lines.join("\n"))}`;
}

export function buildGoogleCalendarUrl(booking: Booking): string {
  const [year, month, day] = booking.dateISO.split("-");
  const [hourStr, minStr] = booking.timeLabel.split(":");
  const startHour = Number(hourStr);
  const endHour = startHour + 1;

  const pad2 = (n: number) => String(n).padStart(2, "0");

  let endYear = year;
  let endMonth = month;
  let endDay = day;
  let finalEndHour = endHour;

  if (endHour >= 24) {
    const next = new Date(Number(year), Number(month) - 1, Number(day) + 1);
    endYear = String(next.getFullYear());
    endMonth = pad2(next.getMonth() + 1);
    endDay = pad2(next.getDate());
    finalEndHour = endHour - 24;
  }

  const startStamp = `${year}${month}${day}T${pad2(startHour)}${minStr}00`;
  const endStamp = `${endYear}${endMonth}${endDay}T${pad2(finalEndHour)}${minStr}00`;

  const details = [
    `Código de ingreso: ${booking.code}`,
    `Capitán: ${booking.captainName}`,
    `Todo incluido: pelota, 14 pecheras, duchas y cochera`,
    `Valor en cancha: ${formatARS(booking.totalPrice)} (Sin seña)`,
    `Por jugador (÷ ${booking.playersCount}): ${formatARS(booking.perPlayerPrice)}`,
  ].join("\n");

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `Partido F7 · ${VENUE_INFO.name}`,
    dates: `${startStamp}/${endStamp}`,
    location: VENUE_INFO.address,
    details,
    ctz: VENUE_INFO.timezone,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function loadStoredBookings(demoBookings: Booking[]): Booking[] {
  if (typeof window === "undefined") return demoBookings;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(demoBookings));
      return demoBookings;
    }
    const parsed = JSON.parse(raw) as Booking[];
    if (!Array.isArray(parsed)) return demoBookings;
    return parsed;
  } catch {
    return demoBookings;
  }
}

export function saveStoredBookings(bookings: Booking[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  } catch {
    // Silenciar errores de almacenamiento en modo privado
  }
}
