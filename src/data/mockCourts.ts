export type CourtId = "cancha-f7";

export type CourtType = "F7";

export type CameraPresetId = "estadio" | "arco" | "cenital";

export type LightingMode = "afternoon" | "night";

export type SlotStatus =
  | "libre"
  | "elegido"
  | "reservando"
  | "fijo"
  | "ocupado"
  | "pasado";

export type TimeBand = "valle" | "prime";

export interface Court {
  id: CourtId;
  name: string;
  shortLabel: string;
  type: CourtType;
  surface: string;
  covered: boolean;
  playersCount: number;
  dimensionsLabel: string;
  vallePrice: number;
  primePrice: number;
  lightingLabel: string;
}

export interface IncludedItem {
  id: string;
  stat: string;
  title: string;
  detail: string;
  featured?: boolean;
}

export interface CameraPreset {
  id: CameraPresetId;
  code: string;
  label: string;
}

export interface DayOption {
  dateISO: string;
  shortLabel: string;
  dayName: string;
  dayNumber: string;
  monthShort: string;
  isToday: boolean;
  isTomorrow: boolean;
}

export interface CordobaNowParts {
  dateISO: string;
  hour: number;
  minute: number;
  isOpen: boolean;
}

export interface TimeSlot {
  id: string;
  courtId: CourtId;
  dateISO: string;
  hour: number;
  timeLabel: string;
  rangeLabel: string;
  band: TimeBand;
  price: number;
  status: SlotStatus;
}

export interface Booking {
  id: string;
  code: string;
  courtId: CourtId;
  courtName: string;
  courtType: CourtType;
  dateISO: string;
  dateLabel: string;
  timeLabel: string;
  rangeLabel: string;
  band: TimeBand;
  captainName: string;
  whatsapp: string;
  email?: string;
  totalPrice: number;
  depositAmount: number;
  playersCount: number;
  perPlayerPrice: number;
  createdAt: string;
  status: "confirmada";
}

export interface VenueInfo {
  name: string;
  city: string;
  address: string;
  openFrom: string;
  openUntil: string;
  timezone: string;
  mapsUrl: string;
  mapsEmbedUrl: string;
  instagramUrl: string;
  whatsappContactUrl: string;
}

export const VENUE_INFO: VenueInfo = {
  name: "LA CANCHA ARENA",
  city: "Río Tercero, Córdoba",
  address: "Av. Savio 1450, Río Tercero, Córdoba",
  openFrom: "14:00",
  openUntil: "00:00",
  timezone: "America/Argentina/Cordoba",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Av.+Savio+1450+Rio+Tercero+Cordoba+Argentina",
  mapsEmbedUrl:
    "https://www.openstreetmap.org/export/embed.html?bbox=-64.1290%2C-32.1815%2C-64.1010%2C-32.1645&layer=mapnik&marker=-32.1730%2C-64.1150",
  instagramUrl: "https://instagram.com/lacanchaarena.rio3",
  whatsappContactUrl:
    "https://wa.me/5493571540000?text=Hola%2C%20consulto%20por%20turnos%20o%20clima%20en%20LA%20CANCHA%20ARENA.",
};

export const COURT_F7: Court = {
  id: "cancha-f7",
  name: "LA CANCHA ARENA",
  shortLabel: "Fútbol 7 · Césped Sintético FIFA",
  type: "F7",
  surface: "Césped Sintético FIFA",
  covered: false,
  playersCount: 14,
  dimensionsLabel: "42 × 24 m",
  vallePrice: 42000,
  primePrice: 56000,
  lightingLabel: "4 torres LED 600W",
};

export const INCLUDED_ITEMS: IncludedItem[] = [
  {
    id: "iluminacion",
    stat: "4 torres LED · 0% sombra",
    title: "Torres LED de estadio",
    detail:
      "Iluminación perimetral uniforme de alta potencia sobre todo el campo hasta las 00:00.",
    featured: true,
  },
  {
    id: "kit-juego",
    stat: "N° 5 + 14 pecheras",
    title: "Pelota y pecheras",
    detail:
      "Pelota calibrada y dos juegos de pecheras limpias listos al costado del campo.",
  },
  {
    id: "vestuarios",
    stat: "Agua caliente 365 días",
    title: "Vestuarios y duchas",
    detail:
      "Duchas con agua caliente todo el año, lockers individuales y sector de hidratación.",
  },
  {
    id: "cochera",
    stat: "Playa sobre Av. Savio",
    title: "Estacionamiento propio",
    detail:
      "Cochera iluminada dentro del predio para autos y motos durante todo el partido.",
  },
];

export const CAMERA_PRESETS: CameraPreset[] = [
  { id: "estadio", code: "CAM 1", label: "Estadio" },
  { id: "arco", code: "CAM 2", label: "Arco" },
  { id: "cenital", code: "CAM 3", label: "Cenital" },
];

export const VALLE_HOURS = [14, 15, 16, 17, 18] as const;
export const PRIME_HOURS = [19, 20, 21, 22, 23] as const;
export const HOURS = [...VALLE_HOURS, ...PRIME_HOURS] as const;

const DAY_NAMES_SHORT = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const MONTH_NAMES_SHORT = [
  "Ene",
  "Feb",
  "Mar",
  "Abr",
  "May",
  "Jun",
  "Jul",
  "Ago",
  "Sep",
  "Oct",
  "Nov",
  "Dic",
];

export const INITIAL_FALLBACK_DATE_ISO = "2026-12-09";

function toLocalDateISO(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Lee fecha y hora actuales en America/Argentina/Cordoba (invocar en cliente).
 */
export function getCordobaNowParts(now: Date = new Date()): CordobaNowParts {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: VENUE_INFO.timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  const parts = formatter.formatToParts(now);
  const getPart = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "00";

  const year = getPart("year");
  const month = getPart("month");
  const day = getPart("day");
  const rawHour = Number(getPart("hour"));
  const hour = rawHour === 24 ? 0 : rawHour;
  const minute = Number(getPart("minute"));

  return {
    dateISO: `${year}-${month}-${day}`,
    hour,
    minute,
    isOpen: hour >= 14 && hour <= 23,
  };
}

export function getNext7Days(
  baseDateISO: string = INITIAL_FALLBACK_DATE_ISO
): DayOption[] {
  const [y, m, d] = baseDateISO.split("-").map(Number);
  const start = new Date(y, m - 1, d);

  return Array.from({ length: 7 }, (_, index) => {
    const dt = new Date(start);
    dt.setDate(start.getDate() + index);
    const dayName = DAY_NAMES_SHORT[dt.getDay()];
    const dayNumber = String(dt.getDate()).padStart(2, "0");
    const monthShort = MONTH_NAMES_SHORT[dt.getMonth()];
    const isToday = index === 0;
    const isTomorrow = index === 1;

    return {
      dateISO: toLocalDateISO(dt),
      shortLabel: isToday
        ? `Hoy · ${dayNumber} ${monthShort}`
        : isTomorrow
          ? `Mañana · ${dayNumber} ${monthShort}`
          : `${dayName} · ${dayNumber} ${monthShort}`,
      dayName,
      dayNumber,
      monthShort,
      isToday,
      isTomorrow,
    };
  });
}

export function formatDayTitle(day: DayOption): string {
  if (day.isToday) return `Hoy · ${day.dayNumber} ${day.monthShort}`;
  if (day.isTomorrow) return `Mañana · ${day.dayNumber} ${day.monthShort}`;
  return `${day.dayName} · ${day.dayNumber} ${day.monthShort}`;
}

export function getBandForHour(hour: number): TimeBand {
  return hour >= 19 ? "prime" : "valle";
}

export function getBaseSlotsForDay(
  dateISO: string,
  dayIndex: number,
  currentCordobaHour: number | null = null
): TimeSlot[] {
  return HOURS.map((hour) => {
    const band = getBandForHour(hour);
    const price = band === "valle" ? COURT_F7.vallePrice : COURT_F7.primePrice;
    const startLabel = `${String(hour).padStart(2, "0")}:00`;
    const endHour = hour + 1 === 24 ? "00" : String(hour + 1).padStart(2, "0");
    const rangeLabel = `${startLabel}–${endHour}:00`;

    let status: SlotStatus = "libre";

    if (
      dayIndex === 0 &&
      currentCordobaHour !== null &&
      hour <= currentCordobaHour
    ) {
      status = "pasado";
    } else if (hour === 21 && dayIndex % 2 === 0) {
      status = "fijo";
    } else if (
      (dayIndex === 0 && hour === 22) ||
      (dayIndex % 2 === 1 && hour === 19) ||
      (dayIndex % 3 === 0 && hour === 17)
    ) {
      status = "ocupado";
    } else if (dayIndex === 0 && hour === 19) {
      status = "reservando";
    }

    return {
      id: `${COURT_F7.id}_${dateISO}_${hour}`,
      courtId: COURT_F7.id,
      dateISO,
      hour,
      timeLabel: startLabel,
      rangeLabel,
      band,
      price,
      status,
    };
  });
}
