import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Calendar,
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
  Tag,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BRAND_LOGO_URL,
  PROMO_OFFERS,
  estimateDistanceKm,
} from '../data/fleetData';
import { Booking, RoutePreset, TripType, Vehicle } from '../types/cab';
import { LocationInput } from './LocationInput';
import {
  MURUGAN_FLYING_URL,
  MuruganConfirmedCrest,
  MuruganFlightOverlay,
} from './MuruganFlightAnimation';
import {
  playPeacockDoubleCall,
  stopPeacockDoubleCall,
} from '../utils/peacockSound';

interface BookingModalProps {
  isOpen: boolean;
  vehicles: Vehicle[];
  initialVehicle: Vehicle;
  initialTripType: TripType;
  initialPreset?: RoutePreset | null;
  initialPromoCode?: string;
  onClose: () => void;
  onBookingConfirmed: (booking: Booking) => void;
  onViewHistory: () => void;
}

const DRIVERS = [
  { name: 'Karthikeyan R.', rating: 4.9, phone: '+91 98402 41920', plate: 'TN 09 SM 4821' },
  { name: 'Senthil Murugan', rating: 5.0, phone: '+91 94431 78210', plate: 'TN 58 SM 9012' },
  { name: 'Prakash Natarajan', rating: 4.9, phone: '+91 97890 61204', plate: 'TN 37 SM 3319' },
  { name: 'Velmurugan S.', rating: 4.8, phone: '+91 98942 50318', plate: 'TN 01 SM 7742' },
];

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  vehicles,
  initialVehicle,
  initialTripType,
  initialPreset,
  initialPromoCode = '',
  onClose,
  onBookingConfirmed,
  onViewHistory,
}) => {
  const [selectedVehicleId, setSelectedVehicleId] = useState(initialVehicle.id);
  const [tripType, setTripType] = useState<TripType>(initialTripType);
  const [roundTrip, setRoundTrip] = useState(false);
  const [pickup, setPickup] = useState('T. Nagar, Chennai');
  const [dropoff, setDropoff] = useState('Chennai International Airport (MAA)');
  const [date, setDate] = useState('2026-12-08');
  const [time, setTime] = useState('08:30');
  const [promoInput, setPromoInput] = useState(initialPromoCode);
  const [appliedPromoCode, setAppliedPromoCode] = useState(initialPromoCode);
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [flightPlayKey, setFlightPlayKey] = useState(0);
  const [isSoundMuted, setIsSoundMuted] = useState(false);
  const [swapCount, setSwapCount] = useState(0);
  const playSeqRef = useRef(0);
  const wasOpenRef = useRef(false);

  const triggerBlessing = useCallback(() => {
    playSeqRef.current += 1;
    setFlightPlayKey(playSeqRef.current);
    if (!isSoundMuted) {
      try {
        playPeacockDoubleCall();
      } catch {
        // Never let audio issues block the visual blessing animation
      }
    }
  }, [isSoundMuted]);

  const handleDismissBlessing = useCallback(() => {
    setFlightPlayKey(0);
    stopPeacockDoubleCall();
  }, []);

  const handleToggleMute = useCallback(() => {
    const nextMuted = !isSoundMuted;
    setIsSoundMuted(nextMuted);
    if (nextMuted) {
      stopPeacockDoubleCall();
    } else {
      try {
        playPeacockDoubleCall();
      } catch {
        // Ignore audio playback errors
      }
    }
  }, [isSoundMuted]);

  useEffect(() => {
    return () => {
      stopPeacockDoubleCall();
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      wasOpenRef.current = false;
      setFlightPlayKey(0);
      stopPeacockDoubleCall();
      return;
    }
    if (wasOpenRef.current) return;
    wasOpenRef.current = true;

    // Preload transparent Lord Murugan asset so the flying animation plays instantly
    const img = new Image();
    img.src = MURUGAN_FLYING_URL;

    setSelectedVehicleId(initialVehicle.id);
    setTripType(initialPreset ? initialPreset.tripType : initialTripType);
    setRoundTrip(false);
    setConfirmedBooking(null);
    setFlightPlayKey(0);
    setPromoInput(initialPromoCode);
    setAppliedPromoCode(initialPromoCode);
    setPromoFeedback(null);

    if (initialPreset) {
      setPickup(initialPreset.from);
      setDropoff(initialPreset.to);
    } else if (initialTripType === 'airport') {
      setPickup('T. Nagar, Chennai');
      setDropoff('Chennai International Airport (MAA)');
    } else if (initialTripType === 'railway') {
      setPickup('T. Nagar, Chennai');
      setDropoff('Chennai Central Railway Station');
    } else if (initialTripType === 'outstation') {
      setPickup('Madurai Meenakshi Amman Temple');
      setDropoff('Palani Arulmigu Murugan Temple');
    } else {
      setPickup('T. Nagar, Chennai');
      setDropoff('Chennai Central Railway Station');
    }
  }, [isOpen, initialVehicle, initialTripType, initialPreset, initialPromoCode]);

  const vehicle = useMemo(
    () => vehicles.find((v) => v.id === selectedVehicleId) || initialVehicle,
    [vehicles, selectedVehicleId, initialVehicle]
  );

  const oneWayDistance = useMemo(
    () => estimateDistanceKm(pickup, dropoff),
    [pickup, dropoff]
  );

  const totalDistance =
    tripType === 'outstation' && roundTrip ? oneWayDistance * 2 : oneWayDistance;

  const subtotal = vehicle.baseFare + totalDistance * vehicle.ratePerKm;

  const discountAmount = useMemo(() => {
    if (!appliedPromoCode) return 0;
    const offer = PROMO_OFFERS.find(
      (o) => o.code.toUpperCase() === appliedPromoCode.trim().toUpperCase()
    );
    if (!offer || subtotal < offer.minTripFare) return 0;
    if (offer.discountType === 'flat') return offer.discountValue;
    const raw = Math.round((subtotal * offer.discountValue) / 100);
    return offer.maxDiscount ? Math.min(raw, offer.maxDiscount) : raw;
  }, [appliedPromoCode, subtotal]);

  const totalFare = Math.max(vehicle.baseFare, subtotal - discountAmount);

  const handleSwapLocations = () => {
    setSwapCount((c) => c + 1);
    setPickup(dropoff);
    setDropoff(pickup);
  };

  const handleApplyPromo = (codeOverride?: string) => {
    const codeToCheck = (codeOverride ?? promoInput).trim().toUpperCase();
    if (!codeToCheck) {
      setAppliedPromoCode('');
      setPromoFeedback(null);
      return;
    }
    const found = PROMO_OFFERS.find((o) => o.code === codeToCheck);
    if (!found) {
      setPromoFeedback('Invalid promo code. Try SMCABS15, AIRPORT150, or SMOOTH100.');
      setAppliedPromoCode('');
      return;
    }
    if (subtotal < found.minTripFare) {
      setPromoFeedback(`Minimum fare ₹${found.minTripFare} required for ${found.code}.`);
      setAppliedPromoCode('');
      return;
    }
    setPromoInput(found.code);
    setAppliedPromoCode(found.code);
    setPromoFeedback(`Code ${found.code} applied.`);
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    const driver = DRIVERS[Math.floor(Math.random() * DRIVERS.length)];
    const otp = String(1000 + Math.floor(Math.random() * 9000));
    const bookingId = `SM-${85000 + Math.floor(Math.random() * 9999)}`;

    const newBooking: Booking = {
      id: bookingId,
      vehicleId: vehicle.id,
      vehicleName: vehicle.detailTitle,
      vehicleImage: vehicle.studioImage,
      tripType,
      roundTrip: tripType === 'outstation' && roundTrip,
      pickup,
      dropoff,
      date,
      time,
      distanceKm: totalDistance,
      ratePerKm: vehicle.ratePerKm,
      baseFare: vehicle.baseFare,
      discountAmount,
      promoCode: discountAmount > 0 ? appliedPromoCode : undefined,
      totalFare,
      status: 'upcoming',
      otp,
      driverName: driver.name,
      driverRating: driver.rating,
      driverPhone: driver.phone,
      plateNumber: driver.plate,
      createdAt: new Date().toISOString(),
    };

    onBookingConfirmed(newBooking);
    setConfirmedBooking(newBooking);
    triggerBlessing();
  };

  return (
    <>
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#181B2C]/35 backdrop-blur-md p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Book your cab"
        >
          <motion.div
            initial={{ y: 48, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 36, opacity: 0, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="liquid-glass no-scrollbar w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-[32px] sm:rounded-[32px]"
          >
            <div className="sm:hidden pt-3 pb-1 flex justify-center">
              <div className="w-10 h-1.5 rounded-full bg-white/80" />
            </div>

            {confirmedBooking ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="p-5 sm:p-6"
              >
                <div className="flex items-center justify-between">
                  <img
                    src={BRAND_LOGO_URL}
                    alt="SM Cabs"
                    referrerPolicy="no-referrer"
                    className="h-10 w-auto object-contain drop-shadow-[0_2px_6px_rgba(23,25,35,0.12)]"
                  />
                  <button
                    type="button"
                    onClick={onClose}
                    className="liquid-pill w-9 h-9 rounded-full flex items-center justify-center text-[#171923]"
                    aria-label="Close confirmation"
                  >
                    <X className="w-4.5 h-4.5" />
                  </button>
                </div>

                <div className="mt-1 text-center relative">
                  <MuruganConfirmedCrest onReplay={triggerBlessing} />
                  <h2 className="text-[24px] font-bold text-[#171923] mt-2">
                    Ride Confirmed
                  </h2>
                  <p className="text-[13px] text-[#596072] mt-0.5 tabular-nums">
                    Booking ID {confirmedBooking.id} · Share OTP at pickup
                  </p>
                </div>

                <motion.div
                  initial={{ y: 14, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.12, duration: 0.35 }}
                  className="liquid-glass-iridescent mt-4 rounded-[22px] p-4 sm:p-5"
                >
                  <div className="flex items-center justify-between pb-3.5 border-b border-white/60">
                    <div>
                      <p className="text-[12px] text-[#596072]">Chauffeur Assigned</p>
                      <p className="text-[16px] font-bold text-[#171923]">
                        {confirmedBooking.driverName}
                      </p>
                      <p className="text-[12.5px] text-[#4B5264] tabular-nums">
                        {confirmedBooking.plateNumber} · {confirmedBooking.vehicleName}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11.5px] text-[#596072]">Pickup OTP</p>
                      <motion.p
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.22, type: 'spring', stiffness: 420 }}
                        className="text-[24px] font-extrabold tracking-[0.14em] tabular-nums text-[#6A4DF5]"
                      >
                        {confirmedBooking.otp}
                      </motion.p>
                    </div>
                  </div>

                  <div className="pt-3.5 space-y-2 text-[13.5px]">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 text-[#6A4DF5] shrink-0 mt-0.5" />
                      <p className="text-[#171923] font-semibold">
                        {confirmedBooking.pickup} → {confirmedBooking.dropoff}
                      </p>
                    </div>
                    <div className="flex items-center justify-between text-[#4B5264] pt-1">
                      <span className="tabular-nums">
                        {confirmedBooking.date} at {confirmedBooking.time} ·{' '}
                        {confirmedBooking.distanceKm} km
                      </span>
                      <span className="text-[18px] font-bold tabular-nums text-[#171923]">
                        ₹{confirmedBooking.totalFare.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </motion.div>

                <div className="mt-5 flex items-center gap-3">
                  <a
                    href={`tel:${confirmedBooking.driverPhone.replace(/\s+/g, '')}`}
                    className="liquid-pill flex-1 h-12 rounded-full text-[#171923] text-[14px] font-semibold flex items-center justify-center gap-2"
                  >
                    <Phone className="w-4 h-4 text-[#6A4DF5]" />
                    <span>Call Driver</span>
                  </a>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => {
                      onClose();
                      onViewHistory();
                    }}
                    className="liquid-btn-primary liquid-shimmer flex-1 h-12 rounded-full text-[14px] font-semibold flex items-center justify-center gap-2"
                  >
                    <span>View My Rides</span>
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </div>
              </motion.div>
            ) : (
              <form onSubmit={handleConfirm} className="p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-[22px] font-bold text-[#171923]">
                      Complete Your Booking
                    </h2>
                    <p className="text-[13px] text-[#596072]">
                      Transparent per-km pricing · Instant driver dispatch
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="liquid-pill w-10 h-10 rounded-full flex items-center justify-center text-[#171923] shrink-0"
                    aria-label="Close booking dialog"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Toast/Tabs style Segmented Track */}
                <div className="liquid-track mt-4 grid grid-cols-4 gap-1 p-1 rounded-full">
                  {(
                    [
                      { id: 'local', label: 'Local' },
                      { id: 'outstation', label: 'Outstation' },
                      { id: 'airport', label: 'Airport' },
                      { id: 'railway', label: 'Railway' },
                    ] as const
                  ).map((t) => {
                    const active = tripType === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTripType(t.id)}
                        className={`relative h-9 px-1 rounded-full flex items-center justify-center text-[11.5px] sm:text-[13px] font-semibold transition-colors min-w-0 ${
                          active ? 'text-[#171923]' : 'text-[#525A6E] hover:text-[#171923]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="bookingTripPill"
                            transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                            className="liquid-pill absolute inset-0 rounded-full border-b-2 border-b-[#6A4DF5]"
                          />
                        )}
                        <span className="relative z-10 truncate">{t.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Compact Fleet Selector Strip */}
                <div className="mt-4 grid grid-cols-4 gap-2">
                  {vehicles.map((v) => {
                    const active = v.id === vehicle.id;
                    return (
                      <motion.button
                        key={v.id}
                        type="button"
                        whileTap={{ scale: 0.94 }}
                        onClick={() => setSelectedVehicleId(v.id)}
                        className={`relative rounded-[18px] p-2 text-center transition-all ${
                          active ? 'liquid-pill' : 'bg-white/40 border border-white/60'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="bookingFleetRing"
                            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                            className="absolute inset-0 rounded-[18px] ring-2 ring-[#6A4DF5] pointer-events-none"
                          />
                        )}
                        <div className="rounded-lg bg-[#F4ECD8]/85 p-1">
                          <img
                            src={v.studioImage}
                            alt={v.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-9 object-contain"
                          />
                        </div>
                        <p className="text-[11.5px] font-bold text-[#171923] truncate mt-1.5">
                          {v.category}
                        </p>
                        <p className="text-[11px] font-semibold tabular-nums text-[#6A4DF5]">
                          ₹{v.ratePerKm}/km
                        </p>
                      </motion.button>
                    );
                  })}
                </div>

                {/* Pickup & Drop-off Locations (Custom or Preset) */}
                <div className="relative z-30 liquid-glass-aqua mt-4 rounded-[22px] p-3.5 space-y-3">
                  <div>
                    <label
                      htmlFor="modal-pickup"
                      className="block text-[11.5px] font-semibold text-[#4B5264] mb-1"
                    >
                      Pickup Location
                    </label>
                    <LocationInput
                      id="modal-pickup"
                      value={pickup}
                      onChange={setPickup}
                      placeholder="Type any pickup address, city, or landmark"
                      prefix="Pickup Location"
                      required
                      iconColorClass="text-[#6A4DF5]"
                      inputClassName="text-[13.5px]"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="h-px flex-1 bg-white/60" />
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.92 }}
                      onClick={handleSwapLocations}
                      className="liquid-pill px-3 h-7 rounded-full text-[11.5px] font-semibold text-[#6A4DF5] flex items-center gap-1.5"
                    >
                      <motion.span
                        animate={{ rotate: swapCount * 180 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                      >
                        <ArrowLeftRight className="w-3.5 h-3.5" />
                      </motion.span>
                      <span>Swap</span>
                    </motion.button>
                    <div className="h-px flex-1 bg-white/60" />
                  </div>

                  <div>
                    <label
                      htmlFor="modal-dropoff"
                      className="block text-[11.5px] font-semibold text-[#4B5264] mb-1"
                    >
                      Drop-off Destination
                    </label>
                    <LocationInput
                      id="modal-dropoff"
                      value={dropoff}
                      onChange={setDropoff}
                      placeholder="Type any drop-off address, city, or landmark"
                      prefix="Drop-off Destination"
                      required
                      iconColorClass="text-[#38B2AE]"
                      inputClassName="text-[13.5px]"
                    />
                  </div>
                </div>

                {/* Date, Time & Outstation Round-Trip */}
                <div className="mt-3.5 grid grid-cols-2 gap-3">
                  <div>
                    <label className="flex items-center gap-1.5 text-[12px] font-semibold text-[#4B5264] mb-1">
                      <Calendar className="w-3.5 h-3.5 text-[#6A4DF5]" />
                      <span>Pickup Date</span>
                    </label>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      required
                      className="liquid-pill w-full h-11 px-3.5 rounded-full text-[13.5px] font-medium tabular-nums text-[#171923] focus:outline-none focus:ring-2 focus:ring-[#6A4DF5]/35"
                    />
                  </div>
                  <div>
                    <label className="flex items-center gap-1.5 text-[12px] font-semibold text-[#4B5264] mb-1">
                      <Clock className="w-3.5 h-3.5 text-[#38B2AE]" />
                      <span>Pickup Time</span>
                    </label>
                    <input
                      type="time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      required
                      className="liquid-pill w-full h-11 px-3.5 rounded-full text-[13.5px] font-medium tabular-nums text-[#171923] focus:outline-none focus:ring-2 focus:ring-[#6A4DF5]/35"
                    />
                  </div>
                </div>

                {tripType === 'outstation' && (
                  <label className="liquid-pill mt-3 flex items-center justify-between px-4 py-3 rounded-2xl cursor-pointer">
                    <div>
                      <span className="text-[13.5px] font-semibold text-[#171923]">
                        Round Trip Journey
                      </span>
                      <p className="text-[12px] text-[#596072]">
                        Keep the same cab & chauffeur for your return
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={roundTrip}
                      onChange={(e) => setRoundTrip(e.target.checked)}
                      className="w-5 h-5 accent-[#6A4DF5] rounded"
                    />
                  </label>
                )}

                {/* Promo Code Row */}
                <div className="mt-3.5">
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <Tag className="w-4 h-4 text-[#6A4DF5] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                        placeholder="Promo code (e.g. SMCABS15)"
                        className="liquid-pill w-full h-10 pl-10 pr-3 rounded-full text-[13.5px] font-semibold uppercase text-[#171923] placeholder:normal-case placeholder:font-normal placeholder:text-[#687084] focus:outline-none focus:ring-2 focus:ring-[#6A4DF5]/35"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleApplyPromo()}
                      className="liquid-btn-secondary h-10 px-4 rounded-full text-[13px] font-semibold whitespace-nowrap"
                    >
                      Apply
                    </button>
                  </div>
                  {promoFeedback && (
                    <p
                      className={`text-[12px] mt-1.5 ${
                        discountAmount > 0 ? 'text-[#2D8E8A] font-semibold' : 'text-[#C23E4B]'
                      }`}
                    >
                      {promoFeedback}
                    </p>
                  )}
                </div>

                {/* Iridescent Fare Breakdown Card */}
                <div className="liquid-glass-iridescent mt-4 rounded-[22px] p-4 space-y-1.5 text-[13.5px]">
                  <div className="flex items-center justify-between text-[#4B5264]">
                    <span>
                      Estimated Distance ({tripType === 'outstation' && roundTrip ? 'Round Trip' : 'One Way'})
                    </span>
                    <span className="font-semibold tabular-nums text-[#171923]">
                      {totalDistance} km
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[#4B5264]">
                    <span>
                      Base Fare + {totalDistance} km × ₹{vehicle.ratePerKm}
                    </span>
                    <span className="font-semibold tabular-nums text-[#171923]">
                      ₹{subtotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex items-center justify-between text-[#2D8E8A] font-semibold">
                      <span>Promo Savings ({appliedPromoCode})</span>
                      <span className="tabular-nums">-₹{discountAmount.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  <div className="pt-2 mt-1 border-t border-white/60 flex items-center justify-between">
                    <span className="font-bold text-[#171923]">Estimated Total</span>
                    <AnimatePresence mode="popLayout">
                      <motion.span
                        key={totalFare}
                        initial={{ y: 10, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -10, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                        className="text-[20px] font-bold tabular-nums text-[#6A4DF5]"
                      >
                        ₹{totalFare.toLocaleString('en-IN')}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                </div>

                {/* Confirm CTA */}
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.97 }}
                  className="liquid-btn-primary liquid-shimmer mt-5 w-full h-[54px] rounded-full text-[15.5px] font-semibold flex items-center justify-center gap-2.5"
                >
                  <span>Confirm {vehicle.name} Booking</span>
                  <ArrowRight className="w-5 h-5" />
                </motion.button>
                <p className="mt-2.5 text-center text-[11.5px] text-[#596072] flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#38B2AE]" />
                  <span>Pay driver via UPI or Cash after ride · Free cancellation up to 2 hrs prior</span>
                </p>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
    {isOpen && confirmedBooking && (
      <MuruganFlightOverlay
        playKey={flightPlayKey}
        isMuted={isSoundMuted}
        onToggleMute={handleToggleMute}
        onDismiss={handleDismissBlessing}
      />
    )}
    </>
  );
};
