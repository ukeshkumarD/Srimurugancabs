import React, { useState } from 'react';
import {
  Calendar,
  CarFront,
  ChevronDown,
  MapPin,
  Phone,
  Radio,
  RotateCcw,
  Star,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Booking, Vehicle } from '../types/cab';
import { LiveRideTrackerModal } from './LiveRideTrackerModal';

interface HistoryScreenProps {
  vehicles: Vehicle[];
  bookings: Booking[];
  onCancelBooking: (bookingId: string) => void;
  onRebook: (vehicle: Vehicle, booking: Booking) => void;
  onBookNewRide: () => void;
}

export const HistoryScreen: React.FC<HistoryScreenProps> = ({
  vehicles,
  bookings,
  onCancelBooking,
  onRebook,
  onBookNewRide,
}) => {
  const [filter, setFilter] = useState<'upcoming' | 'past'>('upcoming');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [trackedBookingId, setTrackedBookingId] = useState<string | null>(null);

  const trackedBooking = bookings.find((b) => b.id === trackedBookingId) || null;

  const activeBookings = bookings.filter(
    (b) => b.status === 'upcoming' || b.status === 'ongoing'
  );
  const pastBookings = bookings.filter(
    (b) => b.status === 'completed' || b.status === 'cancelled'
  );
  const displayed = filter === 'upcoming' ? activeBookings : pastBookings;

  return (
    <div className="min-h-full px-4 sm:px-6 lg:px-8 pt-5 lg:pt-7 pb-24 lg:pb-12">
      <div className="max-w-4xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.02em] text-[#171923]">
              Ride History
            </h1>
            <p className="text-[13.5px] text-[#596072] mt-0.5">
              Track active pickups, driver details, and past Tamil Nadu journeys
            </p>
          </div>

          <div className="liquid-track flex items-center gap-1 p-1 rounded-full">
            {(
              [
                { id: 'upcoming', label: `Active (${activeBookings.length})` },
                { id: 'past', label: `History (${pastBookings.length})` },
              ] as const
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`relative h-9 px-4 rounded-full text-[13px] font-semibold transition-colors whitespace-nowrap ${
                    active ? 'text-[#171923]' : 'text-[#525A6E] hover:text-[#171923]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="historyFilterPill"
                      transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                      className="liquid-pill absolute inset-0 rounded-full border-b-2 border-b-[#6A4DF5]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {displayed.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="liquid-glass mt-8 rounded-[28px] p-10 text-center"
          >
            <CarFront className="w-10 h-10 text-[#6A4DF5] mx-auto" strokeWidth={1.7} />
            <h2 className="text-[21px] font-bold text-[#171923] mt-3">
              No {filter === 'upcoming' ? 'upcoming' : 'past'} rides yet
            </h2>
            <p className="text-[14px] text-[#596072] mt-1 max-w-sm mx-auto">
              Book a comfortable Sedan, SUV, Innova, or Tempo Traveller across Tamil Nadu.
            </p>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={onBookNewRide}
              className="liquid-btn-primary mt-5 h-11 px-6 rounded-full text-[14px] font-semibold"
            >
              Book Your Ride
            </motion.button>
          </motion.div>
        ) : (
          <motion.div layout className="mt-6 space-y-4">
            <AnimatePresence mode="popLayout">
              {displayed.map((booking, idx) => {
                const isExpanded = expandedId === booking.id;
                const matchedVehicle =
                  vehicles.find((v) => v.id === booking.vehicleId) || vehicles[0];

                return (
                  <motion.article
                    key={booking.id}
                    layout
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{
                      duration: 0.3,
                      delay: idx * 0.05,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    whileHover={{ y: -2 }}
                    className="liquid-glass rounded-[26px] overflow-hidden"
                  >
                    <div className="p-4 sm:p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-16 h-14 rounded-2xl bg-[#F4ECD8]/90 border border-white/80 flex items-center justify-center shrink-0 overflow-hidden">
                            <img
                              src={booking.vehicleImage}
                              alt={booking.vehicleName}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-contain scale-110"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 text-[12px] text-[#596072]">
                              <span className="font-bold text-[#6A4DF5] tabular-nums">
                                {booking.id}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="capitalize">
                                {booking.tripType}
                                {booking.roundTrip ? ' Round Trip' : ''}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span
                                className={`font-semibold capitalize ${
                                  booking.status === 'cancelled'
                                    ? 'text-[#C23E4B]'
                                    : booking.status === 'ongoing'
                                    ? 'text-[#6A4DF5]'
                                    : 'text-[#2D8E8A]'
                                }`}
                              >
                                {booking.status === 'ongoing' ? 'On Trip' : booking.status}
                              </span>
                            </div>
                            <h2 className="text-[16px] sm:text-[17px] font-bold text-[#171923] mt-0.5">
                              {booking.vehicleName}
                            </h2>
                            <p className="text-[12.5px] text-[#596072] flex items-center gap-1.5 mt-0.5 tabular-nums">
                              <Calendar className="w-3.5 h-3.5 text-[#6A4DF5]" />
                              <span>
                                {booking.date} · {booking.time} · {booking.distanceKm} km
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="text-[18px] font-bold tabular-nums text-[#171923]">
                            ₹{booking.totalFare.toLocaleString('en-IN')}
                          </p>
                          {(booking.status === 'upcoming' || booking.status === 'ongoing') && (
                            <p className="text-[12px] font-bold text-[#6A4DF5] tabular-nums mt-0.5">
                              OTP {booking.otp}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 pt-3.5 border-t border-white/60 flex items-start gap-2.5 text-[13.5px]">
                        <MapPin className="w-4 h-4 text-[#6A4DF5] shrink-0 mt-0.5" />
                        <div className="flex-1 text-[#171923] font-medium leading-snug">
                          {booking.pickup}{' '}
                          <span className="text-[#596072] font-normal">→</span>{' '}
                          {booking.dropoff}
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
                        <button
                          type="button"
                          onClick={() => setExpandedId(isExpanded ? null : booking.id)}
                          className="liquid-pill h-9 px-3.5 rounded-full text-[13px] font-semibold text-[#171923] flex items-center gap-1.5"
                        >
                          <span>{isExpanded ? 'Hide Details' : 'Driver & Receipt'}</span>
                          <motion.span
                            animate={{ rotate: isExpanded ? 180 : 0 }}
                            transition={{ duration: 0.2 }}
                          >
                            <ChevronDown className="w-4 h-4" />
                          </motion.span>
                        </button>

                        <div className="flex flex-wrap items-center gap-2">
                          {booking.status === 'upcoming' || booking.status === 'ongoing' ? (
                            <>
                              <motion.button
                                type="button"
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setTrackedBookingId(booking.id)}
                                className="liquid-btn-secondary h-9 px-3.5 rounded-full text-[13px] font-semibold flex items-center gap-1.5"
                              >
                                <Radio className="w-3.5 h-3.5" />
                                <span>Live Track</span>
                              </motion.button>
                              <motion.a
                                whileTap={{ scale: 0.95 }}
                                href={`tel:${booking.driverPhone.replace(/\s+/g, '')}`}
                                className="liquid-btn-primary h-9 px-4 rounded-full text-[13px] font-semibold flex items-center gap-1.5"
                              >
                                <Phone className="w-3.5 h-3.5" />
                                <span>Call Driver</span>
                              </motion.a>
                              {booking.status === 'upcoming' && (
                                <button
                                  type="button"
                                  onClick={() => onCancelBooking(booking.id)}
                                  className="liquid-pill h-9 px-3.5 rounded-full text-[13px] font-semibold text-[#C23E4B]"
                                >
                                  Cancel
                                </button>
                              )}
                            </>
                          ) : (
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.95 }}
                              onClick={() => onRebook(matchedVehicle, booking)}
                              className="liquid-btn-secondary h-9 px-4 rounded-full text-[13px] font-semibold flex items-center gap-1.5"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Book Again</span>
                            </motion.button>
                          )}
                        </div>
                      </div>
                    </div>

                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                          className="px-5 py-4 bg-white/45 border-t border-white/65 text-[13px] space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[#596072]">Assigned Chauffeur</span>
                            <span className="font-semibold text-[#171923] inline-flex items-center gap-1.5">
                              {booking.driverName}
                              <span className="inline-flex items-center gap-0.5 text-[#171923]">
                                <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                                {booking.driverRating.toFixed(1)}
                              </span>
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-[#596072]">
                              {booking.syncedToCloud ? 'Driver Contact' : 'Driver Contact (Demo)'}
                            </span>
                            <a
                              href={`tel:${booking.driverPhone.replace(/\s+/g, '')}`}
                              className="font-semibold tabular-nums text-[#6A4DF5] hover:underline"
                            >
                              {booking.driverPhone}
                            </a>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-[#596072]">Vehicle Registration</span>
                            <span className="font-semibold tabular-nums text-[#171923]">
                              {booking.plateNumber}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-[#596072]">
                              Fare Calculation (Base ₹{booking.baseFare} + {booking.distanceKm} km × ₹{booking.ratePerKm})
                            </span>
                            <span className="font-semibold tabular-nums text-[#171923]">
                              ₹{(booking.baseFare + booking.distanceKm * booking.ratePerKm).toLocaleString('en-IN')}
                            </span>
                          </div>
                          {booking.discountAmount > 0 && (
                            <div className="flex items-center justify-between text-[#2D8E8A] font-semibold">
                              <span>Promo Discount ({booking.promoCode})</span>
                              <span className="tabular-nums">
                                -₹{booking.discountAmount.toLocaleString('en-IN')}
                              </span>
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      <LiveRideTrackerModal
        booking={trackedBooking}
        canBroadcastGps={Boolean(trackedBooking?.syncedToCloud)}
        viewerRole="customer"
        onClose={() => setTrackedBookingId(null)}
      />
    </div>
  );
};
