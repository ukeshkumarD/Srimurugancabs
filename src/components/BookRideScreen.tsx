import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Heart,
  MapPin,
  Plus,
  Search,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { POPULAR_ROUTES, SCENIC_OUTSTATION_URL } from '../data/fleetData';
import { RoutePreset, TripType, Vehicle, VehicleCategory } from '../types/cab';
import { VehicleDetailContent } from './VehicleDetailScreen';

interface BookRideScreenProps {
  vehicles: Vehicle[];
  selectedCategory: VehicleCategory;
  onCategoryChange: (cat: VehicleCategory) => void;
  searchQuery: string;
  onSearchQueryChange: (q: string) => void;
  favoriteIds: string[];
  onToggleFavorite: (vehicleId: string) => void;
  onSelectVehicle: (vehicle: Vehicle) => void;
  onQuickBook: (vehicle: Vehicle, tripType?: TripType, preset?: RoutePreset) => void;
  activeTripType: TripType;
}

const CATEGORIES: VehicleCategory[] = ['All', 'Sedan', 'SUV', 'Innova', 'Tempo'];

type SortOption = 'recommended' | 'price-asc' | 'seats-desc';
type PriceDisplayMode = 'per-km' | 'est-100km';

export const BookRideScreen: React.FC<BookRideScreenProps> = ({
  vehicles,
  selectedCategory,
  onCategoryChange,
  searchQuery,
  onSearchQueryChange,
  favoriteIds,
  onToggleFavorite,
  onSelectVehicle,
  onQuickBook,
  activeTripType,
}) => {
  const [showSearch, setShowSearch] = useState(Boolean(searchQuery));
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('recommended');
  const [minSeats, setMinSeats] = useState<number>(0);
  const [priceMode, setPriceMode] = useState<PriceDisplayMode>('per-km');
  const [showRoutesDrawer, setShowRoutesDrawer] = useState(false);
  const [desktopPreviewId, setDesktopPreviewId] = useState<string>(vehicles[0]?.id || 'sedan');

  const filteredVehicles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = vehicles.filter((v) => {
      if (selectedCategory !== 'All' && v.category !== selectedCategory) return false;
      if (minSeats > 0 && v.seats < minSeats) return false;
      if (q) {
        const haystack =
          `${v.name} ${v.detailTitle} ${v.tagline} ${v.modelExamples} ${v.popularFor}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.ratePerKm - b.ratePerKm);
    }
    if (sortBy === 'seats-desc') {
      return [...list].sort((a, b) => b.seats - a.seats);
    }
    return list;
  }, [vehicles, selectedCategory, searchQuery, sortBy, minSeats]);

  const desktopPreviewVehicle = useMemo(() => {
    return (
      filteredVehicles.find((v) => v.id === desktopPreviewId) ||
      filteredVehicles[0] ||
      vehicles[0]
    );
  }, [filteredVehicles, desktopPreviewId, vehicles]);

  return (
    <div className="min-h-full pb-24 lg:pb-10">
      <div className="px-4 sm:px-6 lg:px-8 pt-5 lg:pt-7">
        {/* Top Header Row */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.02em] text-[#171923]">
              Book Your Ride
            </h1>
            <p className="text-[13px] text-[#596072] mt-0.5">
              Compare AC cabs with instant transparent fares
            </p>
          </div>
          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => setShowSearch((prev) => !prev)}
              className={`min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center transition-all ${
                showSearch ? 'liquid-btn-primary' : 'liquid-pill text-[#171923]'
              }`}
              aria-label="Search fleet"
            >
              <Search className="w-[19px] h-[19px]" strokeWidth={2} />
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => setShowFilters((prev) => !prev)}
              className={`min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center transition-all ${
                showFilters || minSeats > 0 || sortBy !== 'recommended'
                  ? 'liquid-btn-primary'
                  : 'liquid-pill text-[#171923]'
              }`}
              aria-label="Filter and sort vehicles"
            >
              <SlidersHorizontal className="w-[19px] h-[19px]" strokeWidth={2} />
            </motion.button>
          </div>
        </div>

        {/* Collapsible Live Search Pill */}
        <AnimatePresence>
          {showSearch && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mt-3.5 relative max-w-xl"
            >
              <Search className="w-4 h-4 text-[#596072] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchQueryChange(e.target.value)}
                placeholder="Search Sedan, SUV, Innova, Tempo, Crysta..."
                autoFocus
                className="liquid-pill w-full h-11 pl-11 pr-10 rounded-full text-[14px] text-[#171923] placeholder:text-[#687084] focus:outline-none focus:ring-2 focus:ring-[#6A4DF5]/35"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchQueryChange('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center text-[#596072] hover:bg-white"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Collapsible Frosted Filter Panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="liquid-glass mt-3.5 p-4 rounded-[22px] flex flex-wrap items-center justify-between gap-4 max-w-2xl"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[12.5px] font-semibold text-[#596072] mr-1">Sort:</span>
                {(
                  [
                    { id: 'recommended', label: 'Recommended' },
                    { id: 'price-asc', label: 'Lowest ₹/km' },
                    { id: 'seats-desc', label: 'Most Seats' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSortBy(opt.id)}
                    className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold transition-all whitespace-nowrap ${
                      sortBy === opt.id
                        ? 'liquid-btn-primary'
                        : 'liquid-pill text-[#2C3142]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[12.5px] font-semibold text-[#596072] mr-1">Seats:</span>
                {[0, 4, 6, 7, 12].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setMinSeats(s)}
                    className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold transition-all whitespace-nowrap tabular-nums ${
                      minSeats === s
                        ? 'liquid-btn-secondary'
                        : 'liquid-pill text-[#2C3142]'
                    }`}
                  >
                    {s === 0 ? 'Any' : `${s}+`}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Category Tabs + Toast/Tabs Segmented Pricing Toggle */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => onCategoryChange(category)}
                  className={`relative h-10 px-5 rounded-full text-[13.5px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'text-white'
                      : 'liquid-pill text-[#2A3042] hover:text-[#6A4DF5]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="fleetCategoryPill"
                      transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                      className="liquid-btn-primary absolute inset-0 rounded-full"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>

          <div className="liquid-track flex items-center gap-1 p-1 rounded-full shrink-0">
            {(
              [
                { id: 'per-km', label: 'Per km' },
                { id: 'est-100km', label: '100 km Est.' },
              ] as const
            ).map((mode) => {
              const active = priceMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setPriceMode(mode.id)}
                  className={`relative h-8 px-3.5 rounded-full text-[12px] font-semibold transition-colors whitespace-nowrap ${
                    active ? 'text-[#171923]' : 'text-[#545C70] hover:text-[#171923]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="priceModePill"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="liquid-pill absolute inset-0 rounded-full border-b-2 border-b-[#6A4DF5]"
                    />
                  )}
                  <span className="relative z-10">{mode.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Desktop Split: Left 7 cols Frosted Fleet Grid, Right 5 cols Live Glass Detail */}
        <div className="mt-5 lg:grid lg:grid-cols-12 lg:gap-7 lg:items-start">
          <div className="lg:col-span-7">
            {filteredVehicles.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="liquid-glass rounded-[26px] p-10 text-center"
              >
                <p className="text-[20px] font-bold text-[#171923]">
                  No vehicles match your filter
                </p>
                <p className="text-[14px] text-[#596072] mt-1.5">
                  Try clearing your search or switching back to all categories.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onCategoryChange('All');
                    onSearchQueryChange('');
                    setMinSeats(0);
                    setSortBy('recommended');
                  }}
                  className="liquid-btn-primary mt-4 px-5 h-10 rounded-full text-sm font-semibold"
                >
                  Reset Filters
                </button>
              </motion.div>
            ) : (
              <motion.div layout className="grid grid-cols-2 gap-3.5 sm:gap-4">
                <AnimatePresence mode="popLayout">
                  {filteredVehicles.map((vehicle, idx) => {
                    const isFav = favoriteIds.includes(vehicle.id);
                    const isSelectedOnDesktop = desktopPreviewVehicle.id === vehicle.id;
                    const trip100Fare = vehicle.baseFare + 100 * vehicle.ratePerKm;

                    return (
                      <motion.article
                        key={vehicle.id}
                        layout
                        initial={{ opacity: 0, y: 18, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{
                          duration: 0.34,
                          delay: idx * 0.04,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        whileHover={{ y: -5 }}
                        whileTap={{ scale: 0.985 }}
                        onClick={() => {
                          setDesktopPreviewId(vehicle.id);
                          if (window.innerWidth < 1024) {
                            onSelectVehicle(vehicle);
                          }
                        }}
                        className={`liquid-glass group cursor-pointer rounded-[26px] p-3.5 sm:p-4 relative flex flex-col justify-between transition-shadow ${
                          isSelectedOnDesktop
                            ? 'lg:ring-2 lg:ring-[#6A4DF5]/45'
                            : ''
                        }`}
                      >
                        {/* Top Row: Rating & Heart Pill */}
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="liquid-pill px-2.5 py-1 rounded-full inline-flex items-center gap-1 text-[11.5px] font-bold text-[#171923] tabular-nums">
                            <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                            {vehicle.rating.toFixed(1)}
                          </span>
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.8 }}
                            animate={isFav ? { scale: [1, 1.32, 1] } : { scale: 1 }}
                            transition={{ duration: 0.3 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleFavorite(vehicle.id);
                            }}
                            className="liquid-pill w-9 h-9 rounded-full flex items-center justify-center"
                            aria-label={
                              isFav
                                ? `Remove ${vehicle.name} from favorites`
                                : `Save ${vehicle.name} to favorites`
                            }
                          >
                            <Heart
                              className={`w-[17px] h-[17px] transition-colors ${
                                isFav
                                  ? 'fill-[#6A4DF5] text-[#6A4DF5]'
                                  : 'text-[#596072]'
                              }`}
                              strokeWidth={2}
                            />
                          </motion.button>
                        </div>

                        {/* Studio Car Image inside soft framed stage */}
                        <div className="w-full aspect-[4/3] flex items-center justify-center overflow-hidden rounded-[18px] bg-[#F4ECD8]/90 border border-white/80 mb-3">
                          <img
                            src={vehicle.studioImage}
                            alt={vehicle.detailTitle}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-contain group-hover:scale-108 group-hover:-translate-y-0.5 transition-transform duration-300"
                          />
                        </div>

                        {/* Vehicle Meta & Animated Fare + Specular Violet CTA */}
                        <div>
                          <h2 className="text-[16px] sm:text-[17px] font-bold text-[#171923] leading-snug">
                            {vehicle.name}
                          </h2>
                          <p className="text-[12px] sm:text-[12.5px] text-[#596072] mt-0.5 tabular-nums">
                            {vehicle.tagline} · {vehicle.seats} Seats
                          </p>

                          <div className="mt-3 pt-2.5 border-t border-white/60 flex items-center justify-between gap-2">
                            <div className="overflow-hidden">
                              <AnimatePresence mode="popLayout">
                                {priceMode === 'per-km' ? (
                                  <motion.span
                                    key="per-km"
                                    initial={{ y: 10, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    exit={{ y: -10, opacity: 0 }}
                                    transition={{ duration: 0.18 }}
                                    className="inline-block text-[17px] sm:text-[18px] font-bold tabular-nums text-[#171923]"
                                  >
                                    ₹{vehicle.ratePerKm}
                                    <span className="text-[12.5px] font-medium text-[#596072]">
                                      /km
                                    </span>
                                  </motion.span>
                                ) : (
                                  <motion.span
                                    key="est-100km"
                                    initial={{ y: 10, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    exit={{ y: -10, opacity: 0 }}
                                    transition={{ duration: 0.18 }}
                                    className="inline-block text-[16px] sm:text-[17px] font-bold tabular-nums text-[#6A4DF5]"
                                  >
                                    ₹{trip100Fare.toLocaleString('en-IN')}
                                  </motion.span>
                                )}
                              </AnimatePresence>
                            </div>
                            <motion.button
                              type="button"
                              whileHover={{ rotate: 90, scale: 1.08 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={(e) => {
                                e.stopPropagation();
                                onQuickBook(vehicle, activeTripType);
                              }}
                              className="liquid-btn-primary w-10 h-10 rounded-full flex items-center justify-center"
                              aria-label={`Quick book ${vehicle.name}`}
                            >
                              <Plus className="w-5 h-5" strokeWidth={2.3} />
                            </motion.button>
                          </div>
                        </div>
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            )}

            {/* Iridescent Liquid Glass "Travel Beyond Limits" Outstation Banner */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.985 }}
              onClick={() => setShowRoutesDrawer((prev) => !prev)}
              className="liquid-glass-iridescent mt-5 w-full text-left relative rounded-[26px] overflow-hidden h-[150px] sm:h-[168px] group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6A4DF5]"
            >
              <img
                src={SCENIC_OUTSTATION_URL}
                alt="Travel Beyond Limits across Tamil Nadu mountains with Sri Murugan Cabs"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-[70%_58%] group-hover:scale-[1.05] transition-transform duration-700"
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(96deg, rgba(248,225,214,0.96) 0%, rgba(235,230,248,0.9) 44%, rgba(182,226,244,0.45) 72%, rgba(255,255,255,0.06) 100%)',
                }}
              />
              <div className="relative z-10 h-full p-5 sm:p-6 flex flex-col justify-center max-w-[290px]">
                <div className="flex items-start gap-2.5">
                  <motion.div
                    animate={{ y: [0, -3, 0] }}
                    transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <MapPin
                      className="w-5 h-5 text-[#6A4DF5] shrink-0 mt-1"
                      strokeWidth={2.3}
                    />
                  </motion.div>
                  <div>
                    <p className="text-[21px] sm:text-[24px] leading-[1.15] font-bold text-[#171923]">
                      Travel
                      <br />
                      Beyond Limits
                    </p>
                    <p className="text-[12.5px] sm:text-[13px] text-[#4C5366] mt-1 font-medium">
                      With Sri Murugan Cabs · Tap for routes
                    </p>
                  </div>
                </div>
              </div>
            </motion.button>

            {/* Expandable Outstation Routes Drawer */}
            <AnimatePresence>
              {showRoutesDrawer && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.98 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="liquid-glass mt-4 rounded-[24px] p-4 sm:p-5"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h3 className="text-[18px] font-bold text-[#171923]">
                        Popular Outstation Packages
                      </h3>
                      <p className="text-[12.5px] text-[#596072]">
                        Tap any route to book with instant fare estimate
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowRoutesDrawer(false)}
                      className="liquid-pill w-9 h-9 rounded-full flex items-center justify-center text-[#596072]"
                      aria-label="Close outstation routes"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="space-y-2">
                    {POPULAR_ROUTES.map((route) => {
                      const recVehicle =
                        vehicles.find((v) => v.id === route.recommendedVehicleId) || vehicles[0];
                      const fare = recVehicle.baseFare + route.distanceKm * recVehicle.ratePerKm;
                      return (
                        <motion.button
                          key={route.id}
                          type="button"
                          whileHover={{ x: 4 }}
                          onClick={() => onQuickBook(recVehicle, route.tripType, route)}
                          className="liquid-pill w-full p-3 rounded-[18px] flex items-center justify-between gap-3 text-left"
                        >
                          <div className="min-w-0">
                            <p className="text-[14px] font-bold text-[#171923] truncate">
                              {route.from.split(',')[0]} → {route.to.split(',')[0]}
                            </p>
                            <p className="text-[12px] text-[#596072] tabular-nums mt-0.5">
                              {route.distanceKm} km · {route.duration} · {recVehicle.name}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[14.5px] font-bold tabular-nums text-[#6A4DF5]">
                              ₹{fare.toLocaleString('en-IN')}
                            </span>
                            <ArrowRight className="w-4 h-4 text-[#6A4DF5]" />
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Desktop Right Pane: Live Liquid Glass Vehicle Detail */}
          <aside className="hidden lg:block lg:col-span-5 sticky top-6">
            <div className="liquid-glass rounded-[30px] overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={desktopPreviewVehicle.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                >
                  <VehicleDetailContent
                    vehicle={desktopPreviewVehicle}
                    isFavorite={favoriteIds.includes(desktopPreviewVehicle.id)}
                    onToggleFavorite={() => onToggleFavorite(desktopPreviewVehicle.id)}
                    onBookNow={() => onQuickBook(desktopPreviewVehicle, activeTripType)}
                    compactDesktop
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
