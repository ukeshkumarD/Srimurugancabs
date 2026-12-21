import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CarFront,
  CheckCircle2,
  Edit3,
  MapPin,
  Navigation,
  Phone,
  Radio,
  Save,
  Search,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { updateBookingAdmin } from '../firebase';
import { Booking, BookingStatus } from '../types/cab';
import { LiveRideTrackerModal } from './LiveRideTrackerModal';

type RideFilter = 'all' | BookingStatus;

interface AdminRidesPanelProps {
  bookings: Booking[];
  isLoading: boolean;
  onNotify: (type: 'success' | 'error', text: string) => void;
}

const STATUS_META: Record<
  BookingStatus,
  { label: string; badgeClass: string }
> = {
  upcoming: {
    label: 'Upcoming',
    badgeClass: 'bg-[#EDE9FE] text-[#5B21B6]',
  },
  ongoing: {
    label: 'On Trip',
    badgeClass: 'bg-[#CCFBF1] text-[#0F766E]',
  },
  completed: {
    label: 'Completed',
    badgeClass: 'bg-[#DCFCE7] text-[#166534]',
  },
  cancelled: {
    label: 'Cancelled',
    badgeClass: 'bg-[#FFE4E6] text-[#9F1239]',
  },
};

export const AdminRidesPanel: React.FC<AdminRidesPanelProps> = ({
  bookings,
  isLoading,
  onNotify,
}) => {
  const [filter, setFilter] = useState<RideFilter>('all');
  const [query, setQuery] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editingDriverId, setEditingDriverId] = useState<string | null>(null);
  const [trackedBookingId, setTrackedBookingId] = useState<string | null>(null);
  const [driverDraft, setDriverDraft] = useState({
    driverName: '',
    driverPhone: '',
    plateNumber: '',
  });

  const trackedBooking = useMemo(
    () => bookings.find((b) => b.id === trackedBookingId) || null,
    [bookings, trackedBookingId]
  );

  const counts = useMemo(
    () => ({
      all: bookings.length,
      upcoming: bookings.filter((b) => b.status === 'upcoming').length,
      ongoing: bookings.filter((b) => b.status === 'ongoing').length,
      completed: bookings.filter((b) => b.status === 'completed').length,
      cancelled: bookings.filter((b) => b.status === 'cancelled').length,
    }),
    [bookings]
  );

  const filteredBookings = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookings.filter((b) => {
      if (filter !== 'all' && b.status !== filter) return false;
      if (!q) return true;
      return (
        b.id.toLowerCase().includes(q) ||
        b.pickup.toLowerCase().includes(q) ||
        b.dropoff.toLowerCase().includes(q) ||
        (b.customerName || '').toLowerCase().includes(q) ||
        (b.customerEmail || '').toLowerCase().includes(q) ||
        b.driverName.toLowerCase().includes(q) ||
        b.driverPhone.toLowerCase().includes(q) ||
        b.plateNumber.toLowerCase().includes(q)
      );
    });
  }, [bookings, filter, query]);

  const handleStatusChange = async (booking: Booking, nextStatus: BookingStatus) => {
    setBusyId(booking.id);
    try {
      await updateBookingAdmin(booking.id, { status: nextStatus });
      const label = STATUS_META[nextStatus].label;
      onNotify('success', `${booking.id} marked as ${label}`);
    } catch {
      onNotify('error', `Could not update status for ${booking.id}`);
    } finally {
      setBusyId(null);
    }
  };

  const openDriverEditor = (booking: Booking) => {
    setEditingDriverId(booking.id);
    setDriverDraft({
      driverName: booking.driverName,
      driverPhone: booking.driverPhone,
      plateNumber: booking.plateNumber,
    });
  };

  const handleSaveDriver = async (booking: Booking) => {
    if (!driverDraft.driverName.trim()) {
      onNotify('error', 'Enter a driver name before saving.');
      return;
    }
    setBusyId(booking.id);
    try {
      await updateBookingAdmin(booking.id, {
        driverName: driverDraft.driverName,
        driverPhone: driverDraft.driverPhone,
        plateNumber: driverDraft.plateNumber,
      });
      setEditingDriverId(null);
      onNotify('success', `Driver updated for ${booking.id}`);
    } catch {
      onNotify('error', 'Could not save driver details.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Search & Status Filters */}
      <div className="liquid-glass rounded-[24px] p-4 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#6A4DF5] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by Booking ID, customer, route, driver, or plate..."
            className="liquid-pill w-full h-11 pl-11 pr-9 rounded-full text-[13.5px] text-[#171923] placeholder:text-[#747B8E] focus:outline-none focus:ring-2 focus:ring-[#6A4DF5]/40"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#171923]"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'all', label: `All (${counts.all})` },
              { id: 'upcoming', label: `Upcoming (${counts.upcoming})` },
              { id: 'ongoing', label: `On Trip (${counts.ongoing})` },
              { id: 'completed', label: `Completed (${counts.completed})` },
              { id: 'cancelled', label: `Cancelled (${counts.cancelled})` },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`h-8 px-3.5 rounded-full text-[12px] font-semibold transition-all ${
                  active
                    ? 'liquid-btn-primary text-white'
                    : 'liquid-pill text-[#4B5264] hover:text-[#171923]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bookings List */}
      {isLoading ? (
        <div className="liquid-glass rounded-[28px] p-10 text-center">
          <p className="text-[14px] font-semibold text-[#4B5264]">
            Loading live bookings &amp; ride history...
          </p>
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="liquid-glass rounded-[28px] p-10 text-center">
          <CarFront className="w-10 h-10 text-[#6A4DF5] mx-auto" strokeWidth={1.7} />
          <h3 className="mt-3 text-[19px] font-bold text-[#171923]">
            {bookings.length === 0
              ? 'No synced bookings yet'
              : 'No bookings match this filter'}
          </h3>
          <p className="mt-1.5 text-[13px] text-[#596072] max-w-md mx-auto">
            {bookings.length === 0
              ? 'Bookings created by Google signed-in customers automatically appear here in real time. Guest bookings remain only on the customer’s device.'
              : 'Try switching the status tab or clearing your search query.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => {
            const statusInfo = STATUS_META[booking.status];
            const isBusy = busyId === booking.id;
            const isEditing = editingDriverId === booking.id;

            return (
              <motion.article
                key={booking.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="liquid-glass rounded-[26px] p-5 space-y-4"
              >
                {/* Header */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[13px] font-bold text-[#6A4DF5] tabular-nums">
                        {booking.id}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${statusInfo.badgeClass}`}
                      >
                        {statusInfo.label}
                      </span>
                      {typeof booking.liveLat === 'number' && typeof booking.liveLng === 'number' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#166534] text-[10.5px] font-bold">
                          <Radio className="w-3 h-3 animate-pulse" />
                          <span>Live GPS</span>
                        </span>
                      )}
                      <span className="text-[12px] text-[#596072] capitalize">
                        {booking.tripType}
                        {booking.roundTrip ? ' · Round Trip' : ''}
                      </span>
                    </div>
                    <h3 className="mt-1 text-[17px] font-bold text-[#171923]">
                      {booking.vehicleName}{' '}
                      <span className="text-[13px] font-semibold text-[#596072] tabular-nums">
                        · {booking.distanceKm} km
                      </span>
                    </h3>
                    <p className="text-[12.5px] text-[#596072] flex items-center gap-1.5 mt-0.5 tabular-nums">
                      <Calendar className="w-3.5 h-3.5 text-[#6A4DF5]" />
                      <span>
                        {booking.date} · {booking.time}
                      </span>
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-[20px] font-bold tabular-nums text-[#171923]">
                      ₹{booking.totalFare.toLocaleString('en-IN')}
                    </p>
                    <p className="text-[12px] font-bold text-[#6A4DF5] tabular-nums">
                      OTP {booking.otp}
                    </p>
                  </div>
                </div>

                {/* Route & Customer */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-white/60 text-[13px]">
                  <div className="liquid-pill rounded-2xl px-3.5 py-2.5 flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-[#6A4DF5] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-[#596072]">Route</p>
                      <p className="font-semibold text-[#171923] break-words">
                        {booking.pickup} → {booking.dropoff}
                      </p>
                    </div>
                  </div>
                  <div className="liquid-pill rounded-2xl px-3.5 py-2.5 flex items-start gap-2">
                    <UserCheck className="w-4 h-4 text-[#38B2AE] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-[#596072]">Customer</p>
                      <p className="font-semibold text-[#171923] truncate">
                        {booking.customerName || 'Customer'}
                      </p>
                      {booking.customerEmail && (
                        <p className="text-[11.5px] text-[#596072] truncate">
                          {booking.customerEmail}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Driver Row / Inline Editor */}
                <AnimatePresence mode="wait">
                  {isEditing ? (
                    <motion.div
                      key="driver-edit"
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      className="rounded-2xl bg-white/55 border border-white p-3.5 space-y-3"
                    >
                      <p className="text-[12px] font-bold text-[#171923]">
                        Assign / Update Real Driver Details
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <input
                          type="text"
                          placeholder="Driver name"
                          value={driverDraft.driverName}
                          onChange={(e) =>
                            setDriverDraft((prev) => ({ ...prev, driverName: e.target.value }))
                          }
                          className="liquid-pill h-9 px-3 rounded-full text-[13px] focus:outline-none focus:ring-2 focus:ring-[#6A4DF5]/40"
                        />
                        <input
                          type="tel"
                          placeholder="Driver phone (+91...)"
                          value={driverDraft.driverPhone}
                          onChange={(e) =>
                            setDriverDraft((prev) => ({ ...prev, driverPhone: e.target.value }))
                          }
                          className="liquid-pill h-9 px-3 rounded-full text-[13px] focus:outline-none focus:ring-2 focus:ring-[#6A4DF5]/40"
                        />
                        <input
                          type="text"
                          placeholder="Plate (TN 09 ...)"
                          value={driverDraft.plateNumber}
                          onChange={(e) =>
                            setDriverDraft((prev) => ({ ...prev, plateNumber: e.target.value }))
                          }
                          className="liquid-pill h-9 px-3 rounded-full text-[13px] focus:outline-none focus:ring-2 focus:ring-[#6A4DF5]/40"
                        />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleSaveDriver(booking)}
                          className="liquid-btn-primary h-9 px-4 rounded-full text-[12.5px] font-semibold inline-flex items-center gap-1.5 disabled:opacity-60"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>Save Driver</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingDriverId(null)}
                          className="liquid-pill h-9 px-4 rounded-full text-[12.5px] font-semibold text-[#4B5264]"
                        >
                          Cancel
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <div
                      key="driver-view"
                      className="flex flex-wrap items-center justify-between gap-2.5 text-[12.5px] pt-2 border-t border-white/55"
                    >
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[#3C4355]">
                        <span>
                          Driver: <strong className="text-[#171923]">{booking.driverName}</strong>
                        </span>
                        <span className="tabular-nums">
                          Plate: <strong className="text-[#171923]">{booking.plateNumber}</strong>
                        </span>
                        {booking.driverPhone && (
                          <a
                            href={`tel:${booking.driverPhone.replace(/\s+/g, '')}`}
                            className="inline-flex items-center gap-1 font-semibold text-[#6A4DF5] hover:underline tabular-nums"
                          >
                            <Phone className="w-3 h-3" />
                            <span>{booking.driverPhone}</span>
                          </a>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => openDriverEditor(booking)}
                        className="liquid-pill h-8 px-3 rounded-full text-[12px] font-semibold text-[#171923] hover:text-[#6A4DF5] inline-flex items-center gap-1"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Edit Driver</span>
                      </button>
                    </div>
                  )}
                </AnimatePresence>

                {/* Status Transition & Live Track Controls */}
                <div className="flex flex-wrap gap-2 pt-2 border-t border-white/55">
                  <button
                    type="button"
                    onClick={() => setTrackedBookingId(booking.id)}
                    className="liquid-pill h-9 px-4 rounded-full text-[12.5px] font-semibold text-[#6A4DF5] hover:bg-white inline-flex items-center gap-1.5"
                  >
                    <Radio className="w-3.5 h-3.5" />
                    <span>Live Track Map</span>
                  </button>
                  {booking.status === 'upcoming' && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleStatusChange(booking, 'ongoing')}
                      className="liquid-btn-primary h-9 px-4 rounded-full text-[12.5px] font-semibold inline-flex items-center gap-1.5 disabled:opacity-60"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>Mark Picked Up (On Trip)</span>
                    </button>
                  )}
                  {(booking.status === 'upcoming' || booking.status === 'ongoing') && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleStatusChange(booking, 'completed')}
                      className="liquid-btn-secondary h-9 px-4 rounded-full text-[12.5px] font-semibold inline-flex items-center gap-1.5 disabled:opacity-60"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Mark Completed</span>
                    </button>
                  )}
                  {booking.status !== 'cancelled' && booking.status !== 'completed' && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleStatusChange(booking, 'cancelled')}
                      className="liquid-pill h-9 px-4 rounded-full text-[12.5px] font-semibold text-[#C23E4B] inline-flex items-center gap-1.5 disabled:opacity-60"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Cancel Ride</span>
                    </button>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      <LiveRideTrackerModal
        booking={trackedBooking}
        canBroadcastGps
        viewerRole="admin"
        onClose={() => setTrackedBookingId(null)}
      />
    </div>
  );
};
