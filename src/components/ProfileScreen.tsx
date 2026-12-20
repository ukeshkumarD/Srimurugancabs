import React from 'react';
import {
  ChevronRight,
  Headphones,
  Heart,
  MapPin,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { motion } from 'motion/react';
import { BRAND_LOGO_URL } from '../data/fleetData';
import { Booking, Vehicle } from '../types/cab';
import { RiderAvatar } from './RiderAvatar';

interface ProfileScreenProps {
  vehicles: Vehicle[];
  favoriteIds: string[];
  bookings: Booking[];
  onSelectVehicle: (vehicle: Vehicle) => void;
  onQuickBookSavedPlace: (destination: string) => void;
  onOpenAdminPortal: () => void;
}

const SAVED_PLACES = [
  { label: 'Home', address: 'T. Nagar, Chennai' },
  { label: 'Airport', address: 'Chennai International Airport (MAA)' },
  { label: 'Temple Visit', address: 'Palani Arulmigu Murugan Temple' },
];

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  vehicles,
  favoriteIds,
  bookings,
  onSelectVehicle,
  onQuickBookSavedPlace,
  onOpenAdminPortal,
}) => {
  const favoriteVehicles = vehicles.filter((v) => favoriteIds.includes(v.id));
  const completedCount = bookings.filter((b) => b.status === 'completed').length;
  const totalKm = bookings
    .filter((b) => b.status !== 'cancelled')
    .reduce((acc, b) => acc + b.distanceKm, 0);

  return (
    <div className="min-h-full px-4 sm:px-6 lg:px-8 pt-5 lg:pt-7 pb-24 lg:pb-12">
      <div className="max-w-4xl">
        <h1 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.02em] text-[#171923]">
          Profile
        </h1>

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Rider Identity & Stats */}
          <section className="lg:col-span-7 space-y-5">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="liquid-glass-iridescent rounded-[28px] p-5"
            >
              <div className="flex items-center gap-4">
                <RiderAvatar size="lg" />
                <div>
                  <h2 className="text-[21px] font-bold text-[#171923]">
                    Priya Sundaram
                  </h2>
                  <p className="text-[13.5px] text-[#4E5568]">
                    +91 98409 72145 · Chennai, Tamil Nadu
                  </p>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-white/60 grid grid-cols-3 gap-3 text-center">
                {[
                  { value: bookings.length, label: 'Total Bookings' },
                  { value: completedCount, label: 'Completed' },
                  { value: `${totalKm} km`, label: 'Travelled' },
                ].map((stat, idx) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + idx * 0.06 }}
                    className="liquid-pill rounded-2xl py-2.5 px-2"
                  >
                    <p className="text-[19px] font-bold tabular-nums text-[#6A4DF5]">
                      {stat.value}
                    </p>
                    <p className="text-[11.5px] font-medium text-[#596072]">{stat.label}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Saved Favorite Cabs */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="liquid-glass rounded-[26px] p-5"
            >
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[16px] font-bold text-[#171923] flex items-center gap-2">
                  <Heart className="w-4 h-4 fill-[#6A4DF5] text-[#6A4DF5]" />
                  <span>Saved Cabs</span>
                </h2>
                <span className="text-[12.5px] text-[#596072] tabular-nums">
                  {favoriteVehicles.length} saved
                </span>
              </div>

              {favoriteVehicles.length === 0 ? (
                <p className="text-[13.5px] text-[#596072]">
                  Tap the heart icon on any vehicle to bookmark it for one-tap booking.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {favoriteVehicles.map((v) => (
                    <motion.button
                      key={v.id}
                      type="button"
                      whileHover={{ x: 4 }}
                      whileTap={{ scale: 0.985 }}
                      onClick={() => onSelectVehicle(v)}
                      className="liquid-pill w-full p-3 rounded-[20px] flex items-center justify-between gap-3 text-left"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={v.studioImage}
                          alt={v.name}
                          referrerPolicy="no-referrer"
                          className="w-14 h-10 object-contain rounded-lg bg-[#F4ECD8]"
                        />
                        <div className="min-w-0">
                          <p className="text-[14.5px] font-bold text-[#171923] truncate">
                            {v.detailTitle}
                          </p>
                          <p className="text-[12px] text-[#596072] tabular-nums">
                            ₹{v.ratePerKm}/km · {v.seats} Seats · AC
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#6A4DF5] shrink-0" />
                    </motion.button>
                  ))}
                </div>
              )}
            </motion.div>

            {/* Saved Places */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
              className="liquid-glass rounded-[26px] p-5"
            >
              <h2 className="text-[16px] font-bold text-[#171923] mb-3">
                Saved Places
              </h2>
              <div className="space-y-2.5">
                {SAVED_PLACES.map((place) => (
                  <motion.button
                    key={place.label}
                    type="button"
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.985 }}
                    onClick={() => onQuickBookSavedPlace(place.address)}
                    className="liquid-pill w-full p-3 rounded-[20px] flex items-center justify-between gap-3 text-left"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-full bg-white flex items-center justify-center shrink-0 shadow-xs">
                        <MapPin className="w-4 h-4 text-[#38B2AE]" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[14px] font-bold text-[#171923]">
                          {place.label}
                        </p>
                        <p className="text-[12.5px] text-[#596072] truncate">
                          {place.address}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#6A4DF5] shrink-0" />
                  </motion.button>
                ))}
              </div>
            </motion.div>
          </section>

          {/* Official SM Cabs Heritage & 24/7 Support */}
          <aside className="lg:col-span-5 space-y-5">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="liquid-glass rounded-[28px] p-6 text-center"
            >
              <motion.img
                src={BRAND_LOGO_URL}
                alt="SM Cabs Official Logo"
                referrerPolicy="no-referrer"
                whileHover={{ scale: 1.05 }}
                transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                className="h-24 w-auto mx-auto object-contain drop-shadow-[0_4px_10px_rgba(23,25,35,0.14)]"
              />
              <h2 className="text-[20px] font-bold text-[#171923] mt-3.5">
                Sri Murugan Cabs
              </h2>
              <p className="text-[13px] text-[#596072] mt-1">
                Ride Safe. Ride Smooth. Reach Happy.
              </p>
              <div className="mt-4 pt-4 border-t border-white/60 flex items-center justify-center gap-2 text-[12.5px] text-[#6A4DF5] font-semibold">
                <ShieldCheck className="w-4 h-4 text-[#38B2AE]" />
                <span>Verified Fleet Across Tamil Nadu</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="liquid-glass-aqua rounded-[26px] p-5"
            >
              <div className="flex items-center gap-3">
                <span className="liquid-btn-secondary w-11 h-11 rounded-full flex items-center justify-center shrink-0">
                  <Headphones className="w-5 h-5 text-white" />
                </span>
                <div>
                  <h3 className="text-[18px] font-bold text-[#171923]">
                    24/7 Dispatch Desk
                  </h3>
                  <p className="text-[12.5px] text-[#4E5568]">
                    Instant booking assistance & highway support
                  </p>
                </div>
              </div>
              <motion.a
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                href="tel:+914424801122"
                className="liquid-btn-primary liquid-shimmer mt-4 w-full h-11 rounded-full text-[14px] font-semibold flex items-center justify-center gap-2 tabular-nums"
              >
                <Phone className="w-4 h-4" />
                <span>+91 44 2480 1122</span>
              </motion.a>
            </motion.div>
          </aside>
        </div>

        <div className="mt-8 pt-4 border-t border-white/50 flex items-center justify-between text-[11.5px] text-[#6B7284]">
          <span>Sri Murugan Cabs · Tamil Nadu</span>
          <button
            type="button"
            onClick={onOpenAdminPortal}
            className="hover:text-[#6A4DF5] underline-offset-2 hover:underline transition-colors"
          >
            Admin Portal
          </button>
        </div>
      </div>
    </div>
  );
};
