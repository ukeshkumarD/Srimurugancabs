import React, { useState } from 'react';
import { ArrowRight, Lock, MapPin, ShieldCheck, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { BRAND_LOGO_URL, HERO_TEMPLE_SEDAN_URL } from '../data/fleetData';
import { signInAdminWithGoogle } from '../firebase';
import { PeacockMotif } from './PeacockMotif';

interface LoginScreenProps {
  onContinueAsGuest: () => void;
  onLoginSuccess: () => void;
  onOpenAdminPortal: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onContinueAsGuest,
  onLoginSuccess,
  onOpenAdminPortal,
}) => {
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setIsSigningIn(true);
    try {
      await signInAdminWithGoogle();
      onLoginSuccess();
    } catch {
      setErrorMsg('Google sign-in was cancelled or blocked. Try again or continue as guest.');
    } finally {
      setIsSigningIn(false);
    }
  };

  return (
    <div className="min-h-dvh relative text-[#171923] bg-gradient-to-br from-[#F1ECE8] via-[#E8ECF2] to-[#E2EBF0] overflow-x-clip flex items-center justify-center p-4 sm:p-6">
      {/* Ambient Liquid Glass Refraction Orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
        <motion.div
          animate={{ x: [0, 35, 0], y: [0, 25, 0], scale: [1, 1.08, 1] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-[#F7C5AE]/48 blur-[95px]"
        />
        <motion.div
          animate={{ x: [0, -40, 0], y: [0, 35, 0], scale: [1, 1.1, 1] }}
          transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-[10%] right-[-8%] w-[460px] h-[460px] rounded-full bg-[#8D74FF]/34 blur-[105px]"
        />
        <motion.div
          animate={{ x: [0, 30, 0], y: [0, -30, 0], scale: [1, 1.06, 1] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-[-10%] left-[20%] w-[440px] h-[440px] rounded-full bg-[#5AD4CE]/34 blur-[100px]"
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-[960px] liquid-glass rounded-[34px] overflow-hidden grid grid-cols-1 lg:grid-cols-12"
      >
        {/* Left Visual Welcome Stage */}
        <div className="lg:col-span-6 relative min-h-[250px] sm:min-h-[280px] lg:min-h-[520px] overflow-hidden">
          <motion.img
            src={HERO_TEMPLE_SEDAN_URL}
            alt="Sri Murugan Cabs across Tamil Nadu"
            referrerPolicy="no-referrer"
            initial={{ scale: 1.08 }}
            animate={{ scale: [1.02, 1.07, 1.02] }}
            transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-0 w-full h-full object-cover object-[76%_70%]"
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(125deg, rgba(246,244,250,0.98) 0%, rgba(235,241,249,0.88) 46%, rgba(210,236,240,0.42) 72%, rgba(255,255,255,0.08) 100%)',
            }}
          />
          <PeacockMotif className="absolute -top-12 -left-12 w-72 h-72 opacity-80" />

          <div className="relative z-10 h-full flex flex-col justify-between p-6 sm:p-8">
            <div>
              <img
                src={BRAND_LOGO_URL}
                alt="SM Cabs"
                referrerPolicy="no-referrer"
                className="h-14 sm:h-16 w-auto object-contain drop-shadow-[0_3px_8px_rgba(23,25,35,0.14)]"
              />
              <h1 className="mt-4 text-[30px] sm:text-[36px] font-bold leading-[1.08] tracking-[-0.025em] text-[#171923]">
                Sri Murugan
                <br />
                Cabs
              </h1>
              <p className="mt-2.5 text-[14px] text-[#454C5E] font-medium max-w-[260px]">
                Ride Safe. Ride Smooth. Reach Happy across Tamil Nadu.
              </p>
            </div>

            <div className="hidden lg:flex flex-col gap-2.5 pt-6">
              <div className="liquid-pill px-3.5 py-2.5 rounded-2xl inline-flex items-center gap-2.5 text-[12.5px] font-semibold text-[#171923] w-fit">
                <MapPin className="w-4 h-4 text-[#6A4DF5]" />
                <span>Custom &amp; GPS Current Location Pickup</span>
              </div>
              <div className="liquid-pill px-3.5 py-2.5 rounded-2xl inline-flex items-center gap-2.5 text-[12.5px] font-semibold text-[#171923] w-fit">
                <ShieldCheck className="w-4 h-4 text-[#38B2AE]" />
                <span>Verified Chauffeurs · 24/7 Dispatch</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sign-In Form Card */}
        <div className="lg:col-span-6 p-6 sm:p-9 lg:p-10 flex flex-col justify-between bg-white/35 backdrop-blur-md">
          <div className="my-auto">
            <div className="liquid-glass-aqua inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11.5px] font-bold text-[#1D5F5D]">
              <Sparkles className="w-3.5 h-3.5 text-[#38B2AE]" />
              <span>Welcome Aboard</span>
            </div>

            <h2 className="mt-4 text-[26px] sm:text-[29px] font-bold tracking-[-0.02em] text-[#171923]">
              Sign in to book your ride
            </h2>
            <p className="mt-2 text-[13.5px] text-[#535B6E] leading-relaxed">
              Continue with your Google account to save trips, track chauffeurs, and book instantly across Chennai, Madurai, Coimbatore &amp; more.
            </p>

            {errorMsg && (
              <p className="mt-4 px-3.5 py-2.5 rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] text-[12.5px] font-medium text-[#C23E4B]">
                {errorMsg}
              </p>
            )}

            <div className="mt-6 space-y-3">
              <motion.button
                type="button"
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.97 }}
                disabled={isSigningIn}
                onClick={handleGoogleSignIn}
                className="liquid-btn-primary liquid-shimmer w-full h-12 rounded-full text-[14.5px] font-semibold flex items-center justify-center gap-3 disabled:opacity-65"
              >
                <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center shrink-0 shadow-xs">
                  <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                </span>
                <span>{isSigningIn ? 'Signing in...' : 'Continue with Google'}</span>
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.97 }}
                onClick={onContinueAsGuest}
                className="liquid-pill w-full h-11 rounded-full text-[13.5px] font-semibold text-[#171923] hover:text-[#6A4DF5] flex items-center justify-center gap-2 transition-colors"
              >
                <span>Continue as Guest</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-white/60 flex items-center justify-between text-[11.5px] text-[#687084]">
            <span>Transparent fares · Zero surge</span>
            <button
              type="button"
              onClick={onOpenAdminPortal}
              className="inline-flex items-center gap-1 font-semibold text-[#535B6E] hover:text-[#6A4DF5] underline-offset-2 hover:underline transition-colors"
            >
              <Lock className="w-3 h-3" />
              <span>Admin Login</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
