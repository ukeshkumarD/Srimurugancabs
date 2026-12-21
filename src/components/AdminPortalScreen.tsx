import React, { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowLeft,
  Briefcase,
  Calculator,
  CarFront,
  Check,
  Copy,
  History,
  IndianRupee,
  KeyRound,
  LayoutDashboard,
  Link2,
  Lock,
  LogIn,
  LogOut,
  Minus,
  Plus,
  RotateCcw,
  Save,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Snowflake,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { BRAND_LOGO_URL, VEHICLES as DEFAULT_VEHICLES } from '../data/fleetData';
import {
  ADMIN_OWNER_EMAIL,
  ExtraAdminEntry,
  addExtraAdmin,
  isOwnerUser,
  listExtraAdmins,
  removeExtraAdmin,
  saveAdminTariffs,
  signInAdminWithGoogle,
  signOutAdmin,
  subscribeToAllBookingsAdmin,
} from '../firebase';
import { Booking, Vehicle } from '../types/cab';
import { AdminRidesPanel } from './AdminRidesPanel';

type AdminSection = 'overview' | 'rides' | 'tariffs' | 'fleet' | 'access';

interface AdminPortalScreenProps {
  vehicles: Vehicle[];
  authReady: boolean;
  authUser: User | null;
  isAdmin: boolean;
  isCheckingAdmin: boolean;
  onExitAdmin: () => void;
}

const ADMIN_SECTIONS: Array<{
  id: AdminSection;
  label: string;
  shortLabel: string;
  icon: React.ReactNode;
}> = [
  {
    id: 'overview',
    label: 'Overview',
    shortLabel: 'Home',
    icon: <LayoutDashboard className="w-[18px] h-[18px]" />,
  },
  {
    id: 'rides',
    label: 'Rides & History',
    shortLabel: 'Rides',
    icon: <History className="w-[18px] h-[18px]" />,
  },
  {
    id: 'tariffs',
    label: 'Tariff & ₹/km Rates',
    shortLabel: 'Rates',
    icon: <SlidersHorizontal className="w-[18px] h-[18px]" />,
  },
  {
    id: 'fleet',
    label: 'Fleet Preview',
    shortLabel: 'Fleet',
    icon: <CarFront className="w-[18px] h-[18px]" />,
  },
  {
    id: 'access',
    label: 'Access & Link',
    shortLabel: 'Access',
    icon: <KeyRound className="w-[18px] h-[18px]" />,
  },
];

export const AdminPortalScreen: React.FC<AdminPortalScreenProps> = ({
  vehicles,
  authReady,
  authUser,
  isAdmin,
  isCheckingAdmin,
  onExitAdmin,
}) => {
  const [section, setSection] = useState<AdminSection>('overview');
  const [draftVehicles, setDraftVehicles] = useState<Vehicle[]>(vehicles);
  const [isSaving, setIsSaving] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [simKm, setSimKm] = useState(120);
  const [includeBata, setIncludeBata] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [extraAdmins, setExtraAdmins] = useState<ExtraAdminEntry[]>([]);
  const [isLoadingAdmins, setIsLoadingAdmins] = useState(false);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminLabel, setNewAdminLabel] = useState('');
  const [isUpdatingAdmins, setIsUpdatingAdmins] = useState(false);
  const [allBookings, setAllBookings] = useState<Booking[]>([]);
  const [isLoadingBookings, setIsLoadingBookings] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const isOwner = isOwnerUser(authUser);

  useEffect(() => {
    setDraftVehicles(vehicles);
  }, [vehicles]);

  useEffect(() => {
    if (!isAdmin) {
      setAllBookings([]);
      return;
    }
    setIsLoadingBookings(true);
    const unsubscribe = subscribeToAllBookingsAdmin(
      DEFAULT_VEHICLES,
      (list) => {
        setAllBookings(list);
        setIsLoadingBookings(false);
      },
      () => {
        setIsLoadingBookings(false);
        showToast('error', 'Could not load live bookings.');
      }
    );
    return unsubscribe;
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin || !isOwner || section !== 'access') return;
    let cancelled = false;
    setIsLoadingAdmins(true);
    listExtraAdmins()
      .then((list) => {
        if (!cancelled) setExtraAdmins(list);
      })
      .catch(() => {
        if (!cancelled) showToast('error', 'Could not load extra admins list.');
      })
      .finally(() => {
        if (!cancelled) setIsLoadingAdmins(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isAdmin, isOwner, section]);

  const hasUnsavedChanges = useMemo(
    () =>
      draftVehicles.some((dv) => {
        const live = vehicles.find((v) => v.id === dv.id);
        return (
          !live ||
          live.ratePerKm !== dv.ratePerKm ||
          live.baseFare !== dv.baseFare ||
          live.driverAllowancePerDay !== dv.driverAllowancePerDay
        );
      }),
    [draftVehicles, vehicles]
  );

  const minRate = useMemo(
    () => Math.min(...vehicles.map((v) => v.ratePerKm)),
    [vehicles]
  );
  const maxRate = useMemo(
    () => Math.max(...vehicles.map((v) => v.ratePerKm)),
    [vehicles]
  );

  const adminLoginUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/?admin=1` : '/?admin=1';

  const showToast = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    window.setTimeout(() => {
      setFeedback((prev) => (prev?.text === text ? null : prev));
    }, 3400);
  };

  const clampRate = (val: number, min: number, max: number) =>
    Math.min(max, Math.max(min, Math.round(val)));

  const updateDraft = (
    vehicleId: string,
    patch: Partial<Pick<Vehicle, 'ratePerKm' | 'baseFare' | 'driverAllowancePerDay'>>
  ) => {
    setDraftVehicles((prev) =>
      prev.map((v) => (v.id === vehicleId ? { ...v, ...patch } : v))
    );
  };

  const handleNumberChange = (
    vehicleId: string,
    field: 'ratePerKm' | 'baseFare' | 'driverAllowancePerDay',
    rawValue: string,
    min: number,
    max: number
  ) => {
    const parsed = Number(rawValue);
    if (Number.isNaN(parsed)) return;
    updateDraft(vehicleId, { [field]: clampRate(parsed, min, max) });
  };

  const handleSavePublish = async () => {
    setIsSaving(true);
    try {
      await saveAdminTariffs(draftVehicles);
      showToast('success', 'Live tariffs published to all customers');
    } catch {
      showToast('error', 'Failed to publish rates. Verify admin access.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    const defaultsMerged = draftVehicles.map((v) => {
      const def = DEFAULT_VEHICLES.find((d) => d.id === v.id);
      return def
        ? {
            ...v,
            ratePerKm: def.ratePerKm,
            baseFare: def.baseFare,
            driverAllowancePerDay: def.driverAllowancePerDay,
          }
        : v;
    });
    setDraftVehicles(defaultsMerged);
    setIsSaving(true);
    try {
      await saveAdminTariffs(defaultsMerged);
      showToast('success', 'Default tariffs restored & published');
    } catch {
      showToast('error', 'Failed to restore defaults.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSignIn = async () => {
    setIsSigningIn(true);
    setFeedback(null);
    try {
      await signInAdminWithGoogle();
    } catch {
      showToast('error', 'Google sign-in was cancelled or blocked.');
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOutAdmin();
  };

  const handleCopyAdminLink = async () => {
    try {
      await navigator.clipboard.writeText(adminLoginUrl);
      setCopiedLink(true);
      showToast('success', 'Admin login link copied');
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      showToast('error', 'Copy manually from the link box below');
    }
  };

  const handleAddAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminEmail.trim()) return;
    setIsUpdatingAdmins(true);
    try {
      const added = await addExtraAdmin(newAdminEmail, newAdminLabel);
      setExtraAdmins((prev) =>
        [...prev.filter((item) => item.email !== added.email), added].sort((a, b) =>
          a.email.localeCompare(b.email)
        )
      );
      setNewAdminEmail('');
      setNewAdminLabel('');
      showToast('success', `Granted admin access to ${added.email}`);
    } catch (err) {
      const message =
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : 'Could not add admin email. Check the address and try again.';
      showToast('error', message);
    } finally {
      setIsUpdatingAdmins(false);
    }
  };

  const handleRemoveAdmin = async (email: string) => {
    setIsUpdatingAdmins(true);
    try {
      await removeExtraAdmin(email);
      setExtraAdmins((prev) => prev.filter((item) => item.email !== email));
      showToast('success', `Removed admin access for ${email}`);
    } catch {
      showToast('error', 'Could not remove admin access.');
    } finally {
      setIsUpdatingAdmins(false);
    }
  };

  const AmbientBackdrop = () => (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
      <motion.div
        animate={{ x: [0, 30, 0], y: [0, 20, 0], scale: [1, 1.07, 1] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-28 -left-24 w-[440px] h-[440px] rounded-full bg-[#6A4DF5]/28 blur-[110px]"
      />
      <motion.div
        animate={{ x: [0, -35, 0], y: [0, 30, 0], scale: [1, 1.08, 1] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-[15%] right-[-10%] w-[460px] h-[460px] rounded-full bg-[#2DD4BF]/20 blur-[115px]"
      />
      <motion.div
        animate={{ x: [0, 25, 0], y: [0, -25, 0], scale: [1, 1.05, 1] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-[-12%] left-[25%] w-[420px] h-[420px] rounded-full bg-[#4F46E5]/26 blur-[110px]"
      />
    </div>
  );

  // Gate 1: Verifying session
  if (!authReady || isCheckingAdmin) {
    return (
      <div className="min-h-dvh relative bg-gradient-to-br from-[#0F172A] via-[#17203A] to-[#111827] text-white flex items-center justify-center p-4 overflow-x-clip">
        <AmbientBackdrop />
        <div className="relative z-10 max-w-md w-full rounded-[30px] border border-white/15 bg-white/8 backdrop-blur-2xl p-8 text-center shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#6A4DF5] to-[#38B2AE] mx-auto flex items-center justify-center animate-pulse">
            <Lock className="w-5 h-5 text-white" />
          </div>
          <p className="mt-4 text-[17px] font-bold">Verifying Administrator Access...</p>
          <p className="mt-1 text-[13px] text-slate-300">
            Checking your Google account permissions
          </p>
        </div>
      </div>
    );
  }

  // Gate 2: Standalone Admin Login Page (Zero customer sidebar, zero guest option)
  if (!authUser) {
    return (
      <div className="min-h-dvh relative bg-gradient-to-br from-[#0F172A] via-[#17203A] to-[#111827] text-white flex flex-col items-center justify-center p-4 sm:p-6 overflow-x-clip">
        <AmbientBackdrop />

        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 max-w-[440px] w-full rounded-[32px] border border-white/16 bg-white/10 backdrop-blur-2xl p-7 sm:p-8 shadow-[0_28px_70px_rgba(0,0,0,0.5)]"
        >
          <div className="flex items-center justify-between">
            <img
              src={BRAND_LOGO_URL}
              alt="SM Cabs"
              referrerPolicy="no-referrer"
              className="h-12 w-auto object-contain drop-shadow-[0_2px_10px_rgba(255,255,255,0.2)]"
            />
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/12 border border-white/20 text-[11px] font-bold tracking-wide text-[#5EEAD4]">
              <Lock className="w-3 h-3" />
              <span>ADMIN ONLY</span>
            </span>
          </div>

          <h1 className="mt-6 text-[28px] font-bold tracking-[-0.02em] text-white">
            Admin Console Login
          </h1>
          <p className="mt-2 text-[13.5px] text-slate-300 leading-relaxed">
            This private page is strictly for authorized Sri Murugan Cabs administrators to manage vehicle pricing and per-km rates.
          </p>

          <div className="mt-5 rounded-2xl border border-white/12 bg-black/20 p-3.5 space-y-2 text-[12.5px] text-slate-300">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#5EEAD4] shrink-0" />
              <span>Verified administrator Google account required</span>
            </div>
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[#A78BFA] shrink-0" />
              <span>Protected server-side by security rules</span>
            </div>
          </div>

          {feedback && (
            <p className="mt-4 px-3.5 py-2.5 rounded-2xl bg-[#7F1D1D]/45 border border-[#FCA5A5]/30 text-[12.5px] font-medium text-[#FECACA]">
              {feedback.text}
            </p>
          )}

          <motion.button
            type="button"
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.97 }}
            disabled={isSigningIn}
            onClick={handleSignIn}
            className="liquid-btn-primary liquid-shimmer mt-6 w-full h-12 rounded-full text-[14.5px] font-semibold flex items-center justify-center gap-2.5 disabled:opacity-65"
          >
            <LogIn className="w-4.5 h-4.5" />
            <span>{isSigningIn ? 'Signing in...' : 'Sign In as Admin with Google'}</span>
          </motion.button>

          <button
            type="button"
            onClick={onExitAdmin}
            className="mt-3 w-full h-10 rounded-full border border-white/15 bg-white/6 hover:bg-white/12 text-[13px] font-semibold text-slate-200 hover:text-white inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Customer App</span>
          </button>
        </motion.div>
      </div>
    );
  }

  // Gate 3: Signed in as non-admin customer -> Strictly Denied
  if (!isAdmin) {
    return (
      <div className="min-h-dvh relative bg-gradient-to-br from-[#0F172A] via-[#17203A] to-[#111827] text-white flex flex-col items-center justify-center p-4 sm:p-6 overflow-x-clip">
        <AmbientBackdrop />

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 max-w-[440px] w-full rounded-[32px] border border-[#FCA5A5]/25 bg-white/10 backdrop-blur-2xl p-7 sm:p-8 text-center shadow-[0_28px_70px_rgba(0,0,0,0.5)]"
        >
          <div className="w-14 h-14 rounded-full bg-[#EF4444]/20 border border-[#FCA5A5]/40 mx-auto flex items-center justify-center">
            <ShieldAlert className="w-7 h-7 text-[#FCA5A5]" />
          </div>
          <h1 className="mt-4 text-[25px] font-bold text-white">
            Admin Access Only
          </h1>
          <p className="mt-2 text-[13.5px] text-slate-300 leading-relaxed">
            You are signed in as{' '}
            <strong className="text-white break-all">{authUser.email}</strong>. This account does not have administrator permission to access the Admin Console.
          </p>

          <div className="mt-6 space-y-2.5">
            <button
              type="button"
              onClick={handleSignOut}
              className="liquid-btn-secondary w-full h-11 rounded-full text-[13.5px] font-semibold flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out &amp; Switch Account</span>
            </button>
            <button
              type="button"
              onClick={onExitAdmin}
              className="w-full h-11 rounded-full border border-white/15 bg-white/6 hover:bg-white/12 text-[13px] font-semibold text-slate-200 inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Customer App</span>
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // Verified Admin Console (Dedicated Standalone Full-Screen Dashboard)
  return (
    <div className="min-h-dvh relative text-[#171923] lg:flex bg-gradient-to-br from-[#E9ECF4] via-[#E3E7F2] to-[#DCE9EE] overflow-x-clip">
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
        <div className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-[#6A4DF5]/22 blur-[105px]" />
        <div className="absolute top-[20%] right-[-6%] w-[440px] h-[440px] rounded-full bg-[#38B2AE]/22 blur-[110px]" />
      </div>

      {/* Standalone Admin Sidebar (Desktop) */}
      <aside className="hidden lg:flex lg:flex-col lg:justify-between lg:w-[272px] lg:shrink-0 lg:sticky lg:top-0 lg:h-dvh p-4 z-20">
        <div className="rounded-[30px] h-full p-4 flex flex-col justify-between bg-[#0F172A] text-white shadow-[0_24px_60px_rgba(15,23,42,0.28)] border border-white/10">
          <div>
            <div className="flex items-center gap-3 px-2 py-1.5">
              <img
                src={BRAND_LOGO_URL}
                alt="SM Cabs"
                referrerPolicy="no-referrer"
                className="h-10 w-auto object-contain shrink-0"
              />
              <div className="min-w-0">
                <p className="text-[15px] font-bold leading-tight text-white truncate">
                  Admin Console
                </p>
                <p className="text-[11px] font-semibold text-[#5EEAD4] flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  <span>Verified Access</span>
                </p>
              </div>
            </div>

            <nav className="mt-7 space-y-1.5" aria-label="Admin navigation">
              {ADMIN_SECTIONS.map((item) => {
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSection(item.id)}
                    className={`relative w-full h-11 px-4 rounded-full flex items-center gap-3 text-[13.5px] font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'text-white'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="adminNavPill"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-full liquid-btn-primary"
                      />
                    )}
                    <span className="relative z-10">{item.icon}</span>
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="space-y-2.5 pt-4 border-t border-white/12">
            <div className="px-3 py-2.5 rounded-2xl bg-white/8">
              <p className="text-[11px] font-semibold text-slate-400">
                Signed in Admin
              </p>
              <p className="text-[12.5px] font-semibold text-white truncate mt-0.5">
                {authUser.email}
              </p>
            </div>
            <button
              type="button"
              onClick={onExitAdmin}
              className="w-full h-10 px-3.5 rounded-full bg-white/10 hover:bg-white/18 text-[12.5px] font-semibold text-white inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Customer App</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full h-10 px-3.5 rounded-full bg-[#EF4444]/15 hover:bg-[#EF4444]/25 text-[12.5px] font-semibold text-[#FCA5A5] inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Admin Workspace */}
      <main className="relative z-10 flex-1 min-w-0 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 lg:pt-7 pb-12">
        {/* Top Admin Header */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="lg:hidden w-10 h-10 rounded-2xl bg-[#0F172A] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-[#5EEAD4]" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-[24px] sm:text-[28px] font-bold tracking-[-0.02em] text-[#171923]">
                  {ADMIN_SECTIONS.find((s) => s.id === section)?.label}
                </h1>
                <span className="liquid-pill px-2.5 py-0.5 rounded-full text-[10.5px] font-bold text-[#6A4DF5] inline-flex items-center gap-1">
                  <Lock className="w-3 h-3 text-[#38B2AE]" />
                  <span>ADMIN ONLY</span>
                </span>
              </div>
              <p className="text-[12.5px] text-[#596072]">
                Sri Murugan Cabs · Private Administrator Dashboard
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <AnimatePresence>
              {feedback && (
                <motion.span
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 8 }}
                  className={`liquid-pill px-3.5 h-9 rounded-full inline-flex items-center gap-1.5 text-[12px] font-semibold ${
                    feedback.type === 'success' ? 'text-[#2D8E8A]' : 'text-[#C23E4B]'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{feedback.text}</span>
                </motion.span>
              )}
            </AnimatePresence>

            <button
              type="button"
              onClick={onExitAdmin}
              className="lg:hidden liquid-pill h-9 px-3.5 rounded-full text-[12.5px] font-semibold text-[#171923] inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>App</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="lg:hidden liquid-pill h-9 px-3.5 rounded-full text-[12.5px] font-semibold text-[#C23E4B] inline-flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        {/* Mobile Admin Section Tabs */}
        <div className="lg:hidden mt-4 grid grid-cols-5 gap-1 p-1.5 rounded-full liquid-glass">
          {ADMIN_SECTIONS.map((item) => {
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`h-9 rounded-full text-[11.5px] font-semibold flex items-center justify-center transition-colors ${
                  active
                    ? 'liquid-btn-primary text-white'
                    : 'text-[#4B5264] hover:text-[#171923]'
                }`}
              >
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Section Content */}
        <div className="mt-5">
          <AnimatePresence mode="wait">
            {section === 'rides' && (
              <motion.div
                key="admin-rides"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
              >
                <AdminRidesPanel
                  bookings={allBookings}
                  isLoading={isLoadingBookings}
                  onNotify={showToast}
                />
              </motion.div>
            )}

            {section === 'overview' && (
              <motion.div
                key="admin-overview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
                className="space-y-5"
              >
                {/* Live Bookings & Tariff KPIs */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                  <button
                    type="button"
                    onClick={() => setSection('rides')}
                    className="liquid-glass rounded-[24px] p-4 text-left hover:scale-[1.01] transition-transform"
                  >
                    <p className="text-[12px] font-semibold text-[#596072]">
                      Total Bookings
                    </p>
                    <p className="mt-1.5 text-[28px] font-bold tabular-nums text-[#6A4DF5]">
                      {allBookings.length}
                    </p>
                    <p className="text-[11.5px] font-semibold text-[#6A4DF5] mt-0.5">
                      View Rides &amp; History →
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSection('rides')}
                    className="liquid-glass rounded-[24px] p-4 text-left hover:scale-[1.01] transition-transform"
                  >
                    <p className="text-[12px] font-semibold text-[#596072]">
                      Active / On Trip
                    </p>
                    <p className="mt-1.5 text-[28px] font-bold tabular-nums text-[#2D8E8A]">
                      {
                        allBookings.filter(
                          (b) => b.status === 'upcoming' || b.status === 'ongoing'
                        ).length
                      }
                    </p>
                    <p className="text-[11.5px] text-[#596072] mt-0.5">
                      {allBookings.filter((b) => b.status === 'ongoing').length} picked up now
                    </p>
                  </button>
                  <div className="liquid-glass rounded-[24px] p-4">
                    <p className="text-[12px] font-semibold text-[#596072]">
                      Ride Revenue
                    </p>
                    <p className="mt-1.5 text-[26px] font-bold tabular-nums text-[#171923]">
                      ₹
                      {allBookings
                        .filter((b) => b.status !== 'cancelled')
                        .reduce((sum, b) => sum + b.totalFare, 0)
                        .toLocaleString('en-IN')}
                    </p>
                    <p className="text-[11.5px] text-[#596072] mt-0.5">
                      {allBookings.filter((b) => b.status === 'completed').length} completed rides
                    </p>
                  </div>
                  <div className="liquid-glass rounded-[24px] p-4">
                    <p className="text-[12px] font-semibold text-[#596072]">
                      Rates Range
                    </p>
                    <p className="mt-1.5 text-[24px] font-bold tabular-nums text-[#171923]">
                      ₹{minRate}–₹{maxRate}
                    </p>
                    <button
                      type="button"
                      onClick={() => setSection('tariffs')}
                      className="text-[11.5px] font-semibold text-[#6A4DF5] hover:underline mt-0.5"
                    >
                      {hasUnsavedChanges ? 'Draft Pending →' : 'Edit Rates →'}
                    </button>
                  </div>
                </div>

                {/* Live Fare Simulator */}
                <div className="liquid-glass-iridescent rounded-[28px] p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div className="flex items-center gap-2.5">
                      <span className="liquid-btn-primary w-10 h-10 rounded-full flex items-center justify-center shrink-0">
                        <Calculator className="w-4.5 h-4.5 text-white" />
                      </span>
                      <div>
                        <h2 className="text-[18px] font-bold text-[#171923]">
                          Live Fare Simulator
                        </h2>
                        <p className="text-[12.5px] text-[#4E5568]">
                          Check what customers pay with your live published rates
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIncludeBata((prev) => !prev)}
                      className={`h-9 px-3.5 rounded-full text-[12px] font-semibold transition-all ${
                        includeBata
                          ? 'liquid-btn-secondary text-white'
                          : 'liquid-pill text-[#171923]'
                      }`}
                    >
                      {includeBata ? 'Driver Bata Included' : 'Include Driver Bata'}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 mb-5">
                    <input
                      type="range"
                      min={10}
                      max={600}
                      step={10}
                      value={simKm}
                      onChange={(e) => setSimKm(Number(e.target.value))}
                      className="flex-1 min-w-[200px] accent-[#6A4DF5] cursor-pointer"
                      aria-label="Simulated trip distance in kilometers"
                    />
                    <div className="liquid-pill h-10 px-4 rounded-full inline-flex items-center gap-1.5 text-[14px] font-bold tabular-nums text-[#171923]">
                      <input
                        type="number"
                        min={1}
                        max={2000}
                        value={simKm}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          if (!Number.isNaN(v)) setSimKm(Math.max(1, Math.min(2000, v)));
                        }}
                        className="w-14 bg-transparent text-right focus:outline-none"
                      />
                      <span className="text-[#6A4DF5]">km</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {vehicles.map((v) => {
                      const total =
                        v.baseFare +
                        simKm * v.ratePerKm +
                        (includeBata ? v.driverAllowancePerDay : 0);
                      return (
                        <div
                          key={v.id}
                          className="liquid-pill rounded-[22px] p-4 flex flex-col justify-between"
                        >
                          <div>
                            <p className="text-[14px] font-bold text-[#171923]">
                              {v.name}
                            </p>
                            <p className="text-[11.5px] text-[#596072] tabular-nums">
                              Base ₹{v.baseFare} + ₹{v.ratePerKm}/km
                            </p>
                          </div>
                          <p className="mt-3 text-[24px] font-bold tabular-nums text-[#6A4DF5]">
                            ₹{total.toLocaleString('en-IN')}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Quick Admin Shortcuts */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setSection('tariffs')}
                    className="liquid-glass rounded-[24px] p-5 text-left hover:scale-[1.01] transition-transform"
                  >
                    <SlidersHorizontal className="w-5 h-5 text-[#6A4DF5]" />
                    <h3 className="mt-2.5 text-[16px] font-bold text-[#171923]">
                      Update Per-KM Tariffs
                    </h3>
                    <p className="mt-1 text-[12.5px] text-[#596072]">
                      Change ₹/km rate, base fare, and driver bata for every cab and publish live.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSection('access')}
                    className="liquid-glass rounded-[24px] p-5 text-left hover:scale-[1.01] transition-transform"
                  >
                    <Link2 className="w-5 h-5 text-[#38B2AE]" />
                    <h3 className="mt-2.5 text-[16px] font-bold text-[#171923]">
                      Admin Login Link &amp; Security
                    </h3>
                    <p className="mt-1 text-[12.5px] text-[#596072]">
                      Copy your private direct link to open this Admin Console anytime.
                    </p>
                  </button>
                </div>
              </motion.div>
            )}

            {section === 'tariffs' && (
              <motion.div
                key="admin-tariffs"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
                className="space-y-5"
              >
                {/* Publish Control Bar */}
                <div className="liquid-glass-iridescent rounded-[24px] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[15px] font-bold text-[#171923]">
                      {hasUnsavedChanges
                        ? 'You have unpublished fare changes'
                        : 'All vehicle tariffs are live and synced'}
                    </p>
                    <p className="text-[12.5px] text-[#4E5568]">
                      Publishing updates customer fares in real time across every device.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      disabled={isSaving}
                      onClick={handleResetDefaults}
                      className="liquid-pill h-10 px-4 rounded-full text-[13px] font-semibold text-[#171923] hover:text-[#6A4DF5] inline-flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-[#6A4DF5]" />
                      <span>Reset Defaults</span>
                    </motion.button>

                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      disabled={isSaving}
                      onClick={handleSavePublish}
                      className="liquid-btn-primary liquid-shimmer h-10 px-5 rounded-full text-[13.5px] font-semibold inline-flex items-center gap-2 disabled:opacity-60"
                    >
                      <Save className="w-4 h-4" />
                      <span>{isSaving ? 'Publishing...' : 'Publish Live Rates'}</span>
                    </motion.button>
                  </div>
                </div>

                {/* Per-Vehicle Tariff Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {draftVehicles.map((vehicle) => {
                    const sample100Km = vehicle.baseFare + 100 * vehicle.ratePerKm;
                    const sample250Km = vehicle.baseFare + 250 * vehicle.ratePerKm;

                    return (
                      <article
                        key={vehicle.id}
                        className="liquid-glass rounded-[28px] p-5 flex flex-col justify-between gap-4"
                      >
                        <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-white/60">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-16 h-12 rounded-2xl bg-[#F4ECD8]/90 border border-white/80 overflow-hidden shrink-0 flex items-center justify-center">
                              <img
                                src={vehicle.studioImage}
                                alt={vehicle.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-contain scale-110"
                              />
                            </div>
                            <div className="min-w-0">
                              <h2 className="text-[18px] font-bold text-[#171923] truncate">
                                {vehicle.name}
                              </h2>
                              <p className="text-[12px] text-[#596072] truncate">
                                {vehicle.modelExamples}
                              </p>
                            </div>
                          </div>
                          <span className="liquid-btn-primary px-3.5 h-8 rounded-full inline-flex items-center text-[13px] font-bold tabular-nums shrink-0">
                            ₹{vehicle.ratePerKm}/km
                          </span>
                        </div>

                        <div className="liquid-glass-aqua rounded-[22px] p-3.5">
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <label
                              htmlFor={`admin-rate-${vehicle.id}`}
                              className="text-[13px] font-bold text-[#171923] flex items-center gap-1.5"
                            >
                              <IndianRupee className="w-3.5 h-3.5 text-[#6A4DF5]" />
                              <span>Per Kilometer Rate (₹/km)</span>
                            </label>
                            <span className="text-[11px] font-medium text-[#596072]">
                              ₹5 – ₹150
                            </span>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() =>
                                updateDraft(vehicle.id, {
                                  ratePerKm: clampRate(vehicle.ratePerKm - 1, 5, 150),
                                })
                              }
                              className="liquid-pill w-10 h-10 rounded-full flex items-center justify-center text-[#171923] shrink-0"
                              aria-label={`Decrease ${vehicle.name} per km rate`}
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <div className="relative flex-1">
                              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[14px] font-bold text-[#6A4DF5]">
                                ₹
                              </span>
                              <input
                                id={`admin-rate-${vehicle.id}`}
                                type="number"
                                min={5}
                                max={150}
                                value={vehicle.ratePerKm}
                                onChange={(e) =>
                                  handleNumberChange(
                                    vehicle.id,
                                    'ratePerKm',
                                    e.target.value,
                                    5,
                                    150
                                  )
                                }
                                className="liquid-pill w-full h-10 pl-8 pr-11 rounded-full text-center text-[16px] font-bold tabular-nums text-[#171923] focus:outline-none focus:ring-2 focus:ring-[#6A4DF5]/40"
                              />
                              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[12px] font-semibold text-[#596072]">
                                /km
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                updateDraft(vehicle.id, {
                                  ratePerKm: clampRate(vehicle.ratePerKm + 1, 5, 150),
                                })
                              }
                              className="liquid-btn-primary w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                              aria-label={`Increase ${vehicle.name} per km rate`}
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="liquid-pill rounded-[20px] p-3">
                            <label
                              htmlFor={`admin-base-${vehicle.id}`}
                              className="block text-[11.5px] font-semibold text-[#596072] mb-1.5"
                            >
                              Base Fare (₹)
                            </label>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  updateDraft(vehicle.id, {
                                    baseFare: clampRate(vehicle.baseFare - 20, 0, 5000),
                                  })
                                }
                                className="w-7 h-7 rounded-full bg-white/80 border border-white flex items-center justify-center shrink-0 hover:text-[#6A4DF5]"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <input
                                id={`admin-base-${vehicle.id}`}
                                type="number"
                                min={0}
                                max={5000}
                                step={10}
                                value={vehicle.baseFare}
                                onChange={(e) =>
                                  handleNumberChange(
                                    vehicle.id,
                                    'baseFare',
                                    e.target.value,
                                    0,
                                    5000
                                  )
                                }
                                className="w-full min-w-0 bg-transparent text-center text-[15px] font-bold tabular-nums focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  updateDraft(vehicle.id, {
                                    baseFare: clampRate(vehicle.baseFare + 20, 0, 5000),
                                  })
                                }
                                className="w-7 h-7 rounded-full bg-white/80 border border-white flex items-center justify-center shrink-0 hover:text-[#6A4DF5]"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="liquid-pill rounded-[20px] p-3">
                            <label
                              htmlFor={`admin-bata-${vehicle.id}`}
                              className="block text-[11.5px] font-semibold text-[#596072] mb-1.5"
                            >
                              Driver Bata / Day (₹)
                            </label>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  updateDraft(vehicle.id, {
                                    driverAllowancePerDay: clampRate(
                                      vehicle.driverAllowancePerDay - 50,
                                      0,
                                      5000
                                    ),
                                  })
                                }
                                className="w-7 h-7 rounded-full bg-white/80 border border-white flex items-center justify-center shrink-0 hover:text-[#6A4DF5]"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <input
                                id={`admin-bata-${vehicle.id}`}
                                type="number"
                                min={0}
                                max={5000}
                                step={50}
                                value={vehicle.driverAllowancePerDay}
                                onChange={(e) =>
                                  handleNumberChange(
                                    vehicle.id,
                                    'driverAllowancePerDay',
                                    e.target.value,
                                    0,
                                    5000
                                  )
                                }
                                className="w-full min-w-0 bg-transparent text-center text-[15px] font-bold tabular-nums focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  updateDraft(vehicle.id, {
                                    driverAllowancePerDay: clampRate(
                                      vehicle.driverAllowancePerDay + 50,
                                      0,
                                      5000
                                    ),
                                  })
                                }
                                className="w-7 h-7 rounded-full bg-white/80 border border-white flex items-center justify-center shrink-0 hover:text-[#6A4DF5]"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="pt-2.5 border-t border-white/60 flex items-center justify-between gap-2 text-[12.5px]">
                          <span className="text-[#596072] font-medium">Sample Quotes:</span>
                          <div className="flex items-center gap-3 tabular-nums">
                            <span className="font-semibold">
                              100 km:{' '}
                              <strong className="text-[#6A4DF5]">
                                ₹{sample100Km.toLocaleString('en-IN')}
                              </strong>
                            </span>
                            <span className="font-semibold">
                              250 km:{' '}
                              <strong className="text-[#2D8E8A]">
                                ₹{sample250Km.toLocaleString('en-IN')}
                              </strong>
                            </span>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {section === 'fleet' && (
              <motion.div
                key="admin-fleet"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                {vehicles.map((v) => (
                  <article
                    key={v.id}
                    className="liquid-glass rounded-[28px] overflow-hidden flex flex-col"
                  >
                    <div className="relative h-40 bg-[#F4ECD8] flex items-center justify-center p-4">
                      <img
                        src={v.studioImage}
                        alt={v.detailTitle}
                        referrerPolicy="no-referrer"
                        className="h-full w-auto object-contain"
                      />
                      <span className="absolute top-3 right-3 liquid-btn-primary px-3 h-7 rounded-full inline-flex items-center text-[12px] font-bold tabular-nums">
                        ₹{v.ratePerKm}/km
                      </span>
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <h3 className="text-[19px] font-bold text-[#171923]">
                          {v.detailTitle}
                        </h3>
                        <p className="text-[12.5px] text-[#596072] mt-0.5">
                          {v.modelExamples}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2 text-[12px] font-semibold text-[#3C4355]">
                        <span className="liquid-pill px-3 py-1 rounded-full inline-flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-[#6A4DF5]" />
                          {v.seats} Seats
                        </span>
                        <span className="liquid-pill px-3 py-1 rounded-full inline-flex items-center gap-1">
                          <Briefcase className="w-3.5 h-3.5 text-[#38B2AE]" />
                          {v.bags} Bags
                        </span>
                        {v.ac && (
                          <span className="liquid-pill px-3 py-1 rounded-full inline-flex items-center gap-1">
                            <Snowflake className="w-3.5 h-3.5 text-[#38B2AE]" />
                            AC
                          </span>
                        )}
                      </div>
                      <div className="pt-3 border-t border-white/60 flex items-center justify-between text-[12.5px]">
                        <span className="text-[#596072] tabular-nums">
                          Base ₹{v.baseFare} · Bata ₹{v.driverAllowancePerDay}/day
                        </span>
                        <button
                          type="button"
                          onClick={() => setSection('tariffs')}
                          className="font-semibold text-[#6A4DF5] hover:underline"
                        >
                          Edit Rate
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </motion.div>
            )}

            {section === 'access' && (
              <motion.div
                key="admin-access"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="liquid-glass rounded-[28px] p-6">
                    <div className="flex items-center gap-3.5">
                      {authUser.photoURL ? (
                        <img
                          src={authUser.photoURL}
                          alt={authUser.displayName || 'Admin'}
                          referrerPolicy="no-referrer"
                          className="w-14 h-14 rounded-full object-cover border-2 border-white shadow-sm"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-full bg-[#0F172A] flex items-center justify-center">
                          <ShieldCheck className="w-6 h-6 text-[#5EEAD4]" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-[18px] font-bold text-[#171923] truncate">
                          {authUser.displayName || 'Administrator'}
                        </p>
                        <p className="text-[13px] text-[#596072] truncate">
                          {authUser.email}
                        </p>
                        <span className="mt-1 inline-flex items-center gap-1 text-[11.5px] font-bold text-[#2D8E8A]">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          {isOwner ? 'Primary Owner Admin' : 'Authorized Team Admin'}
                        </span>
                      </div>
                    </div>

                    <p className="mt-5 text-[13px] text-[#4E5568] leading-relaxed">
                      Regular customers and guests cannot open this Admin Console or modify pricing. All tariff writes are strictly verified server-side against authorized administrator accounts.
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="liquid-pill h-10 px-4 rounded-full text-[13px] font-semibold text-[#C23E4B] inline-flex items-center gap-1.5"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                      <button
                        type="button"
                        onClick={onExitAdmin}
                        className="liquid-btn-secondary h-10 px-4 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Open Customer App</span>
                      </button>
                    </div>
                  </div>

                  <div className="liquid-glass-aqua rounded-[28px] p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-[#171923]">
                        <Link2 className="w-5 h-5 text-[#6A4DF5]" />
                        <h2 className="text-[18px] font-bold">
                          Direct Admin Login URL
                        </h2>
                      </div>
                      <p className="mt-2 text-[13px] text-[#4E5568] leading-relaxed">
                        Share this link with any authorized admin so they can open the Admin Login page directly and sign in with their Google account.
                      </p>

                      <div className="mt-4 liquid-pill rounded-2xl px-4 py-3 text-[13px] font-semibold text-[#171923] break-all">
                        {adminLoginUrl}
                      </div>
                      <p className="mt-2 text-[11.5px] text-[#596072]">
                        Also works with <strong className="text-[#171923]">/admin</strong> or{' '}
                        <strong className="text-[#171923]">#admin</strong>.
                      </p>
                    </div>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={handleCopyAdminLink}
                      className="liquid-btn-primary mt-5 h-11 px-5 rounded-full text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 w-full sm:w-fit"
                    >
                      {copiedLink ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Copied Link</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>Copy Admin Login Link</span>
                        </>
                      )}
                    </motion.button>
                  </div>
                </div>

                {/* Extra Admins Management (Owner Only) */}
                <div className="liquid-glass rounded-[28px] p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-2.5">
                      <span className="liquid-btn-primary w-10 h-10 rounded-full flex items-center justify-center shrink-0">
                        <UserPlus className="w-4.5 h-4.5 text-white" />
                      </span>
                      <div>
                        <h2 className="text-[18px] font-bold text-[#171923]">
                          Manage Extra Admins
                        </h2>
                        <p className="text-[12.5px] text-[#596072]">
                          {isOwner
                            ? 'Add another person’s Google email to grant them Admin Console access.'
                            : 'Only the primary owner account can add or remove other administrators.'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {isOwner ? (
                    <>
                      <form
                        onSubmit={handleAddAdminSubmit}
                        className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 mb-5"
                      >
                        <input
                          type="email"
                          required
                          placeholder="Partner / Manager Google email"
                          value={newAdminEmail}
                          onChange={(e) => setNewAdminEmail(e.target.value)}
                          className="sm:col-span-5 liquid-pill h-11 px-4 rounded-full text-[13.5px] text-[#171923] placeholder:text-[#747B8E] focus:outline-none focus:ring-2 focus:ring-[#6A4DF5]/40"
                        />
                        <input
                          type="text"
                          maxLength={80}
                          placeholder="Name / Role (e.g. Manager)"
                          value={newAdminLabel}
                          onChange={(e) => setNewAdminLabel(e.target.value)}
                          className="sm:col-span-4 liquid-pill h-11 px-4 rounded-full text-[13.5px] text-[#171923] placeholder:text-[#747B8E] focus:outline-none focus:ring-2 focus:ring-[#6A4DF5]/40"
                        />
                        <motion.button
                          type="submit"
                          whileTap={{ scale: 0.97 }}
                          disabled={isUpdatingAdmins}
                          className="sm:col-span-3 liquid-btn-primary h-11 px-4 rounded-full text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-60"
                        >
                          <UserPlus className="w-4 h-4" />
                          <span>{isUpdatingAdmins ? 'Saving...' : 'Add Admin'}</span>
                        </motion.button>
                      </form>

                      <div className="space-y-2.5">
                        {/* Primary Owner Row (Protected) */}
                        <div className="liquid-pill rounded-2xl px-4 py-3 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-[14px] font-bold text-[#171923] truncate">
                              {ADMIN_OWNER_EMAIL}
                            </p>
                            <p className="text-[11.5px] font-semibold text-[#2D8E8A]">
                              Primary Owner · Cannot be removed
                            </p>
                          </div>
                          <span className="px-3 py-1 rounded-full bg-[#E0F2FE] text-[#0369A1] text-[11px] font-bold shrink-0">
                            OWNER
                          </span>
                        </div>

                        {isLoadingAdmins ? (
                          <p className="text-[13px] text-[#596072] px-2 py-2">
                            Loading authorized team admins...
                          </p>
                        ) : extraAdmins.length === 0 ? (
                          <p className="text-[13px] text-[#596072] px-2 py-2">
                            No extra admins added yet. Add a Google email above to share Admin Console access.
                          </p>
                        ) : (
                          extraAdmins.map((admin) => (
                            <div
                              key={admin.email}
                              className="liquid-pill rounded-2xl px-4 py-3 flex items-center justify-between gap-3"
                            >
                              <div className="min-w-0">
                                <p className="text-[14px] font-bold text-[#171923] truncate">
                                  {admin.email}
                                </p>
                                <p className="text-[11.5px] text-[#596072] truncate">
                                  {admin.label} · Team Admin
                                </p>
                              </div>
                              <button
                                type="button"
                                disabled={isUpdatingAdmins}
                                onClick={() => handleRemoveAdmin(admin.email)}
                                className="h-8 px-3 rounded-full bg-[#FFE4E6] hover:bg-[#FECDD3] text-[#C23E4B] text-[12px] font-semibold inline-flex items-center gap-1 shrink-0 disabled:opacity-50"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Remove</span>
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="liquid-pill rounded-2xl px-4 py-3 text-[13px] text-[#4E5568]">
                      Your account has access to view live fleet rates and update ₹/km pricing. Contact the primary owner (<strong className="text-[#171923]">{ADMIN_OWNER_EMAIL}</strong>) to add or revoke team admins.
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};
