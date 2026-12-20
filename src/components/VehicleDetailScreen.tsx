import React from 'react';
import {
  ArrowRight,
  Briefcase,
  ChevronLeft,
  Clock,
  Headphones,
  Heart,
  MapPin,
  ShieldCheck,
  Snowflake,
  Star,
  User,
} from 'lucide-react';
import { motion } from 'motion/react';
import { Vehicle } from '../types/cab';
import { PeacockMotif } from './PeacockMotif';

interface VehicleDetailContentProps {
  vehicle: Vehicle;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onBookNow: () => void;
  onBack?: () => void;
  compactDesktop?: boolean;
}

const FEATURES = [
  {
    id: 'safe',
    label: 'Safe\nTravel',
    icon: <ShieldCheck className="w-5 h-5 text-[#6A4DF5]" strokeWidth={2} />,
  },
  {
    id: 'ontime',
    label: 'On-Time\nPickup',
    icon: <Clock className="w-5 h-5 text-[#38B2AE]" strokeWidth={2} />,
  },
  {
    id: 'support',
    label: '24/7\nSupport',
    icon: <Headphones className="w-5 h-5 text-[#6A4DF5]" strokeWidth={2} />,
  },
  {
    id: 'tn',
    label: 'Across\nTamil Nadu',
    icon: <MapPin className="w-5 h-5 text-[#38B2AE]" strokeWidth={2} />,
  },
];

export const VehicleDetailContent: React.FC<VehicleDetailContentProps> = ({
  vehicle,
  isFavorite,
  onToggleFavorite,
  onBookNow,
  onBack,
  compactDesktop = false,
}) => {
  return (
    <div className="min-h-full">
      {/* Top Iridescent Glass Hero Stage */}
      <div
        className={`relative overflow-hidden ${
          compactDesktop ? 'h-[250px]' : 'h-[340px] sm:h-[395px]'
        } liquid-glass-aqua`}
      >
        <PeacockMotif className="absolute -top-12 -left-12 w-72 h-72 opacity-80" />

        {vehicle.isHeroTempleBackdrop ? (
          <>
            <motion.img
              src={vehicle.heroImage}
              alt={vehicle.detailTitle}
              referrerPolicy="no-referrer"
              initial={{ scale: 1.12 }}
              animate={{ scale: 1.06 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 w-full h-full object-cover object-[74%_78%]"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'radial-gradient(ellipse 68% 58% at 15% 18%, rgba(242,240,250,0.88) 0%, rgba(220,236,246,0.45) 48%, rgba(255,255,255,0) 84%)',
              }}
            />
          </>
        ) : (
          <div className="relative z-10 w-full h-full flex items-center justify-center px-6 pt-12 pb-12">
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-[330px] aspect-[4/3] rounded-[26px] bg-[#F4ECD8]/95 p-3 shadow-[0_18px_36px_rgba(32,38,60,0.14)] border border-white/85 flex items-center justify-center"
            >
              <motion.img
                src={vehicle.studioImage}
                alt={vehicle.detailTitle}
                referrerPolicy="no-referrer"
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                className="w-full h-full object-contain"
              />
            </motion.div>
          </div>
        )}

        {/* Top Floating Glass Orbs */}
        <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between">
          {onBack ? (
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={onBack}
              className="liquid-pill w-11 h-11 rounded-full text-[#171923] flex items-center justify-center"
              aria-label="Go back"
            >
              <ChevronLeft className="w-6 h-6" strokeWidth={2} />
            </motion.button>
          ) : (
            <span className="liquid-pill text-[12px] font-semibold text-[#171923] px-3.5 py-1.5 rounded-full">
              {vehicle.popularFor}
            </span>
          )}

          <motion.button
            type="button"
            whileTap={{ scale: 0.85 }}
            animate={isFavorite ? { scale: [1, 1.3, 1] } : { scale: 1 }}
            transition={{ duration: 0.3 }}
            onClick={onToggleFavorite}
            className="liquid-pill w-11 h-11 rounded-full flex items-center justify-center"
            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Heart
              className={`w-5 h-5 ${
                isFavorite ? 'fill-[#6A4DF5] text-[#6A4DF5]' : 'text-[#171923]'
              }`}
              strokeWidth={2}
            />
          </motion.button>
        </div>
      </div>

      {/* Curved Frosted Detail Sheet */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="liquid-glass relative z-10 -mt-8 rounded-t-[32px] px-6 pt-7 pb-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-[28px] sm:text-[31px] font-bold leading-tight tracking-[-0.02em] text-[#171923]">
              {vehicle.detailTitle}
            </h1>
            <p className="mt-1 text-[22px] font-bold tabular-nums text-[#6A4DF5]">
              ₹{vehicle.ratePerKm}
              <span className="text-[15px] font-medium text-[#596072]">/km</span>
            </p>
          </div>
          <div className="text-right pt-1">
            <div className="liquid-pill px-3 py-1 rounded-full inline-flex items-center gap-1 text-[13.5px] font-bold tabular-nums text-[#171923]">
              <Star className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]" />
              <span>{vehicle.rating.toFixed(1)}</span>
            </div>
            <p className="text-[12px] text-[#596072] mt-1">{vehicle.reviewCountLabel}</p>
          </div>
        </div>

        {/* Spec Pills: Seats, Bags, AC */}
        <div className="mt-5 grid grid-cols-3 gap-2.5">
          {[
            {
              icon: <User className="w-[17px] h-[17px] text-[#6A4DF5]" strokeWidth={2} />,
              label: `${vehicle.seats} Seats`,
            },
            {
              icon: <Briefcase className="w-[17px] h-[17px] text-[#38B2AE]" strokeWidth={2} />,
              label: `${vehicle.bags} Bags`,
            },
            {
              icon: <Snowflake className="w-[17px] h-[17px] text-[#6A4DF5]" strokeWidth={2} />,
              label: vehicle.ac ? 'AC' : 'Non-AC',
            },
          ].map((spec, idx) => (
            <motion.div
              key={spec.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 + idx * 0.05, duration: 0.25 }}
              whileHover={{ y: -2 }}
              className="liquid-pill rounded-full py-2.5 px-3 flex items-center justify-center gap-2 text-[13px] font-semibold text-[#171923]"
            >
              {spec.icon}
              <span className="tabular-nums">{spec.label}</span>
            </motion.div>
          ))}
        </div>

        {/* Primary 3D Glossy Violet CTA Button */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.015, y: -1 }}
          whileTap={{ scale: 0.975 }}
          onClick={onBookNow}
          className="liquid-btn-primary liquid-shimmer mt-6 w-full h-[54px] rounded-full text-[16px] font-semibold flex items-center justify-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#6A4DF5]"
        >
          <span>Book Now</span>
          <ArrowRight className="w-5 h-5" strokeWidth={2.2} />
        </motion.button>

        {/* Features Grid */}
        <div className="mt-7">
          <h2 className="text-[18px] font-bold text-[#171923] mb-3.5">
            Features
          </h2>
          <div className="grid grid-cols-4 gap-2.5">
            {FEATURES.map((feat, idx) => (
              <motion.div
                key={feat.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.18 + idx * 0.04, duration: 0.28 }}
                whileHover={{ y: -3 }}
                className="liquid-pill rounded-[22px] py-3.5 px-1.5 flex flex-col items-center justify-center text-center gap-2"
              >
                <span className="w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-xs">
                  {feat.icon}
                </span>
                <span className="text-[11.5px] font-semibold leading-[1.25] text-[#2A3042] whitespace-pre-line">
                  {feat.label}
                </span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Transparent Fare & Cabin Highlights */}
        <div className="mt-7 pt-5 border-t border-white/65">
          <div className="flex items-center justify-between text-[13px] text-[#596072]">
            <span>Models</span>
            <span className="font-semibold text-[#171923]">{vehicle.modelExamples}</span>
          </div>
          <div className="flex items-center justify-between text-[13px] text-[#596072] mt-2">
            <span>Base Fare</span>
            <span className="font-semibold text-[#171923] tabular-nums">
              ₹{vehicle.baseFare} · Driver Bata ₹{vehicle.driverAllowancePerDay}/day
            </span>
          </div>
          <ul className="mt-4 space-y-2">
            {vehicle.highlights.map((item) => (
              <li
                key={item}
                className="text-[13.5px] leading-relaxed text-[#3E4558] flex items-start gap-2.5"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#6A4DF5] mt-2 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </motion.div>
    </div>
  );
};

interface VehicleDetailScreenProps {
  vehicle: Vehicle;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onBack: () => void;
  onBookNow: () => void;
}

export const VehicleDetailScreen: React.FC<VehicleDetailScreenProps> = ({
  vehicle,
  isFavorite,
  onToggleFavorite,
  onBack,
  onBookNow,
}) => {
  return (
    <div className="min-h-full pb-10 px-0 sm:px-6 lg:px-8 pt-0 sm:pt-5">
      <div className="max-w-3xl mx-auto sm:rounded-[32px] overflow-hidden shadow-[0_18px_42px_rgba(32,38,56,0.1)]">
        <VehicleDetailContent
          vehicle={vehicle}
          isFavorite={isFavorite}
          onToggleFavorite={onToggleFavorite}
          onBack={onBack}
          onBookNow={onBookNow}
        />
      </div>
    </div>
  );
};
