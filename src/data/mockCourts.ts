export type CourtId = "cancha-f7";

export type CourtType = "F7";

export type CameraPresetId = "estadio" | "arco" | "cenital";

export type SlotStatus =
  | "libre"
  | "elegido"
  | "reservando"
  | "fijo"
  | "ocupado";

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
  title: string;
  detail: string;
  tag: string;
}

export interface CameraPreset {
  id: CameraPresetId;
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

export interface TimeSlot {
  id: string;
  courtId: CourtId;
  dateISO: string;
  hour: number;
  timeLabel: string;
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
  shortName: string;
  city: string;
  address: string;
  openFrom: string;
  openUntil: string;
  timezone: string;
  mapsUrl: string;
}

export const VENUE_INFO: VenueInfo = {
  name: "LA CANCHA ARENA",
  shortName: "LA CANCHA",
  city: "Río Tercero, Córdoba",
  address: "Av. Savio 1450, Río Tercero, Córdoba",
  openFrom: "14:00",
  openUntil: "00:00",
  timezone: "America/Argentina/Cordoba",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Av.+Savio+1450+Rio+Tercero+Cordoba+Argentina",
};

export const COURT_F7: Court = {
  id: "cancha-f7",
  name: "LA CANCHA ARENA · F7",
  shortLabel: "Fútbol 7 · Césped Sintético FIFA",
  type: "F7",
  surface: "Césped Sintético FIFA",
  covered: false,
  playersCount: 14,
  dimensionsLabel: "42 × 24 m",
  vallePrice: 42000,
  primePrice: 58000,
  lightingLabel: "4 torres LED 600W",
};

export const INCLUDED_ITEMS: IncludedItem[] = [
  {
    id: "kit-juego",
    title: "Pelota y 14 pecheras",
    detail:
      "Pelota N° 5 calibrada y dos juegos de pecheras limpias listos al costado del campo.",
    tag: "Incluido",
  },
  {
    id: "vestuarios",
    title: "Vestuarios y duchas",
    detail:
      "Agua caliente todo el año, lockers individuales y sector de hidratación sin costo extra.",
    tag: "Incluido",
  },
  {
    id: "cochera",
    title: "Estacionamiento iluminado",
    detail:
      "Playa propia sobre Av. Savio con lugar para autos y motos durante todo el turno.",
    tag: "Incluido",
  },
  {
    id: "iluminacion",
    title: "Torres LED de estadio",
    detail:
      "Cuatro reflectores perimetrales de alta potencia sin zonas de sombra hasta las 00:00.",
    tag: "Incluido",
  },
];

export const CAMERA_PRESETS: CameraPreset[] = [
  { id: "estadio", label: "Estadio" },
  { id: "arco", label: "Desde el arco" },
  { id: "cenital", label: "Cenital" },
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

export const INITIAL_FALLBACK_DATE_ISO = "2026-12-08";

function toLocalDateISO(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getTodayLocalDateISO(): string {
  return toLocalDateISO(new Date());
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
        ? "Hoy"
        : isTomorrow
          ? "Mañana"
          : `${dayName} ${dayNumber}`,
      dayName,
      dayNumber,
      monthShort,
      isToday,
      isTomorrow,
    };
  });
}

export function formatDayTitle(day: DayOption): string {
  if (day.isToday) return `Hoy · ${day.dayName} ${day.dayNumber} ${day.monthShort}`;
  if (day.isTomorrow)
    return `Mañana · ${day.dayName} ${day.dayNumber} ${day.monthShort}`;
  return `${day.dayName} ${day.dayNumber} ${day.monthShort}`;
}

export function getBandForHour(hour: number): TimeBand {
  return hour >= 19 ? "prime" : "valle";
}

export function getBaseSlotsForDay(
  dateISO: string,
  dayIndex: number
): TimeSlot[] {
  return HOURS.map((hour) => {
    const band = getBandForHour(hour);
    const price = band === "valle" ? COURT_F7.vallePrice : COURT_F7.primePrice;
    const timeLabel = `${String(hour).padStart(2, "0")}:00`;

    let status: SlotStatus = "libre";

    // Distribución determinística realista para cancha única F7
    if (hour === 21 && dayIndex % 2 === 0) {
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
      timeLabel,
      band,
      price,
      status,
    };
  });
}

export function createDemoBookings(days: DayOption[]): Booking[] {
  const today = days[0];
  const tomorrow = days[1] ?? days[0];
  const primeTotal = COURT_F7.primePrice;
  const perPlayer = Math.ceil(primeTotal / COURT_F7.playersCount);

  return [
    {
      id: "demo-fut-4821",
      code: "#FUT-4821",
      courtId: COURT_F7.id,
      courtName: COURT_F7.name,
      courtType: "F7",
      dateISO: today.dateISO,
      dateLabel: formatDayTitle(today),
      timeLabel: "21:00",
      band: "prime",
      captainName: "Lucas Fernández",
      whatsapp: "+54 9 3571 54-2210",
      email: "lucas.rio3@ejemplo.com",
      totalPrice: primeTotal,
      depositAmount: 0,
      playersCount: COURT_F7.playersCount,
      perPlayerPrice: perPlayer,
      createdAt: "2026-12-08T18:10:00-03:00",
      status: "confirmada",
    },
    {
      id: "demo-fut-5190",
      code: "#FUT-5190",
      courtId: COURT_F7.id,
      courtName: COURT_F7.name,
      courtType: "F7",
      dateISO: tomorrow.dateISO,
      dateLabel: formatDayTitle(tomorrow),
      timeLabel: "20:00",
      band: "prime",
      captainName: "Martín Pereyra",
      whatsapp: "+54 9 3571 61-8842",
      totalPrice: primeTotal,
      depositAmount: 0,
      playersCount: COURT_F7.playersCount,
      perPlayerPrice: perPlayer,
      createdAt: "2026-12-08T19:05:00-03:00",
      status: "confirmada",
    },
  ];
}
