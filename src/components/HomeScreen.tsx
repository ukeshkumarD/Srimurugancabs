import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Bell,
  Briefcase,
  CarFront,
  ChevronRight,
  MapPin,
  Plane,
  Plus,
  Search,
  Star,
  TrainFront,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BRAND_LOGO_URL,
  HERO_TEMPLE_SEDAN_URL,
  POPULAR_ROUTES,
  SERVICES,
  estimateDistanceKm,
} from '../data/fleetData';
import { RoutePreset, ServiceItem, TripType, Vehicle, VehicleCategory } from '../types/cab';
import { LocationInput } from './LocationInput';
import { PeacockMotif } from './PeacockMotif';
import { RiderAvatar } from './RiderAvatar';

interface HomeScreenProps {
  vehicles: Vehicle[];
  unreadNotificationsCount: number;
  userDisplayName?: string | null;
  userPhotoUrl?: string | null;
  onOpenNotifications: () => void;
  onOpenProfile: () => void;
  onSearchSubmit: (query: string) => void;
  onNavigateToBook: (category?: VehicleCategory, tripType?: TripType) => void;
  onSelectVehicle: (vehicle: Vehicle) => void;
  onQuickBook: (vehicle: Vehicle, tripType?: TripType, preset?: RoutePreset) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  vehicles,
  unreadNotificationsCount,
  userDisplayName,
  userPhotoUrl,
  onOpenNotifications,
  onOpenProfile,
  onSearchSubmit,
  onNavigateToBook,
  onSelectVehicle,
  onQuickBook,
}) => {
  const [searchValue, setSearchValue] = useState('');
  const [showAllServices, setShowAllServices] = useState(false);

  const [quickTripType, setQuickTripType] = useState<TripType>('local');
  const [quickPickup, setQuickPickup] = useState('T. Nagar, Chennai');
  const [quickDropoff, setQuickDropoff] = useState('Chennai International Airport (MAA)');
  const [swapCount, setSwapCount] = useState(0);

  const visibleServices = showAllServices ? SERVICES : SERVICES.slice(0, 2);

  const estimatedKm = useMemo(
    () => estimateDistanceKm(quickPickup, quickDropoff),
    [quickPickup, quickDropoff]
  );

  const minRate = useMemo(
    () => Math.min(...vehicles.map((v) => v.ratePerKm)),
    [vehicles]
  );

  const startingFare = useMemo(
    () => vehicles[0].baseFare + estimatedKm * vehicles[0].ratePerKm,
    [estimatedKm, vehicles]
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(searchValue.trim());
  };

  const handleQuickTripSelect = (type: TripType) => {
    setQuickTripType(type);
    if (type === 'airport') {
      setQuickPickup('T. Nagar, Chennai');
      setQuickDropoff('Chennai International Airport (MAA)');
    } else if (type === 'railway') {
      setQuickPickup('T. Nagar, Chennai');
      setQuickDropoff('Chennai Central Railway Station');
    } else if (type === 'outstation') {
      setQuickPickup('Madurai Meenakshi Amman Temple');
      setQuickDropoff('Palani Arulmigu Murugan Temple');
    } else {
      setQuickPickup('T. Nagar, Chennai');
      setQuickDropoff('Chennai Central Railway Station');
    }
  };

  const handleInstantBook = () => {
    const cleanPickup = quickPickup.trim() || 'T. Nagar, Chennai';
    const cleanDropoff = quickDropoff.trim() || 'Chennai International Airport (MAA)';
    const recVehicle =
      quickTripType === 'outstation' ? vehicles[2] || vehicles[0] : vehicles[0];
    onQuickBook(recVehicle, quickTripType, {
      id: 'home-instant-quote',
      from: cleanPickup,
      to: cleanDropoff,
      distanceKm: estimateDistanceKm(cleanPickup, cleanDropoff),
      duration: `${Math.max(25, Math.round(estimatedKm * 1.3))}m`,
      tripType: quickTripType,
      recommendedVehicleId: recVehicle.id,
    });
  };

  const quickModes: Array<{
    id: TripType;
    label: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'local',
      label: 'Local',
      icon: <CarFront className="w-4 h-4" strokeWidth={2} />,
    },
    {
      id: 'outstation',
      label: 'Outstation',
      icon: <Briefcase className="w-4 h-4" strokeWidth={2} />,
    },
    {
      id: 'airport',
      label: 'Airport',
      icon: <Plane className="w-4 h-4" strokeWidth={2} />,
    },
    {
      id: 'railway',
      label: 'Railway',
      icon: <TrainFront className="w-4 h-4" strokeWidth={2} />,
    },
  ];

  const handleServiceAdd = (service: ServiceItem) => {
    const matchedVehicle =
      vehicles.find((v) => v.category === service.recommendedCategory) || vehicles[0];
    onQuickBook(matchedVehicle, service.tripType);
  };

  return (
    <div className="min-h-full pb-24 lg:pb-12">
      {/* Mobile Frosted Liquid Glass Top Bar */}
      <div className="px-4 pt-3 pb-3 lg:hidden">
        <div className="liquid-glass rounded-full p-1.5 flex items-center gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={onOpenProfile}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6A4DF5]"
            aria-label="Open profile"
          >
            <RiderAvatar
              size="sm"
              photoUrl={userPhotoUrl}
              displayName={userDisplayName}
            />
          </motion.button>

          <form onSubmit={handleSearch} className="flex-1">
            <label className="relative flex items-center">
              <Search className="w-4 h-4 text-[#596072] absolute left-3 pointer-events-none" />
              <input
                type="text"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Search rides, cities..."
                className="liquid-pill w-full h-10 pl-9 pr-3 rounded-full text-[13.5px] text-[#171923] placeholder:text-[#687084] focus:outline-none focus:ring-2 focus:ring-[#6A4DF5]/40"
              />
            </label>
          </form>

          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={onOpenNotifications}
            className="liquid-pill relative w-10 h-10 flex items-center justify-center rounded-full text-[#171923] shrink-0"
            aria-label="Notifications"
          >
            <Bell className="w-4.5 h-4.5" strokeWidth={2} />
            {unreadNotificationsCount > 0 && (
              <motion.span
                animate={{ scale: [1, 1.25, 1] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#6A4DF5]"
                aria-label={`${unreadNotificationsCount} unread notifications`}
              />
            )}
          </motion.button>
        </div>
      </div>

      {/* Desktop Frosted Top Utility Bar */}
      <div className="hidden lg:flex items-center justify-between px-8 pt-5 pb-4">
        <form onSubmit={handleSearch} className="w-full max-w-md flex items-center gap-2">
          <label className="relative flex items-center flex-1">
            <input
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search Sedan, SUV, Innova, Tempo or city..."
              className="liquid-pill w-full h-11 pl-4 pr-10 rounded-full text-[14px] text-[#171923] placeholder:text-[#656D80] focus:outline-none focus:ring-2 focus:ring-[#6A4DF5]/35"
            />
            <Search className="w-4 h-4 text-[#596072] absolute right-4 pointer-events-none" />
          </label>
          <motion.button
            type="submit"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.92 }}
            className="liquid-btn-primary w-11 h-11 rounded-full flex items-center justify-center shrink-0"
            aria-label="Search"
          >
            <ArrowRight className="w-4.5 h-4.5" />
          </motion.button>
        </form>

        <div className="flex items-center gap-3">
          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.94 }}
            onClick={onOpenNotifications}
            className="liquid-pill relative w-11 h-11 flex items-center justify-center rounded-full text-[#171923]"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" strokeWidth={1.9} />
            {unreadNotificationsCount > 0 && (
              <motion.span
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#6A4DF5]"
              />
            )}
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={onOpenProfile}
            className="liquid-pill flex items-center gap-2.5 pl-1.5 pr-4 py-1 rounded-full"
          >
            <RiderAvatar
              size="sm"
              photoUrl={userPhotoUrl}
              displayName={userDisplayName}
            />
            <span className="text-sm font-semibold text-[#171923] whitespace-nowrap">
              {userDisplayName || 'Guest Rider'}
            </span>
          </motion.button>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="px-4 sm:px-6 lg:px-8 lg:grid lg:grid-cols-12 lg:gap-7 lg:items-start">
        {/* Left/Primary Column */}
        <div className="lg:col-span-7">
          {/* Liquid Glass Hero Card */}
          <section className="relative">
            <div className="liquid-glass relative overflow-hidden rounded-[30px] h-[368px] sm:h-[404px] lg:h-[416px]">
              <motion.img
                src={HERO_TEMPLE_SEDAN_URL}
                alt="Sri Murugan Cabs white sedan on a Tamil Nadu temple road"
                referrerPolicy="no-referrer"
                initial={{ scale: 1.1 }}
                animate={{ scale: [1.03, 1.08, 1.03] }}
                transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute inset-0 w-full h-full object-cover object-[78%_74%]"
              />

              {/* Opaque-to-frosted Glass Scrim over upper-left so watermark never bleeds behind logo */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(106deg, rgba(246,244,250,0.995) 0%, rgba(238,243,250,0.97) 44%, rgba(215,238,242,0.58) 64%, rgba(255,255,255,0.06) 86%)',
                }}
              />
              <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#171923]/30 to-transparent pointer-events-none" />

              {/* Specular Ring Accent */}
              <PeacockMotif className="absolute -top-10 -left-10 w-80 h-80 opacity-85" />

              {/* Hero Content */}
              <div className="relative z-10 h-full flex flex-col justify-between p-5 sm:p-7 lg:p-8">
                <div className="max-w-[270px] sm:max-w-[330px]">
                  <motion.div
                    initial={{ opacity: 0, y: 12, scale: 0.94 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="inline-flex items-center"
                  >
                    <img
                      src={BRAND_LOGO_URL}
                      alt="SM Cabs logo"
                      referrerPolicy="no-referrer"
                      className="h-12 sm:h-14 w-auto object-contain drop-shadow-[0_2px_6px_rgba(23,25,35,0.12)]"
                    />
                  </motion.div>

                  <motion.h1
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-3 text-[32px] sm:text-[38px] lg:text-[42px] font-bold leading-[1.08] tracking-[-0.025em] text-[#171923]"
                  >
                    Sri Murugan
                    <br />
                    Cabs
                  </motion.h1>

                  <motion.p
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-2.5 text-[14px] sm:text-[15px] leading-[1.45] text-[#454C5E] font-medium"
                  >
                    Ride Safe. Ride Smooth.
                    <br />
                    Reach Happy across Tamil Nadu.
                  </motion.p>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-wrap items-center gap-2.5 pb-8 sm:pb-9 lg:pb-2"
                >
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03, y: -1 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => onNavigateToBook('All', quickTripType)}
                    className="liquid-btn-primary liquid-shimmer h-11 px-5 rounded-full text-[14px] font-semibold flex items-center gap-2 whitespace-nowrap"
                  >
                    <span>Explore Fleet</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={2.4} />
                  </motion.button>
                  <span className="liquid-pill h-11 px-4 rounded-full inline-flex items-center text-[12.5px] font-semibold text-[#171923] tabular-nums whitespace-nowrap">
                    From ₹{minRate}/km
                  </span>
                </motion.div>
              </div>
            </div>

            {/* Frosted Liquid Glass Fare & Mode Estimator Dock */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-20 -mt-5 px-2 sm:px-3"
            >
              <div className="liquid-glass-aqua rounded-[26px] p-3.5 sm:p-4">
                {/* Toast | Tabs-inspired Segmented Glass Track */}
                <div className="liquid-track grid grid-cols-4 gap-1 p-1 rounded-[22px] sm:rounded-full">
                  {quickModes.map((mode) => {
                    const active = quickTripType === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => handleQuickTripSelect(mode.id)}
                        className={`relative min-h-[50px] sm:h-10 py-1.5 px-1 rounded-[18px] sm:rounded-full flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 min-w-0 leading-tight text-[11px] sm:text-[12.5px] font-semibold transition-colors ${
                          active
                            ? 'text-[#171923]'
                            : 'text-[#4D5568] hover:text-[#171923]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="homeTripModePill"
                            transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                            className="liquid-pill absolute inset-0 rounded-[18px] sm:rounded-full border-b-2 border-b-[#6A4DF5]"
                          />
                        )}
                        <span className={`relative z-10 shrink-0 ${active ? 'text-[#6A4DF5]' : ''}`}>
                          {mode.icon}
                        </span>
                        <span className="relative z-10 truncate max-w-full">{mode.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Custom Pickup & Drop-off Inputs with Quick Suggestions */}
                <div className="relative z-30 mt-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                  <div className="sm:col-span-5">
                    <label className="sr-only" htmlFor="home-pickup">
                      Pickup location
                    </label>
                    <LocationInput
                      id="home-pickup"
                      value={quickPickup}
                      onChange={setQuickPickup}
                      placeholder="Enter pickup location"
                      prefix="From"
                      iconColorClass="text-[#6A4DF5]"
                    />
                  </div>

                  <div className="sm:col-span-1 flex justify-center">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.9 }}
                      animate={{ rotate: swapCount * 180 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                      onClick={() => {
                        setSwapCount((c) => c + 1);
                        setQuickPickup(quickDropoff);
                        setQuickDropoff(quickPickup);
                      }}
                      className="liquid-pill w-9 h-9 rounded-full text-[#171923] flex items-center justify-center"
                      aria-label="Swap pickup and dropoff"
                    >
                      <ArrowLeftRight className="w-4 h-4 text-[#6A4DF5]" />
                    </motion.button>
                  </div>

                  <div className="sm:col-span-6">
                    <label className="sr-only" htmlFor="home-dropoff">
                      Drop-off destination
                    </label>
                    <LocationInput
                      id="home-dropoff"
                      value={quickDropoff}
                      onChange={setQuickDropoff}
                      placeholder="Enter drop-off location"
                      prefix="To"
                      iconColorClass="text-[#38B2AE]"
                    />
                  </div>
                </div>

                {/* Live Estimate Footer */}
                <div className="mt-3.5 pt-3 border-t border-white/60 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11.5px] font-medium text-[#4B5264] tabular-nums">
                      Est. {estimatedKm} km · Starting Sedan Fare
                    </p>
                    <div className="overflow-hidden h-7 flex items-center">
                      <AnimatePresence mode="popLayout">
                        <motion.p
                          key={startingFare}
                          initial={{ y: 12, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={{ y: -12, opacity: 0 }}
                          transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                          className="text-[19px] font-bold tabular-nums text-[#171923] leading-tight"
                        >
                          ₹{startingFare.toLocaleString('en-IN')}
                        </motion.p>
                      </AnimatePresence>
                    </div>
                  </div>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={handleInstantBook}
                    className="liquid-btn-secondary liquid-shimmer h-11 px-5 rounded-full text-[13.5px] font-semibold flex items-center gap-2 whitespace-nowrap shrink-0"
                  >
                    <span>Book Estimate</span>
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </section>

          {/* Our Services Section */}
          <section className="mt-7">
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="text-[20px] font-bold tracking-[-0.015em] text-[#171923]">
                Our Services
              </h2>
              <button
                type="button"
                onClick={() => setShowAllServices((prev) => !prev)}
                className="liquid-pill h-9 px-3.5 rounded-full flex items-center gap-1 text-[13px] font-semibold text-[#171923] hover:text-[#6A4DF5] transition-colors whitespace-nowrap shrink-0"
              >
                <span>{showAllServices ? 'Show Less' : 'See All'}</span>
                <motion.span
                  animate={{ rotate: showAllServices ? 90 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ChevronRight className="w-4 h-4" />
                </motion.span>
              </button>
            </div>

            <motion.div layout className="grid grid-cols-2 gap-3.5 sm:gap-4">
              <AnimatePresence mode="popLayout">
                {visibleServices.map((service, idx) => (
                  <motion.article
                    key={service.id}
                    layout
                    initial={{ opacity: 0, y: 16, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    transition={{
                      duration: 0.32,
                      delay: idx * 0.05,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleServiceAdd(service)}
                    className="liquid-glass group cursor-pointer rounded-[24px] overflow-hidden p-2"
                  >
                    <div className="h-[108px] sm:h-[128px] w-full overflow-hidden rounded-[18px] bg-white/50 relative">
                      <img
                        src={service.image}
                        alt={service.title}
                        referrerPolicy="no-referrer"
                        className={`w-full h-full object-cover ${service.imagePosition} group-hover:scale-108 transition-transform duration-500`}
                      />
                    </div>
                    <div className="p-2.5 pt-3 flex items-end justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-[15px] sm:text-[16px] font-bold text-[#171923] leading-snug truncate">
                          {service.title}
                        </h3>
                        <p className="text-[12px] text-[#596072] mt-0.5 truncate">
                          {service.subtitle}
                        </p>
                      </div>
                      <motion.button
                        type="button"
                        whileHover={{ rotate: 90, scale: 1.08 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleServiceAdd(service);
                        }}
                        className="liquid-btn-primary w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                        aria-label={`Book ${service.title}`}
                      >
                        <Plus className="w-4.5 h-4.5" strokeWidth={2.4} />
                      </motion.button>
                    </div>
                  </motion.article>
                ))}
              </AnimatePresence>
            </motion.div>
          </section>
        </div>

        {/* Desktop Right Column: Frosted Fleet & Iridescent Routes */}
        <aside className="hidden lg:flex lg:col-span-5 flex-col gap-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="liquid-glass rounded-[28px] p-6"
          >
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/60">
              <div>
                <h2 className="text-[20px] font-bold text-[#171923]">
                  Signature Fleet
                </h2>
                <p className="text-[13px] text-[#596072] mt-0.5">
                  Sanitized AC cabs with verified chauffeurs
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateToBook('All', 'local')}
                className="liquid-pill h-8 px-3.5 rounded-full text-[12.5px] font-semibold text-[#6A4DF5] whitespace-nowrap"
              >
                All Cabs
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {vehicles.map((vehicle, idx) => (
                <motion.div
                  key={vehicle.id}
                  initial={{ opacity: 0, x: 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.35,
                    delay: 0.16 + idx * 0.05,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  whileHover={{ x: 4, scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => onSelectVehicle(vehicle)}
                  className="liquid-pill group cursor-pointer rounded-[20px] p-3 flex items-center gap-3.5"
                >
                  <div className="w-20 h-14 rounded-xl bg-[#F4ECD8]/80 overflow-hidden shrink-0 flex items-center justify-center">
                    <img
                      src={vehicle.studioImage}
                      alt={vehicle.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain scale-110 group-hover:scale-120 transition-transform duration-300"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-[15px] font-bold text-[#171923] truncate">
                        {vehicle.name}
                      </h3>
                      <span className="text-[15px] font-bold tabular-nums text-[#6A4DF5] whitespace-nowrap">
                        ₹{vehicle.ratePerKm}/km
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[12px] text-[#596072] mt-0.5">
                      <span>{vehicle.tagline}</span>
                      <span aria-hidden="true">·</span>
                      <span>{vehicle.seats} Seats</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-0.5 text-[#171923] font-semibold">
                        <Star className="w-3 h-3 fill-[#F59E0B] text-[#F59E0B]" />
                        {vehicle.rating}
                      </span>
                    </div>
                  </div>
                  <motion.button
                    type="button"
                    whileHover={{ rotate: 90, scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onQuickBook(vehicle, 'local');
                    }}
                    className="liquid-btn-primary w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                    aria-label={`Book ${vehicle.name}`}
                  >
                    <Plus className="w-4 h-4" strokeWidth={2.4} />
                  </motion.button>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Iridescent Peach-Lavender-Sky Card (matching "Modern Glass UI Design" card in kit) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="liquid-glass-iridescent rounded-[28px] p-6 relative overflow-hidden"
          >
            <div className="flex items-center justify-between mb-3.5">
              <div>
                <h2 className="text-[20px] font-bold text-[#171923]">
                  Popular Tamil Nadu Routes
                </h2>
                <p className="text-[12.5px] text-[#4E5568]">
                  Tap any route for one-click dispatch
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateToBook('All', 'outstation')}
                className="liquid-pill h-8 px-3.5 rounded-full text-[12.5px] font-semibold text-[#171923] hover:text-[#6A4DF5] whitespace-nowrap"
              >
                Explore
              </button>
            </div>
            <div className="space-y-2">
              {POPULAR_ROUTES.slice(0, 3).map((route) => {
                const vehicle =
                  vehicles.find((v) => v.id === route.recommendedVehicleId) || vehicles[0];
                const estFare = vehicle.baseFare + route.distanceKm * vehicle.ratePerKm;
                return (
                  <motion.button
                    key={route.id}
                    type="button"
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => onQuickBook(vehicle, route.tripType, route)}
                    className="liquid-pill w-full p-3 rounded-[18px] flex items-center justify-between gap-3 text-left"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[14px] font-bold text-[#171923] truncate">
                        <MapPin className="w-3.5 h-3.5 text-[#6A4DF5] shrink-0" />
                        <span className="truncate">
                          {route.from.split(',')[0]} → {route.to.split(' ')[0]}
                        </span>
                      </div>
                      <p className="text-[12px] text-[#596072] mt-0.5 tabular-nums">
                        {route.distanceKm} km · {route.duration} · {vehicle.name}
                      </p>
                    </div>
                    <span className="text-[14.5px] font-bold tabular-nums text-[#6A4DF5] shrink-0">
                      ₹{estFare.toLocaleString('en-IN')}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </aside>
      </div>
    </div>
  );
};
