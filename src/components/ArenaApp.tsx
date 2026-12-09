"use client";

import { useEffect, useMemo, useState } from "react";
import {
  COURT_F7,
  INITIAL_FALLBACK_DATE_ISO,
  createDemoBookings,
  formatDayTitle,
  getBaseSlotsForDay,
  getNext7Days,
  getTodayLocalDateISO,
  type Booking,
  type CameraPresetId,
  type DayOption,
  type TimeSlot,
} from "@/data/mockCourts";
import {
  generateBookingCode,
  loadStoredBookings,
  saveStoredBookings,
} from "@/lib/bookingUtils";
import { Navbar } from "./Navbar";
import { HeroSection } from "./HeroSection";
import { BookingEngine } from "./BookingEngine";
import { CheckoutDrawer } from "./CheckoutDrawer";
import { MyBookingsModal } from "./MyBookingsModal";
import { VenueServicesSection } from "./VenueServicesSection";
import { Footer } from "./Footer";

export function ArenaApp() {
  const [days, setDays] = useState<DayOption[]>(() =>
    getNext7Days(INITIAL_FALLBACK_DATE_ISO)
  );
  const [bookings, setBookings] = useState<Booking[]>(() =>
    createDemoBookings(getNext7Days(INITIAL_FALLBACK_DATE_ISO))
  );
  const [hasHydratedStorage, setHasHydratedStorage] = useState(false);

  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>("estadio");

  // Estado de checkout
  const [checkoutSlot, setCheckoutSlot] = useState<TimeSlot | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  // Estado modal Mis Reservas
  const [isMyBookingsOpen, setIsMyBookingsOpen] = useState(false);

  useEffect(() => {
    const liveDays = getNext7Days(getTodayLocalDateISO());
    setDays(liveDays);
    const loaded = loadStoredBookings(createDemoBookings(liveDays));
    setBookings(loaded);
    setHasHydratedStorage(true);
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

  const slotsForSelectedDay = useMemo(() => {
    const base = getBaseSlotsForDay(activeDay.dateISO, selectedDayIndex);
    return base.map((slot) => {
      if (bookedKeys.has(`${slot.dateISO}_${slot.timeLabel}`)) {
        return { ...slot, status: "ocupado" as const };
      }
      return slot;
    });
  }, [activeDay.dateISO, selectedDayIndex, bookedKeys]);

  const freeCountByDay = useMemo(() => {
    return days.map((day, idx) => {
      const daySlots = getBaseSlotsForDay(day.dateISO, idx);
      return daySlots.filter(
        (s) =>
          s.status === "libre" && !bookedKeys.has(`${s.dateISO}_${s.timeLabel}`)
      ).length;
    });
  }, [days, bookedKeys]);

  const nextAvailableToday = useMemo(() => {
    const today = days[0];
    const todaySlots = getBaseSlotsForDay(today.dateISO, 0).map((slot) =>
      bookedKeys.has(`${slot.dateISO}_${slot.timeLabel}`)
        ? { ...slot, status: "ocupado" as const }
        : slot
    );
    return todaySlots.find((s) => s.status === "libre") ?? null;
  }, [days, bookedKeys]);

  const handleJumpToSlots = () => {
    const el = document.getElementById("turnos");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleSelectSlot = (slot: TimeSlot) => {
    setCheckoutSlot(slot);
    setConfirmedBooking(null);
    setIsCheckoutOpen(true);
  };

  const handleQuickBookToday = (slot: TimeSlot) => {
    setSelectedDayIndex(0);
    setCheckoutSlot(slot);
    setConfirmedBooking(null);
    setIsCheckoutOpen(true);
  };

  const handleConfirmBooking = (payload: {
    captainName: string;
    whatsapp: string;
    email?: string;
  }) => {
    if (!checkoutSlot) return;

    const bookingDay =
      days.find((d) => d.dateISO === checkoutSlot.dateISO) ?? activeDay;

    const totalPrice = checkoutSlot.price;
    const perPlayerPrice = Math.ceil(totalPrice / COURT_F7.playersCount);

    const newBooking: Booking = {
      id: `bk-${Date.now()}`,
      code: generateBookingCode(bookings),
      courtId: COURT_F7.id,
      courtName: COURT_F7.name,
      courtType: "F7",
      dateISO: checkoutSlot.dateISO,
      dateLabel: formatDayTitle(bookingDay),
      timeLabel: checkoutSlot.timeLabel,
      band: checkoutSlot.band,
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
    setCheckoutSlot(null);
  };

  const handleCancelBooking = (bookingId: string) => {
    setBookings((prev) => prev.filter((b) => b.id !== bookingId));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Navbar
        bookingsCount={bookings.length}
        onOpenMyBookings={() => setIsMyBookingsOpen(true)}
      />

      <main className="flex-1">
        <HeroSection
          cameraPreset={cameraPreset}
          onChangeCameraPreset={setCameraPreset}
          nextAvailableSlot={nextAvailableToday}
          onJumpToSlots={handleJumpToSlots}
          onQuickBookSlot={handleQuickBookToday}
        />

        <BookingEngine
          days={days}
          selectedDayIndex={selectedDayIndex}
          onSelectDay={setSelectedDayIndex}
          slots={slotsForSelectedDay}
          freeCountByDay={freeCountByDay}
          selectedSlotId={
            isCheckoutOpen && !confirmedBooking
              ? checkoutSlot?.id ?? null
              : null
          }
          onSelectSlot={handleSelectSlot}
        />

        <VenueServicesSection />
      </main>

      <Footer onOpenMyBookings={() => setIsMyBookingsOpen(true)} />

      <CheckoutDrawer
        isOpen={isCheckoutOpen}
        slot={checkoutSlot}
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
