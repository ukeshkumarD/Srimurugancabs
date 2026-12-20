import React, { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowLeft,
  Check,
  IndianRupee,
  Lock,
  LogIn,
  LogOut,
  Minus,
  Plus,
  RotateCcw,
  Save,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { BRAND_LOGO_URL, VEHICLES as DEFAULT_VEHICLES } from '../data/fleetData';
import {
  saveAdminTariffs,
  signInAdminWithGoogle,
  signOutAdmin,
} from '../firebase';
import { Vehicle } from '../types/cab';

interface SettingsScreenProps {
  vehicles: Vehicle[];
  authReady: boolean;
  authUser: User | null;
  isAdmin: boolean;
  isCheckingAdmin: boolean;
  onBack: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  vehicles,
  authReady,
  authUser,
  isAdmin,
  isCheckingAdmin,
  onBack,
}) => {
  const [draftVehicles, setDraftVehicles] = useState<Vehicle[]>(vehicles);
  const [isSaving, setIsSaving] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    setDraftVehicles(vehicles);
  }, [vehicles]);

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

  const showToast = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    window.setTimeout(() => {
      setFeedback((prev) => (prev?.text === text ? null : prev));
    }, 3200);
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
    updateDraft(vehicleId, {
      [field]: clampRate(parsed, min, max),
    });
  };

  const handleSavePublish = async () => {
    setIsSaving(true);
    try {
      await saveAdminTariffs(draftVehicles);
      showToast('success', 'Live tariffs published to all riders');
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

  // Gate 1: Auth loading
  if (!authReady || isCheckingAdmin) {
    return (
      <div className="min-h-full px-4 sm:px-6 lg:px-8 pt-6 pb-24 flex items-center justify-center">
        <div className="liquid-glass max-w-md w-full rounded-[28px] p-8 text-center">
          <div className="w-12 h-12 rounded-full liquid-btn-primary mx-auto flex items-center justify-center animate-pulse">
            <Lock className="w-5 h-5 text-white" />
          </div>
          <p className="mt-4 text-[16px] font-bold text-[#171923]">
            Verifying Admin Session...
          </p>
          <p className="mt-1 text-[13px] text-[#596072]">
            Checking administrator permissions
          </p>
        </div>
      </div>
    );
  }

  // Gate 2: Not signed in -> Admin Google Sign-In Gate (zero fare settings visible)
  if (!authUser) {
    return (
      <div className="min-h-full px-4 sm:px-6 lg:px-8 pt-6 pb-24 flex flex-col items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="liquid-glass max-w-md w-full rounded-[30px] p-6 sm:p-7 text-center"
        >
          <img
            src={BRAND_LOGO_URL}
            alt="SM Cabs"
            referrerPolicy="no-referrer"
            className="h-14 w-auto mx-auto object-contain drop-shadow-[0_2px_6px_rgba(23,25,35,0.12)]"
          />
          <div className="mt-4 w-12 h-12 rounded-full liquid-glass-aqua mx-auto flex items-center justify-center">
            <Lock className="w-5 h-5 text-[#6A4DF5]" />
          </div>
          <h1 className="mt-4 text-[24px] font-bold text-[#171923]">
            Admin Portal
          </h1>
          <p className="mt-1.5 text-[13.5px] text-[#4E5568] leading-relaxed">
            Fare &amp; per-km configuration is restricted exclusively to authorized Sri Murugan Cabs administrators.
          </p>

          {feedback && (
            <p className="mt-3 text-[12.5px] font-semibold text-[#C23E4B]">
              {feedback.text}
            </p>
          )}

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            disabled={isSigningIn}
            onClick={handleSignIn}
            className="liquid-btn-primary liquid-shimmer mt-6 w-full h-12 rounded-full text-[14.5px] font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <LogIn className="w-4.5 h-4.5" />
            <span>{isSigningIn ? 'Signing in...' : 'Admin Sign In with Google'}</span>
          </motion.button>

          <button
            type="button"
            onClick={onBack}
            className="liquid-pill mt-3 w-full h-10 rounded-full text-[13px] font-semibold text-[#4B5264] hover:text-[#171923] inline-flex items-center justify-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Cab Booking</span>
          </button>
        </motion.div>
      </div>
    );
  }

  // Gate 3: Signed in as non-admin customer -> Strictly Denied
  if (!isAdmin) {
    return (
      <div className="min-h-full px-4 sm:px-6 lg:px-8 pt-6 pb-24 flex flex-col items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="liquid-glass max-w-md w-full rounded-[30px] p-6 sm:p-7 text-center"
        >
          <div className="w-14 h-14 rounded-full bg-[#FFE4E6] border border-[#FECDD3] mx-auto flex items-center justify-center">
            <ShieldAlert className="w-7 h-7 text-[#C23E4B]" />
          </div>
          <h1 className="mt-4 text-[23px] font-bold text-[#171923]">
            Admin Access Only
          </h1>
          <p className="mt-2 text-[13.5px] text-[#4E5568] leading-relaxed">
            Signed in as <strong className="text-[#171923]">{authUser.email}</strong>. This account does not have administrator permissions to edit fleet pricing.
          </p>

          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={handleSignOut}
              className="liquid-btn-secondary w-full h-11 rounded-full text-[13.5px] font-semibold flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              <span>Switch Google Account</span>
            </button>
            <button
              type="button"
              onClick={onBack}
              className="liquid-pill w-full h-11 rounded-full text-[13.5px] font-semibold text-[#171923] inline-flex items-center justify-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Cab Booking</span>
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // Verified Admin View
  return (
    <div className="min-h-full px-4 sm:px-6 lg:px-8 pt-5 lg:pt-7 pb-28 lg:pb-12">
      <div className="max-w-5xl">
        {/* Admin Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={onBack}
              className="liquid-pill w-10 h-10 rounded-full flex items-center justify-center text-[#171923] shrink-0"
              aria-label="Back to rider view"
            >
              <ArrowLeft className="w-4.5 h-4.5" />
            </motion.button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-[25px] sm:text-[30px] font-bold tracking-[-0.02em] text-[#171923]">
                  Admin Tariff Settings
                </h1>
                <span className="liquid-pill px-2.5 py-0.5 rounded-full text-[11px] font-bold text-[#6A4DF5] inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#38B2AE]" />
                  <span>ADMIN</span>
                </span>
              </div>
              <p className="text-[13px] text-[#596072] mt-0.5">
                Signed in as {authUser.email} · Publish ₹/km rates for all customers
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <AnimatePresence>
              {feedback && (
                <motion.span
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className={`liquid-pill px-3.5 h-10 rounded-full inline-flex items-center gap-1.5 text-[12.5px] font-semibold ${
                    feedback.type === 'success' ? 'text-[#2D8E8A]' : 'text-[#C23E4B]'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{feedback.text}</span>
                </motion.span>
              )}
            </AnimatePresence>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              disabled={isSaving}
              onClick={handleResetDefaults}
              className="liquid-pill h-10 px-4 rounded-full text-[13px] font-semibold text-[#171923] hover:text-[#6A4DF5] inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-50"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#6A4DF5]" />
              <span>Reset Defaults</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={handleSignOut}
              className="liquid-pill h-10 px-4 rounded-full text-[13px] font-semibold text-[#C23E4B] inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </motion.button>
          </div>
        </div>

        {/* Publish Bar */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="liquid-glass-iridescent mt-5 rounded-[24px] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3.5">
            <img
              src={BRAND_LOGO_URL}
              alt="SM Cabs"
              referrerPolicy="no-referrer"
              className="h-10 w-auto object-contain drop-shadow-xs shrink-0"
            />
            <div>
              <p className="text-[14.5px] font-bold text-[#171923]">
                {hasUnsavedChanges
                  ? 'You have unpublished fare changes'
                  : 'All vehicle tariffs are live and synced'}
              </p>
              <p className="text-[12.5px] text-[#4E5568]">
                Only admins can view this console. Publishing updates fares for every customer in real time.
              </p>
            </div>
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            disabled={isSaving}
            onClick={handleSavePublish}
            className="liquid-btn-primary liquid-shimmer h-11 px-5 rounded-full text-[13.5px] font-semibold inline-flex items-center gap-2 whitespace-nowrap disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Publishing...' : 'Publish Live Rates'}</span>
          </motion.button>
        </motion.div>

        {/* Per-Vehicle Configuration Cards */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {draftVehicles.map((vehicle, idx) => {
            const sample100Km = vehicle.baseFare + 100 * vehicle.ratePerKm;
            const sample250Km = vehicle.baseFare + 250 * vehicle.ratePerKm;

            return (
              <motion.article
                key={vehicle.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.32,
                  delay: idx * 0.05,
                  ease: [0.16, 1, 0.3, 1],
                }}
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

                {/* Per-km Rate */}
                <div className="liquid-glass-aqua rounded-[22px] p-3.5">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <label
                      htmlFor={`rate-${vehicle.id}`}
                      className="text-[13px] font-bold text-[#171923] flex items-center gap-1.5"
                    >
                      <IndianRupee className="w-3.5 h-3.5 text-[#6A4DF5]" />
                      <span>Per Kilometer Rate (₹/km)</span>
                    </label>
                    <span className="text-[11.5px] font-medium text-[#596072]">
                      Min ₹5 · Max ₹150
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.88 }}
                      onClick={() =>
                        updateDraft(vehicle.id, {
                          ratePerKm: clampRate(vehicle.ratePerKm - 1, 5, 150),
                        })
                      }
                      className="liquid-pill w-10 h-10 rounded-full flex items-center justify-center text-[#171923] shrink-0"
                      aria-label={`Decrease ${vehicle.name} per km rate`}
                    >
                      <Minus className="w-4 h-4" />
                    </motion.button>

                    <div className="relative flex-1">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[14px] font-bold text-[#6A4DF5]">
                        ₹
                      </span>
                      <input
                        id={`rate-${vehicle.id}`}
                        type="number"
                        min={5}
                        max={150}
                        value={vehicle.ratePerKm}
                        onChange={(e) =>
                          handleNumberChange(vehicle.id, 'ratePerKm', e.target.value, 5, 150)
                        }
                        className="liquid-pill w-full h-10 pl-8 pr-11 rounded-full text-center text-[16px] font-bold tabular-nums text-[#171923] focus:outline-none focus:ring-2 focus:ring-[#6A4DF5]/40"
                      />
                      <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[12px] font-semibold text-[#596072]">
                        /km
                      </span>
                    </div>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.88 }}
                      onClick={() =>
                        updateDraft(vehicle.id, {
                          ratePerKm: clampRate(vehicle.ratePerKm + 1, 5, 150),
                        })
                      }
                      className="liquid-btn-primary w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                      aria-label={`Increase ${vehicle.name} per km rate`}
                    >
                      <Plus className="w-4 h-4" />
                    </motion.button>
                  </div>
                </div>

                {/* Base Fare & Driver Bata */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="liquid-pill rounded-[20px] p-3">
                    <label
                      htmlFor={`base-${vehicle.id}`}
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
                        className="w-7 h-7 rounded-full bg-white/80 border border-white flex items-center justify-center text-[#171923] shrink-0 hover:text-[#6A4DF5]"
                        aria-label={`Decrease ${vehicle.name} base fare`}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <input
                        id={`base-${vehicle.id}`}
                        type="number"
                        min={0}
                        max={5000}
                        step={10}
                        value={vehicle.baseFare}
                        onChange={(e) =>
                          handleNumberChange(vehicle.id, 'baseFare', e.target.value, 0, 5000)
                        }
                        className="w-full min-w-0 bg-transparent text-center text-[15px] font-bold tabular-nums text-[#171923] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft(vehicle.id, {
                            baseFare: clampRate(vehicle.baseFare + 20, 0, 5000),
                          })
                        }
                        className="w-7 h-7 rounded-full bg-white/80 border border-white flex items-center justify-center text-[#171923] shrink-0 hover:text-[#6A4DF5]"
                        aria-label={`Increase ${vehicle.name} base fare`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="liquid-pill rounded-[20px] p-3">
                    <label
                      htmlFor={`bata-${vehicle.id}`}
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
                        className="w-7 h-7 rounded-full bg-white/80 border border-white flex items-center justify-center text-[#171923] shrink-0 hover:text-[#6A4DF5]"
                        aria-label={`Decrease ${vehicle.name} driver allowance`}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <input
                        id={`bata-${vehicle.id}`}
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
                        className="w-full min-w-0 bg-transparent text-center text-[15px] font-bold tabular-nums text-[#171923] focus:outline-none"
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
                        className="w-7 h-7 rounded-full bg-white/80 border border-white flex items-center justify-center text-[#171923] shrink-0 hover:text-[#6A4DF5]"
                        aria-label={`Increase ${vehicle.name} driver allowance`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-white/60 flex items-center justify-between gap-3 text-[12.5px]">
                  <span className="text-[#596072] font-medium">Sample Quotes:</span>
                  <div className="flex items-center gap-3 tabular-nums">
                    <span className="text-[#171923] font-semibold">
                      100 km:{' '}
                      <strong className="text-[#6A4DF5]">
                        ₹{sample100Km.toLocaleString('en-IN')}
                      </strong>
                    </span>
                    <span className="text-[#596072]" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-[#171923] font-semibold">
                      250 km:{' '}
                      <strong className="text-[#2D8E8A]">
                        ₹{sample250Km.toLocaleString('en-IN')}
                      </strong>
                    </span>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
