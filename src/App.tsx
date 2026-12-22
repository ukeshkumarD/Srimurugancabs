import React, { useEffect, useState } from 'react';
import {
  CarFront,
  Heart,
  History,
  Home,
  Lock,
  Phone,
  Plus,
  ShieldCheck,
  User,
} from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { BookRideScreen } from './components/BookRideScreen';
import { BookingModal } from './components/BookingModal';
import { CabChatbot } from './components/CabChatbot';
import { HistoryScreen } from './components/HistoryScreen';
import { HomeScreen } from './components/HomeScreen';
import { LoginScreen } from './components/LoginScreen';
import { NotificationsSheet } from './components/NotificationsSheet';
import { OffersScreen } from './components/OffersScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { AdminPortalScreen } from './components/AdminPortalScreen';
import { VehicleDetailScreen } from './components/VehicleDetailScreen';
import {
  BRAND_LOGO_URL,
  INITIAL_BOOKINGS,
  INITIAL_NOTIFICATIONS,
  VEHICLES,
} from './data/fleetData';
import {
  cancelMyBookingInFirestore,
  checkUserIsAdmin,
  createBookingRecord,
  signOutAdmin,
  subscribeToAuthState,
  subscribeToMyBookings,
  subscribeToPublicTariffs,
} from './firebase';
import {
  AppTab,
  Booking,
  NotificationItem,
  PromoOffer,
  RoutePreset,
  TripType,
  Vehicle,
  VehicleCategory,
} from './types/cab';

const STORAGE_BOOKINGS_KEY = 'sm_cabs_bookings_v1';
const STORAGE_FAVORITES_KEY = 'sm_cabs_favorites_v1';
const STORAGE_RATES_KEY = 'sm_cabs_vehicle_rates_v1';

function loadInitialVehicles(): Vehicle[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_RATES_KEY);
    if (!raw) return VEHICLES;
    const saved = JSON.parse(raw) as Record<
      string,
      Partial<Pick<Vehicle, 'ratePerKm' | 'baseFare' | 'driverAllowancePerDay'>>
    >;
    return VEHICLES.map((v) => {
      const override = saved?.[v.id];
      if (!override) return v;
      return {
        ...v,
        ratePerKm:
          typeof override.ratePerKm === 'number' && override.ratePerKm >= 5
            ? override.ratePerKm
            : v.ratePerKm,
        baseFare:
          typeof override.baseFare === 'number' && override.baseFare >= 0
            ? override.baseFare
            : v.baseFare,
        driverAllowancePerDay:
          typeof override.driverAllowancePerDay === 'number' &&
          override.driverAllowancePerDay >= 0
            ? override.driverAllowancePerDay
            : v.driverAllowancePerDay,
      };
    });
  } catch {
    return VEHICLES;
  }
}

function loadInitialBookings(): Booking[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_BOOKINGS_KEY);
    if (!raw) return INITIAL_BOOKINGS;
    const parsed = JSON.parse(raw) as Booking[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_BOOKINGS;
  } catch {
    return INITIAL_BOOKINGS;
  }
}

function loadInitialFavorites(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_FAVORITES_KEY);
    if (!raw) return ['sedan'];
    const parsed = JSON.parse(raw) as string[];
    return Array.isArray(parsed) ? parsed : ['sedan'];
  } catch {
    return ['sedan'];
  }
}

function isAdminRouteRequested(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  const path = window.location.pathname.replace(/\/+$/, '');
  return (
    path === '/admin' ||
    window.location.hash === '#admin' ||
    params.get('admin') === '1'
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>(() =>
    isAdminRouteRequested() ? 'settings' : 'home'
  );
  const [selectedCategory, setSelectedCategory] = useState<VehicleCategory>('All');
  const [activeTripType, setActiveTripType] = useState<TripType>('local');
  const [searchQuery, setSearchQuery] = useState('');
  const [detailVehicle, setDetailVehicle] = useState<Vehicle | null>(null);

  const [vehicles, setVehicles] = useState<Vehicle[]>(loadInitialVehicles);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(loadInitialFavorites);
  const [bookings, setBookings] = useState<Booking[]>(loadInitialBookings);
  const [cloudBookings, setCloudBookings] = useState<Booking[]>([]);
  const [notifications, setNotifications] =
    useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState<FirebaseUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isCheckingAdmin, setIsCheckingAdmin] = useState(false);
  const [enteredAsGuest, setEnteredAsGuest] = useState(false);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  const [bookingModalState, setBookingModalState] = useState<{
    isOpen: boolean;
    vehicle: Vehicle;
    tripType: TripType;
    preset: RoutePreset | null;
    promoCode: string;
  }>({
    isOpen: false,
    vehicle: vehicles[0],
    tripType: 'local',
    preset: null,
    promoCode: '',
  });

  // Subscribe to public Firestore tariff document for live pricing across all users
  useEffect(() => {
    const unsubscribe = subscribeToPublicTariffs(
      (rates) => {
        if (!rates) return;
        setVehicles(
          VEHICLES.map((v) => {
            const override = rates[v.id];
            if (!override) return v;
            return {
              ...v,
              ratePerKm:
                typeof override.ratePerKm === 'number' && override.ratePerKm >= 5
                  ? override.ratePerKm
                  : v.ratePerKm,
              baseFare:
                typeof override.baseFare === 'number' && override.baseFare >= 0
                  ? override.baseFare
                  : v.baseFare,
              driverAllowancePerDay:
                typeof override.driverAllowancePerDay === 'number' &&
                override.driverAllowancePerDay >= 0
                  ? override.driverAllowancePerDay
                  : v.driverAllowancePerDay,
            };
          })
        );
      },
      () => {
        // Fallback to cached local rates if offline
      }
    );
    return unsubscribe;
  }, []);

  // Track Firebase Admin authentication status
  useEffect(() => {
    const unsubscribe = subscribeToAuthState(async (user) => {
      setAuthUser(user);
      setAuthReady(true);
      if (!user) {
        setIsAdmin(false);
        setIsCheckingAdmin(false);
        return;
      }
      setIsCheckingAdmin(true);
      const adminOk = await checkUserIsAdmin(user);
      setIsAdmin(adminOk);
      setIsCheckingAdmin(false);
    });
    return unsubscribe;
  }, []);

  // Subscribe to signed-in rider's live bookings from Firestore
  useEffect(() => {
    const uid = authUser?.uid;
    const verified = authUser?.emailVerified;
    if (!uid || !verified) {
      setCloudBookings([]);
      return;
    }
    const unsubscribe = subscribeToMyBookings(
      uid,
      VEHICLES,
      (items) => setCloudBookings(items),
      () => {
        // Leave local bookings intact on transient errors
      }
    );
    return unsubscribe;
  }, [authUser?.uid, authUser?.emailVerified]);

  // Support #admin hash routing
  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#admin') {
        setDetailVehicle(null);
        setActiveTab('settings');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    try {
      const rateMap = Object.fromEntries(
        vehicles.map((v) => [
          v.id,
          {
            ratePerKm: v.ratePerKm,
            baseFare: v.baseFare,
            driverAllowancePerDay: v.driverAllowancePerDay,
          },
        ])
      );
      window.localStorage.setItem(STORAGE_RATES_KEY, JSON.stringify(rateMap));
    } catch {
      // Ignore storage quota errors
    }
  }, [vehicles]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_BOOKINGS_KEY, JSON.stringify(bookings));
    } catch {
      // Ignore storage quota errors
    }
  }, [bookings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_FAVORITES_KEY,
        JSON.stringify(favoriteIds)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [favoriteIds]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleToggleFavorite = (vehicleId: string) => {
    setFavoriteIds((prev) =>
      prev.includes(vehicleId)
        ? prev.filter((id) => id !== vehicleId)
        : [...prev, vehicleId]
    );
  };

  const handleNavigateToBook = (
    category: VehicleCategory = 'All',
    tripType: TripType = 'local'
  ) => {
    setDetailVehicle(null);
    setSelectedCategory(category);
    setActiveTripType(tripType);
    setActiveTab('book');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchSubmit = (query: string) => {
    setDetailVehicle(null);
    setSearchQuery(query);
    setSelectedCategory('All');
    setActiveTab('book');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectVehicle = (vehicle: Vehicle) => {
    setDetailVehicle(vehicle);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenBookingModal = (
    vehicle: Vehicle,
    tripType: TripType = 'local',
    preset: RoutePreset | null = null,
    promoCode = ''
  ) => {
    setBookingModalState({
      isOpen: true,
      vehicle,
      tripType,
      preset,
      promoCode,
    });
  };

  const mergedBookings = (() => {
    if (!authUser) return bookings;
    const cloudIds = new Set(cloudBookings.map((b) => b.id));
    const localOnly = bookings.filter((b) => !cloudIds.has(b.id) && !b.syncedToCloud);
    return [...cloudBookings, ...localOnly].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
  })();

  const handleBookingConfirmed = (newBooking: Booking) => {
    const enrichedBooking: Booking = authUser
      ? {
          ...newBooking,
          ownerId: authUser.uid,
          customerName: authUser.displayName || 'Customer',
          customerEmail: authUser.email || '',
          syncedToCloud: Boolean(authUser.emailVerified),
        }
      : newBooking;

    setBookings((prev) => [enrichedBooking, ...prev]);

    if (authUser && authUser.emailVerified) {
      void createBookingRecord(enrichedBooking, authUser).catch(() => {
        // Keep local copy if offline/transient failure
      });
    }

    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: `Confirmed: ${newBooking.vehicleName}`,
        body: `${newBooking.driverName} (${newBooking.plateNumber}) assigned for ${newBooking.date} at ${newBooking.time}. OTP: ${newBooking.otp}`,
        timeAgo: 'Just now',
        read: false,
        actionTab: 'history',
      },
      ...prev,
    ]);
  };

  const handleCancelBooking = (bookingId: string) => {
    const isCloud = cloudBookings.some((b) => b.id === bookingId);
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: 'cancelled' } : b))
    );
    if (isCloud) {
      void cancelMyBookingInFirestore(bookingId).catch(() => {
        // Optimistic update already visible
      });
    }
  };

  const handleRebook = (vehicle: Vehicle, booking: Booking) => {
    handleOpenBookingModal(vehicle, booking.tripType, {
      id: `rebook-${booking.id}`,
      from: booking.pickup,
      to: booking.dropoff,
      distanceKm: booking.distanceKm,
      duration: 'Est.',
      tripType: booking.tripType,
      recommendedVehicleId: vehicle.id,
    });
  };

  const handleApplyOffer = (offer: PromoOffer) => {
    const tripType: TripType =
      offer.applicableTrip === 'all' ? 'outstation' : offer.applicableTrip;
    const defaultVehicle =
      offer.code === 'MURUGAN20' ? vehicles[2] || vehicles[0] : vehicles[0];
    handleOpenBookingModal(defaultVehicle, tripType, null, offer.code);
  };

  const handleQuickBookSavedPlace = (destination: string) => {
    const isAirport = destination.toLowerCase().includes('airport');
    const isPalani = destination.toLowerCase().includes('palani');
    handleOpenBookingModal(
      isPalani ? vehicles[2] || vehicles[0] : vehicles[0],
      isAirport ? 'airport' : isPalani ? 'outstation' : 'local',
      {
        id: 'saved-place',
        from:
          destination === 'T. Nagar, Chennai'
            ? 'Chennai International Airport (MAA)'
            : 'T. Nagar, Chennai',
        to: destination,
        distanceKm: isPalani ? 492 : 16,
        duration: isPalani ? '8h 20m' : '35m',
        tripType: isAirport ? 'airport' : isPalani ? 'outstation' : 'local',
        recommendedVehicleId: isPalani ? 'innova' : 'sedan',
      }
    );
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleSelectNotification = (notif: NotificationItem) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
    );
    setIsNotificationsOpen(false);
    if (notif.actionTab) {
      setDetailVehicle(null);
      setActiveTab(notif.actionTab);
    }
  };

  const navItems: Array<{
    id: AppTab;
    label: string;
    desktopLabel: string;
    icon: (active: boolean) => React.ReactNode;
  }> = [
    {
      id: 'home',
      label: 'Home',
      desktopLabel: 'Home',
      icon: (active) => (
        <Home
          className="w-[20px] h-[20px]"
          strokeWidth={active ? 2.25 : 1.8}
          fill={active ? 'currentColor' : 'none'}
        />
      ),
    },
    {
      id: 'book',
      label: 'Book',
      desktopLabel: 'Book Your Ride',
      icon: (active) => (
        <CarFront
          className="w-[20px] h-[20px]"
          strokeWidth={active ? 2.25 : 1.8}
        />
      ),
    },
    {
      id: 'history',
      label: 'History',
      desktopLabel: 'Ride History',
      icon: (active) => (
        <History
          className="w-[20px] h-[20px]"
          strokeWidth={active ? 2.25 : 1.8}
        />
      ),
    },
    {
      id: 'offers',
      label: 'Offers',
      desktopLabel: 'Offers',
      icon: (active) => (
        <Heart
          className="w-[20px] h-[20px]"
          strokeWidth={active ? 2.25 : 1.8}
          fill={active ? 'currentColor' : 'none'}
        />
      ),
    },
    {
      id: 'profile',
      label: 'Profile',
      desktopLabel: 'Profile',
      icon: (active) => (
        <User
          className="w-[20px] h-[20px]"
          strokeWidth={active ? 2.25 : 1.8}
        />
      ),
    },
  ];

  const handleTabSelect = (tab: AppTab) => {
    setDetailVehicle(null);
    setActiveTab(tab);
    if (tab !== 'settings') {
      const cleanPath =
        window.location.pathname.replace(/\/+$/, '') === '/admin'
          ? '/'
          : window.location.pathname;
      const params = new URLSearchParams(window.location.search);
      params.delete('admin');
      const query = params.toString() ? `?${params.toString()}` : '';
      const hash = window.location.hash === '#admin' ? '' : window.location.hash;
      if (
        cleanPath !== window.location.pathname ||
        query !== window.location.search ||
        hash !== window.location.hash
      ) {
        window.history.replaceState(null, '', `${cleanPath}${query}${hash}`);
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeDetailVehicle = detailVehicle
    ? vehicles.find((v) => v.id === detailVehicle.id) || detailVehicle
    : null;

  const viewKey = activeDetailVehicle
    ? `detail-${activeDetailVehicle.id}`
    : `tab-${activeTab}`;

  const handleRiderSignOut = async () => {
    await signOutAdmin();
    setEnteredAsGuest(false);
    setDetailVehicle(null);
    setActiveTab('home');
  };

  const quotaBanner = gmpQuotaExceeded ? (
    <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
      <span>
        Google Maps Platform quota reached. If you are the app owner, visit{' '}
        <a
          href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
          target="_blank"
          rel="noopener noreferrer"
          className="underline font-semibold text-amber-950 hover:text-amber-800"
        >
          maps developer site
        </a>{' '}
        for instructions to update your account.
      </span>
    </div>
  ) : null;

  if (activeTab === 'settings') {
    return (
      <MotionConfig reducedMotion="user">
        {quotaBanner}
        <AdminPortalScreen
          vehicles={vehicles}
          authReady={authReady}
          authUser={authUser}
          isAdmin={isAdmin}
          isCheckingAdmin={isCheckingAdmin}
          onExitAdmin={() => handleTabSelect('home')}
        />
      </MotionConfig>
    );
  }

  if (!authReady) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-gradient-to-br from-[#F1ECE8] via-[#E8ECF2] to-[#E2EBF0]">
        <div className="liquid-glass rounded-[28px] px-8 py-7 text-center">
          <img
            src={BRAND_LOGO_URL}
            alt="SM Cabs"
            referrerPolicy="no-referrer"
            className="h-12 w-auto mx-auto object-contain animate-pulse"
          />
          <p className="mt-3 text-[13.5px] font-semibold text-[#4B5264]">
            Loading Sri Murugan Cabs...
          </p>
        </div>
      </div>
    );
  }

  if (!authUser && !enteredAsGuest) {
    return (
      <MotionConfig reducedMotion="user">
        <LoginScreen
          onContinueAsGuest={() => setEnteredAsGuest(true)}
          onLoginSuccess={() => setActiveTab('home')}
          onOpenAdminPortal={() => {
            window.history.replaceState(null, '', `${window.location.pathname}#admin`);
            setActiveTab('settings');
          }}
        />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      {quotaBanner}
      <div className="min-h-dvh relative text-[#171923] lg:flex bg-gradient-to-br from-[#F1ECE8] via-[#E8ECF2] to-[#E2EBF0] overflow-x-clip">
        {/* Ambient Studio Prismatic Refraction Orbs behind Frosted Glass Panels */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
          <motion.div
            animate={{ x: [0, 35, 0], y: [0, 25, 0], scale: [1, 1.08, 1] }}
            transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-[#F7C5AE]/45 blur-[95px]"
          />
          <motion.div
            animate={{ x: [0, -40, 0], y: [0, 35, 0], scale: [1, 1.1, 1] }}
            transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-[12%] right-[-8%] w-[460px] h-[460px] rounded-full bg-[#8D74FF]/30 blur-[105px]"
          />
          <motion.div
            animate={{ x: [0, 30, 0], y: [0, -30, 0], scale: [1, 1.06, 1] }}
            transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute bottom-[-10%] left-[22%] w-[440px] h-[440px] rounded-full bg-[#5AD4CE]/32 blur-[100px]"
          />
        </div>

        {/* Desktop Frosted Liquid Glass Navigation Rail */}
        <aside className="hidden lg:flex lg:flex-col lg:justify-between lg:w-[264px] lg:shrink-0 lg:sticky lg:top-0 lg:h-dvh p-4 z-20">
          <div className="liquid-glass rounded-[30px] h-full p-4 flex flex-col justify-between">
            <div>
              {/* Brand Logo Crest (transparent cutout directly on glass) */}
              <motion.button
                type="button"
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleTabSelect('home')}
                className="w-full flex items-center gap-3 px-2 py-1.5 rounded-[20px] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E52F6]"
              >
                <img
                  src={BRAND_LOGO_URL}
                  alt="SM Cabs"
                  referrerPolicy="no-referrer"
                  className="h-10 w-auto object-contain shrink-0 drop-shadow-[0_2px_4px_rgba(23,25,35,0.12)]"
                />
                <div className="min-w-0">
                  <p className="text-[15.5px] font-bold leading-tight text-[#171923] truncate">
                    Sri Murugan
                  </p>
                  <p className="text-[11.5px] font-medium text-[#6A4DF5]">
                    Tamil Nadu Cabs
                  </p>
                </div>
              </motion.button>

              {/* Primary Nav with Sliding Specular Violet Capsule */}
              <nav className="mt-6 space-y-1.5" aria-label="Main navigation">
                {navItems.map((item) => {
                  const isActive = !activeDetailVehicle && activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleTabSelect(item.id)}
                      className={`relative w-full h-11 px-4 rounded-full flex items-center gap-3 text-[14px] font-semibold transition-colors whitespace-nowrap ${
                        isActive
                          ? 'text-white'
                          : 'text-[#42485B] hover:bg-white/45 hover:text-[#171923]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="desktopNavPill"
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                          className="absolute inset-0 rounded-full liquid-btn-primary"
                        />
                      )}
                      <span className="relative z-10">{item.icon(isActive)}</span>
                      <span className="relative z-10">{item.desktopLabel}</span>
                    </button>
                  );
                })}
              </nav>

              {/* Quick Book Secondary Aqua Glass CTA */}
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleOpenBookingModal(vehicles[0], 'local')}
                className="liquid-btn-secondary liquid-shimmer mt-6 w-full h-11 rounded-full text-[14px] font-semibold flex items-center justify-center gap-2 transition-all"
              >
                <Plus className="w-4.5 h-4.5" strokeWidth={2.5} />
                <span>Quick Book Cab</span>
              </motion.button>

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => handleTabSelect('settings')}
                  className="mt-2.5 w-full h-10 rounded-full bg-[#0F172A] hover:bg-[#1E293B] text-white text-[13px] font-semibold flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  <ShieldCheck className="w-4 h-4 text-[#5EEAD4]" />
                  <span>Admin Console</span>
                  <Lock className="w-3 h-3 text-slate-300" />
                </button>
              )}
            </div>

            {/* Bottom 24/7 Dispatch Card */}
            <div className="liquid-glass-iridescent rounded-[22px] p-4">
              <p className="text-[12.5px] font-bold text-[#171923]">
                24/7 Dispatch Desk
              </p>
              <p className="text-[11.5px] text-[#4B5264] mt-0.5 leading-snug">
                Chennai · Madurai · Coimbatore · Trichy
              </p>
              <a
                href="tel:+914424801122"
                className="mt-2.5 liquid-pill h-9 px-3 rounded-full inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#171923] hover:text-[#6A4DF5] transition-colors tabular-nums"
              >
                <Phone className="w-3.5 h-3.5 text-[#6A4DF5]" />
                <span>+91 44 2480 1122</span>
              </a>
            </div>
          </div>
        </aside>

        {/* Main Content Stage */}
        <main className="relative z-10 flex-1 min-w-0 w-full max-w-[1280px] mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={viewKey}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="min-h-full"
            >
              {activeDetailVehicle ? (
                <VehicleDetailScreen
                  vehicle={activeDetailVehicle}
                  isFavorite={favoriteIds.includes(activeDetailVehicle.id)}
                  onToggleFavorite={() => handleToggleFavorite(activeDetailVehicle.id)}
                  onBack={() => setDetailVehicle(null)}
                  onBookNow={() =>
                    handleOpenBookingModal(activeDetailVehicle, activeTripType)
                  }
                />
              ) : activeTab === 'home' ? (
                <HomeScreen
                  vehicles={vehicles}
                  unreadNotificationsCount={unreadCount}
                  userDisplayName={authUser?.displayName}
                  userPhotoUrl={authUser?.photoURL}
                  onOpenNotifications={() => setIsNotificationsOpen(true)}
                  onOpenProfile={() => handleTabSelect('profile')}
                  onSearchSubmit={handleSearchSubmit}
                  onNavigateToBook={handleNavigateToBook}
                  onSelectVehicle={handleSelectVehicle}
                  onQuickBook={(vehicle, tripType, preset) =>
                    handleOpenBookingModal(vehicle, tripType || 'local', preset || null)
                  }
                />
              ) : activeTab === 'book' ? (
                <BookRideScreen
                  vehicles={vehicles}
                  selectedCategory={selectedCategory}
                  onCategoryChange={setSelectedCategory}
                  searchQuery={searchQuery}
                  onSearchQueryChange={setSearchQuery}
                  favoriteIds={favoriteIds}
                  onToggleFavorite={handleToggleFavorite}
                  onSelectVehicle={handleSelectVehicle}
                  onQuickBook={(vehicle, tripType, preset) =>
                    handleOpenBookingModal(vehicle, tripType || activeTripType, preset || null)
                  }
                  activeTripType={activeTripType}
                />
              ) : activeTab === 'history' ? (
                <HistoryScreen
                  vehicles={vehicles}
                  bookings={mergedBookings}
                  onCancelBooking={handleCancelBooking}
                  onRebook={handleRebook}
                  onBookNewRide={() => handleNavigateToBook('All', 'local')}
                />
              ) : activeTab === 'offers' ? (
                <OffersScreen onApplyOffer={handleApplyOffer} />
              ) : (
                <ProfileScreen
                  vehicles={vehicles}
                  favoriteIds={favoriteIds}
                  bookings={mergedBookings}
                  authUser={authUser}
                  isAdmin={isAdmin}
                  onSelectVehicle={handleSelectVehicle}
                  onQuickBookSavedPlace={handleQuickBookSavedPlace}
                  onOpenAdminPortal={() => handleTabSelect('settings')}
                  onOpenLogin={() => {
                    setEnteredAsGuest(false);
                    setActiveTab('home');
                  }}
                  onSignOut={handleRiderSignOut}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Mobile Floating Frosted Liquid Glass Bottom Dock */}
        <AnimatePresence>
          {!activeDetailVehicle && (
            <motion.nav
              initial={{ y: 72, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 72, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              className="lg:hidden fixed bottom-0 left-0 right-0 z-40 px-3 pb-3 pt-1 pointer-events-none"
              aria-label="Bottom navigation"
            >
              <div className="liquid-glass pointer-events-auto grid grid-cols-5 h-[62px] max-w-lg mx-auto px-1.5 rounded-[28px]">
                {navItems.map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleTabSelect(item.id)}
                      className={`relative flex flex-col items-center justify-center gap-1 min-h-[48px] rounded-2xl transition-colors ${
                        isActive ? 'text-[#6A4DF5]' : 'text-[#4F5669] hover:text-[#171923]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="mobileNavGlow"
                          transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                          className="liquid-pill absolute inset-x-1.5 inset-y-1.5 rounded-[18px]"
                        />
                      )}
                      <motion.span
                        animate={isActive ? { y: -1, scale: 1.08 } : { y: 0, scale: 1 }}
                        transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                        className="relative z-10"
                      >
                        {item.icon(isActive)}
                      </motion.span>
                      <span
                        className={`relative z-10 text-[10.5px] leading-none tracking-tight ${
                          isActive ? 'font-bold' : 'font-medium'
                        }`}
                      >
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>

        {/* Interactive Booking Modal / Bottom Sheet */}
        <BookingModal
          isOpen={bookingModalState.isOpen}
          vehicles={vehicles}
          initialVehicle={bookingModalState.vehicle}
          initialTripType={bookingModalState.tripType}
          initialPreset={bookingModalState.preset}
          initialPromoCode={bookingModalState.promoCode}
          onClose={() =>
            setBookingModalState((prev) => ({ ...prev, isOpen: false }))
          }
          onBookingConfirmed={handleBookingConfirmed}
          onViewHistory={() => handleTabSelect('history')}
        />

        {/* Interactive Notifications Drawer */}
        <NotificationsSheet
          isOpen={isNotificationsOpen}
          notifications={notifications}
          onClose={() => setIsNotificationsOpen(false)}
          onMarkAllRead={handleMarkAllRead}
          onSelectNotification={handleSelectNotification}
        />

        {/* Floating SM Cabs Chat Assistant */}
        {!bookingModalState.isOpen && !isNotificationsOpen && (
          <CabChatbot
            vehicles={vehicles}
            activeBookingsCount={
              mergedBookings.filter(
                (b) => b.status === 'upcoming' || b.status === 'ongoing'
              ).length
            }
            userDisplayName={authUser?.displayName}
            onOpenBooking={() => handleOpenBookingModal(vehicles[0], 'local')}
          />
        )}
      </div>
    </MotionConfig>
  );
}
