"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import {
  COURT_F7,
  INITIAL_FALLBACK_DATE_ISO,
  formatDayTitle,
  getBaseSlotsForDay,
  getCordobaNowParts,
  getNext7Days,
  type Booking,
  type CameraPresetId,
  type CordobaNowParts,
  type DayOption,
  type LightingMode,
  type TimeSlot,
} from "@/data/mockCourts";
import {
  formatARS,
  generateBookingCode,
  loadStoredBookings,
  saveStoredBookings,
} from "@/lib/bookingUtils";
import { Navbar } from "./Navbar";
import { HeroSection } from "./HeroSection";
import { BookingEngine } from "./BookingEngine";
import { VenueServicesSection } from "./VenueServicesSection";
import { LocationSection } from "./LocationSection";
import { CheckoutDrawer } from "./CheckoutDrawer";
import { MyBookingsModal } from "./MyBookingsModal";
import { Footer } from "./Footer";

export function ArenaApp() {
  const [days, setDays] = useState<DayOption[]>(() =>
    getNext7Days(INITIAL_FALLBACK_DATE_ISO)
  );
  const [cordobaNow, setCordobaNow] = useState<CordobaNowParts | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [hasHydratedStorage, setHasHydratedStorage] = useState(false);

  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>("estadio");
  const [lightingMode, setLightingMode] = useState<LightingMode>("night");

  // Turno pre-seleccionado para barra inferior móvil y checkout
  const [pendingSlot, setPendingSlot] = useState<TimeSlot | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);

  // Modal Mis Reservas
  const [isMyBookingsOpen, setIsMyBookingsOpen] = useState(false);

  useEffect(() => {
    const syncClock = () => {
      const nowParts = getCordobaNowParts();
      setCordobaNow(nowParts);
      setDays(getNext7Days(nowParts.dateISO));
    };

    syncClock();
    const loaded = loadStoredBookings();
    setBookings(loaded);
    setHasHydratedStorage(true);

    const interval = window.setInterval(syncClock, 60_000);

    const mobileMq = window.matchMedia("(max-width: 639px)");
    setIsMobileViewport(mobileMq.matches);
    const onMobileChange = (e: MediaQueryListEvent) =>
      setIsMobileViewport(e.matches);
    mobileMq.addEventListener("change", onMobileChange);

    return () => {
      window.clearInterval(interval);
      mobileMq.removeEventListener("change", onMobileChange);
    };
  }, []);

  useEffect(() => {
    if (!hasHydratedStorage) return;
    saveStoredBookings(bookings);
  }, [bookings, hasHydratedStorage]);

  const activeDay = days[selectedDayIndex] ?? days[0];

  const bookedKeys = useMemo(
    () => new Set(bookings.map((b) => `${b.dateISO}_${b.timeLabel}`)),
    [bookings]
  );

  const currentCordobaHour = cordobaNow ? cordobaNow.hour : null;

  const slotsByDay = useMemo(() => {
    return days.map((day, idx) => {
      const base = getBaseSlotsForDay(day.dateISO, idx, currentCordobaHour);
      return base.map((slot) =>
        bookedKeys.has(`${slot.dateISO}_${slot.timeLabel}`)
          ? { ...slot, status: "ocupado" as const }
          : slot
      );
    });
  }, [days, currentCordobaHour, bookedKeys]);

  const slotsForSelectedDay = slotsByDay[selectedDayIndex] ?? [];

  const freeCountByDay = useMemo(
    () =>
      slotsByDay.map(
        (daySlots) => daySlots.filter((s) => s.status === "libre").length
      ),
    [slotsByDay]
  );

  const hasFixedInWeek = useMemo(
    () =>
      slotsByDay.some((daySlots) =>
        daySlots.some((slot) => slot.status === "fijo")
      ),
    [slotsByDay]
  );

  // Calcula siempre el próximo turno futuro disponible real
  const nextAvailable = useMemo(() => {
    for (let i = 0; i < slotsByDay.length; i++) {
      const found = slotsByDay[i].find((s) => s.status === "libre");
      if (found) {
        return { slot: found, day: days[i], dayIndex: i };
      }
    }
    return null;
  }, [slotsByDay, days]);

  const handleJumpToSlots = () => {
    const el = document.getElementById("turnos");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleSelectSlot = (slot: TimeSlot) => {
    setLightingMode(slot.band === "valle" ? "afternoon" : "night");
    setPendingSlot(slot);
    setConfirmedBooking(null);

    // En móvil muestra barra fija inferior al alcance del pulgar (y abre al tocar de nuevo o desde la barra); en desktop abre directo
    if (!isMobileViewport || pendingSlot?.id === slot.id) {
      setIsCheckoutOpen(true);
    }
  };

  const handleQuickBookNext = () => {
    if (!nextAvailable) return;
    setSelectedDayIndex(nextAvailable.dayIndex);
    setLightingMode(
      nextAvailable.slot.band === "valle" ? "afternoon" : "night"
    );
    setPendingSlot(nextAvailable.slot);
    setConfirmedBooking(null);
    setIsCheckoutOpen(true);
  };

  const handleConfirmBooking = (payload: {
    captainName: string;
    whatsapp: string;
    email?: string;
  }) => {
    if (!pendingSlot) return;

    const bookingDay =
      days.find((d) => d.dateISO === pendingSlot.dateISO) ?? activeDay;
    const totalPrice = pendingSlot.price;
    const perPlayerPrice = Math.ceil(totalPrice / COURT_F7.playersCount);

    const newBooking: Booking = {
      id: `bk-${Date.now()}`,
      code: generateBookingCode(bookings),
      courtId: COURT_F7.id,
      courtName: COURT_F7.name,
      courtType: "F7",
      dateISO: pendingSlot.dateISO,
      dateLabel: formatDayTitle(bookingDay),
      timeLabel: pendingSlot.timeLabel,
      rangeLabel: pendingSlot.rangeLabel,
      band: pendingSlot.band,
      captainName: payload.captainName,
      whatsapp: payload.whatsapp,
      email: payload.email,
      totalPrice,
      depositAmount: 0,
      playersCount: COURT_F7.playersCount,
      perPlayerPrice,
      createdAt: new Date().toISOString(),
      status: "confirmada",
    };

    setBookings((prev) => [newBooking, ...prev]);
    setConfirmedBooking(newBooking);
  };

  const handleCloseCheckout = () => {
    setIsCheckoutOpen(false);
    setConfirmedBooking(null);
    setPendingSlot(null);
  };

  const handleCancelBooking = (bookingId: string) => {
    setBookings((prev) => prev.filter((b) => b.id !== bookingId));
  };

  const showMobileThumbBar =
    Boolean(pendingSlot) && !isCheckoutOpen && !confirmedBooking;

  const mobileBarPerPlayer = pendingSlot
    ? Math.ceil(pendingSlot.price / COURT_F7.playersCount)
    : 0;

  return (
    <div
      className={`min-h-screen flex flex-col bg-transparent text-[var(--text-primary)] ${
        showMobileThumbBar ? "pb-24 sm:pb-0" : ""
      }`}
    >
      <Navbar
        bookingsCount={bookings.length}
        isOpenNow={cordobaNow ? cordobaNow.isOpen : true}
        onOpenMyBookings={() => setIsMyBookingsOpen(true)}
      />

      <main className="relative z-10 flex-1">
        <HeroSection
          cameraPreset={cameraPreset}
          lightingMode={lightingMode}
          onChangeCameraPreset={setCameraPreset}
          nextAvailable={nextAvailable}
          onJumpToSlots={handleJumpToSlots}
          onQuickBookNext={handleQuickBookNext}
        />

        <BookingEngine
          days={days}
          selectedDayIndex={selectedDayIndex}
          onSelectDay={(idx) => {
            setSelectedDayIndex(idx);
            setPendingSlot(null);
          }}
          slots={slotsForSelectedDay}
          freeCountByDay={freeCountByDay}
          hasFixedInWeek={hasFixedInWeek}
          selectedSlotId={pendingSlot?.id ?? null}
          onSelectSlot={handleSelectSlot}
          onHoverLightingMode={setLightingMode}
        />

        <VenueServicesSection />

        <LocationSection />
      </main>

      <Footer onOpenMyBookings={() => setIsMyBookingsOpen(true)} />

      {/* Barra fija inferior en móvil al elegir un turno libre */}
      {showMobileThumbBar && pendingSlot ? (
        <div className="sm:hidden fixed inset-x-0 bottom-0 z-[var(--z-sticky)] border-t border-white/10 bg-[#0E151B]/95 backdrop-blur-md px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="font-mono-code text-xs uppercase text-[var(--slot-free-fg)] tabular-nums">
                {pendingSlot.rangeLabel} hs · {formatDayTitle(activeDay)}
              </div>
              <div className="text-sm font-bold text-[var(--text-primary)] tabular-nums">
                {formatARS(pendingSlot.price)}{" "}
                <span className="text-xs font-medium text-[var(--text-secondary)]">
                  ({formatARS(mobileBarPerPlayer)} c/u)
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsCheckoutOpen(true)}
              className="min-h-[48px] shrink-0 rounded-xl bg-[var(--accent-sport)] hover:bg-[var(--accent-sport-hover)] text-[var(--accent-sport-ink)] font-display text-lg font-extrabold uppercase tracking-wide px-5 py-2.5 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>Continuar</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}

      <CheckoutDrawer
        isOpen={isCheckoutOpen}
        slot={pendingSlot}
        dateLabel={formatDayTitle(activeDay)}
        confirmedBooking={confirmedBooking}
        onClose={handleCloseCheckout}
        onConfirmBooking={handleConfirmBooking}
      />

      <MyBookingsModal
        isOpen={isMyBookingsOpen}
        bookings={bookings}
        onClose={() => setIsMyBookingsOpen(false)}
        onCancelBooking={handleCancelBooking}
      />
    </div>
  );
}
