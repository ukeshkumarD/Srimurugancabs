import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';

export const MURUGAN_FLYING_URL = '/assets/aistudio/murugan_flying_transparent.webp';

export const BLESSING_SLOGAN = 'Murugan Thunai – Safe Journey Always!';
const BLESSING_DURATION_MS = 7800;

interface SparkleSpec {
  id: number;
  offsetX: number;
  offsetY: number;
  size: number;
  delay: number;
  color: string;
}

const SPARKLES: SparkleSpec[] = [
  { id: 1, offsetX: -145, offsetY: 32, size: 10, delay: 0.2, color: '#F5C451' },
  { id: 2, offsetX: -115, offsetY: -62, size: 8, delay: 0.6, color: '#46C2BE' },
  { id: 3, offsetX: -72, offsetY: 84, size: 9, delay: 1.0, color: '#FFE28A' },
  { id: 4, offsetX: -28, offsetY: -102, size: 11, delay: 1.4, color: '#F5C451' },
  { id: 5, offsetX: 38, offsetY: 92, size: 9, delay: 1.8, color: '#46C2BE' },
  { id: 6, offsetX: 95, offsetY: -78, size: 8, delay: 2.2, color: '#FFE28A' },
  { id: 7, offsetX: 138, offsetY: 22, size: 10, delay: 0.9, color: '#F5C451' },
  { id: 8, offsetX: 74, offsetY: 56, size: 7, delay: 1.6, color: '#7EE5DF' },
  { id: 9, offsetX: -158, offsetY: -18, size: 7, delay: 2.4, color: '#FFE28A' },
  { id: 10, offsetX: 156, offsetY: -38, size: 8, delay: 1.2, color: '#F7D26C' },
  { id: 11, offsetX: -8, offsetY: -124, size: 7, delay: 2.8, color: '#FFFFFF' },
  { id: 12, offsetX: 118, offsetY: -12, size: 6, delay: 2.0, color: '#46C2BE' },
];

const CREST_SPARKLES = [
  { id: 1, x: -58, y: -32, size: 6, color: '#F5C451', delay: 0 },
  { id: 2, x: 58, y: -26, size: 7, color: '#46C2BE', delay: 0.5 },
  { id: 3, x: -46, y: 34, size: 5, color: '#FFE28A', delay: 1.0 },
  { id: 4, x: 50, y: 30, size: 6, color: '#F5C451', delay: 1.4 },
];

interface MuruganFlightOverlayProps {
  playKey: number;
  isMuted: boolean;
  onToggleMute: () => void;
  onDismiss: () => void;
}

/**
 * Full-viewport ~8-second blessing overlay rendered into document.body so it
 * always appears cleanly above every modal, backdrop blur, or stacking context.
 */
export const MuruganFlightOverlay: React.FC<MuruganFlightOverlayProps> = ({
  playKey,
  isMuted,
  onToggleMute,
  onDismiss,
}) => {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (playKey <= 0) return;
    const timer = window.setTimeout(
      () => {
        onDismiss();
      },
      prefersReducedMotion ? 5000 : BLESSING_DURATION_MS
    );
    return () => window.clearTimeout(timer);
  }, [playKey, prefersReducedMotion, onDismiss]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {playKey > 0 && (
        <motion.div
          key={playKey}
          role="status"
          aria-live="polite"
          aria-label={BLESSING_SLOGAN}
          onClick={(e) => {
            e.stopPropagation();
            onDismiss();
          }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center px-5 overflow-hidden bg-[#121524]/58 backdrop-blur-md cursor-pointer"
          initial={{ opacity: 0 }}
          animate={{
            opacity: prefersReducedMotion ? 1 : [0, 1, 1, 0],
          }}
          exit={{ opacity: 0, transition: { duration: 0.25 } }}
          transition={
            prefersReducedMotion
              ? { duration: 0.25 }
              : { duration: BLESSING_DURATION_MS / 1000, times: [0, 0.08, 0.88, 1], ease: 'easeInOut' }
          }
        >
          {/* Radiant golden-peacock aura backdrop */}
          <motion.div
            aria-hidden="true"
            className="absolute w-[380px] h-[380px] sm:w-[540px] sm:h-[540px] rounded-full pointer-events-none"
            style={{
              background:
                'radial-gradient(circle, rgba(255,218,110,0.44) 0%, rgba(245,180,55,0.2) 36%, rgba(70,194,190,0.14) 56%, rgba(255,255,255,0) 76%)',
            }}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={
              prefersReducedMotion
                ? { scale: 1, opacity: 0.85 }
                : { scale: [0.4, 1.12, 1.04, 1.14, 0.85], opacity: [0, 0.95, 0.82, 0.95, 0] }
            }
            transition={{
              duration: prefersReducedMotion ? 0.3 : BLESSING_DURATION_MS / 1000,
              times: prefersReducedMotion ? undefined : [0, 0.16, 0.48, 0.82, 1],
              ease: 'easeInOut',
            }}
          />

          {/* Lord Murugan flying in -> holding center to bless -> gently gliding up */}
          <motion.div
            className="relative flex items-center justify-center pointer-events-none"
            initial={
              prefersReducedMotion
                ? { scale: 0.95, opacity: 0 }
                : { x: '-48vw', y: '32vh', scale: 0.42, rotate: -10, opacity: 0 }
            }
            animate={
              prefersReducedMotion
                ? { scale: 1, opacity: 1 }
                : {
                    x: ['-48vw', '0vw', '0vw', '0vw', '40vw'],
                    y: ['32vh', '0vh', '-1.5vh', '0vh', '-26vh'],
                    scale: [0.42, 1.02, 1.05, 1.02, 0.56],
                    rotate: [-10, -1, 0, 1, 9],
                    opacity: [0, 1, 1, 1, 0],
                  }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0.3 }
                : {
                    duration: BLESSING_DURATION_MS / 1000,
                    times: [0, 0.15, 0.5, 0.84, 1],
                    ease: [0.22, 1, 0.36, 1],
                  }
            }
          >
            {/* Expanding golden halo pulse ring */}
            {!prefersReducedMotion && (
              <>
                <motion.span
                  aria-hidden="true"
                  className="absolute w-[250px] h-[250px] sm:w-[320px] sm:h-[320px] rounded-full border border-[#FFE082]/60"
                  animate={{ scale: [0.85, 1.28], opacity: [0.7, 0] }}
                  transition={{ duration: 2.4, repeat: Infinity, ease: 'easeOut' }}
                />
                <motion.span
                  aria-hidden="true"
                  className="absolute w-[250px] h-[250px] sm:w-[320px] sm:h-[320px] rounded-full border border-[#7EE5DF]/45"
                  animate={{ scale: [0.85, 1.32], opacity: [0.6, 0] }}
                  transition={{ duration: 2.4, delay: 1.1, repeat: Infinity, ease: 'easeOut' }}
                />
              </>
            )}

            {/* Inner soft warm halo behind Murugan */}
            <motion.div
              aria-hidden="true"
              className="absolute w-[240px] h-[240px] sm:w-[310px] sm:h-[310px] rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(255,232,145,0.72) 0%, rgba(245,196,81,0.34) 44%, rgba(255,255,255,0) 74%)',
              }}
              animate={
                prefersReducedMotion
                  ? undefined
                  : { scale: [0.94, 1.12, 0.94], opacity: [0.72, 1, 0.72] }
              }
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            />

            {/* Floating divine sparkles */}
            {!prefersReducedMotion &&
              SPARKLES.map((s) => (
                <motion.span
                  key={s.id}
                  aria-hidden="true"
                  className="absolute rounded-full"
                  style={{
                    width: s.size,
                    height: s.size,
                    background: s.color,
                    boxShadow: `0 0 ${s.size * 2}px ${s.color}`,
                    left: `calc(50% + ${s.offsetX}px)`,
                    top: `calc(50% + ${s.offsetY}px)`,
                  }}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{
                    scale: [0, 1.3, 0.2, 1.15, 0],
                    opacity: [0, 1, 0.35, 0.95, 0],
                    y: [0, -14, -8, -24, -36],
                  }}
                  transition={{
                    duration: 2.6,
                    delay: s.delay,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
              ))}

            {/* Lord Murugan seated on peacock with gentle hover */}
            <motion.img
              src={MURUGAN_FLYING_URL}
              alt="Lord Murugan blessing your journey"
              className="relative z-10 w-[240px] sm:w-[300px] h-auto select-none drop-shadow-[0_20px_38px_rgba(245,180,55,0.52)]"
              animate={prefersReducedMotion ? undefined : { y: [0, -9, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            />
          </motion.div>

          {/* Transparent floating blessing slogan directly beneath Lord Murugan */}
          <motion.div
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={
              prefersReducedMotion
                ? { opacity: 1, y: 0, scale: 1 }
                : { opacity: [0, 0, 1, 1, 0], y: [20, 20, 0, 0, -10], scale: [0.96, 0.96, 1, 1, 0.97] }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0.3 }
                : {
                    duration: BLESSING_DURATION_MS / 1000,
                    times: [0, 0.11, 0.19, 0.85, 1],
                    ease: [0.16, 1, 0.3, 1],
                  }
            }
            className="relative z-20 mt-4 max-w-md w-full px-4 text-center bg-transparent"
          >
            <div className="inline-flex items-center gap-1.5 text-[13.5px] font-bold tracking-wide text-[#FFE28A] drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
              <Sparkles className="w-4 h-4 text-[#FFD666]" />
              <span>முருகன் துணை</span>
              <Sparkles className="w-4 h-4 text-[#FFD666]" />
            </div>
            <p className="mt-1 text-[21px] sm:text-[24px] font-extrabold leading-snug text-white drop-shadow-[0_3px_14px_rgba(0,0,0,0.72)]">
              “{BLESSING_SLOGAN}”
            </p>
            <p className="mt-1.5 text-[13px] font-medium text-white/88 drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]">
              Your ride is confirmed &amp; blessed for a smooth trip.
            </p>

            {/* Thin translucent golden progress bar */}
            <div className="mx-auto mt-4 h-1 max-w-[240px] w-full rounded-full bg-white/25 overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-[#FFE082] via-[#F5B82E] to-[#7EE5DF]"
                initial={{ scaleX: 1, transformOrigin: 'left center' }}
                animate={{ scaleX: 0 }}
                transition={{
                  duration: (prefersReducedMotion ? 3200 : BLESSING_DURATION_MS) / 1000,
                  ease: 'linear',
                }}
              />
            </div>

            <div className="mt-3.5 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleMute();
                }}
                aria-label={isMuted ? 'Unmute peacock call sound' : 'Mute peacock call sound'}
                title={isMuted ? 'Unmute sound' : 'Mute sound'}
                className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/14 hover:bg-white/24 border border-white/30 backdrop-blur-sm text-white transition-colors cursor-pointer"
              >
                {isMuted ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDismiss();
                }}
                className="inline-flex items-center justify-center rounded-full bg-white/14 hover:bg-white/24 border border-white/30 backdrop-blur-sm px-4 h-8 text-[12px] font-semibold text-white transition-colors cursor-pointer"
              >
                Continue to Booking Details
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

interface MuruganConfirmedCrestProps {
  onReplay: () => void;
}

/**
 * Compact floating Lord Murugan crest rendered at the top of the Ride Confirmed
 * card, keeping the blessing slogan visible alongside the OTP and driver details.
 */
export const MuruganConfirmedCrest: React.FC<MuruganConfirmedCrestProps> = ({
  onReplay,
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative flex flex-col items-center">
      <div className="relative w-[124px] h-[118px] flex items-center justify-center">
        {/* Soft radiant golden-peacock aura */}
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 rounded-full pointer-events-none"
          style={{
            background:
              'radial-gradient(circle, rgba(255,222,115,0.52) 0%, rgba(70,194,190,0.22) 48%, rgba(255,255,255,0) 74%)',
          }}
          animate={
            prefersReducedMotion
              ? undefined
              : { scale: [0.92, 1.12, 0.92], opacity: [0.7, 1, 0.7] }
          }
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Subtle orbiting shimmer ring */}
        {!prefersReducedMotion && (
          <motion.span
            aria-hidden="true"
            className="absolute inset-2 rounded-full border border-[#F5C451]/45 pointer-events-none"
            animate={{ scale: [0.9, 1.14], opacity: [0.6, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
          />
        )}

        {/* Twinkling aura sparkles */}
        {!prefersReducedMotion &&
          CREST_SPARKLES.map((s) => (
            <motion.span
              key={s.id}
              aria-hidden="true"
              className="absolute rounded-full pointer-events-none"
              style={{
                width: s.size,
                height: s.size,
                background: s.color,
                boxShadow: `0 0 ${s.size * 2}px ${s.color}`,
                left: `calc(50% + ${s.x}px)`,
                top: `calc(50% + ${s.y}px)`,
              }}
              animate={{ scale: [0.3, 1.25, 0.3], opacity: [0.25, 1, 0.25] }}
              transition={{
                duration: 2.1,
                delay: s.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          ))}

        {/* Floating Murugan on Peacock */}
        <motion.button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onReplay();
          }}
          title="Replay blessing animation"
          whileTap={{ scale: 0.94 }}
          className="relative z-10 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6A4DF5]/50 rounded-full"
          aria-label="Replay Lord Murugan blessing animation"
        >
          <motion.img
            src={MURUGAN_FLYING_URL}
            alt="Lord Murugan on peacock"
            className="w-[114px] h-auto select-none drop-shadow-[0_10px_20px_rgba(40,48,70,0.2)]"
            initial={prefersReducedMotion ? undefined : { scale: 0.65, opacity: 0, y: 10 }}
            animate={
              prefersReducedMotion
                ? { scale: 1, opacity: 1 }
                : { scale: 1, opacity: 1, y: [0, -5, 0] }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0.2 }
                : {
                    scale: { delay: 0.15, type: 'spring', stiffness: 280, damping: 22 },
                    opacity: { delay: 0.1, duration: 0.4 },
                    y: { duration: 2.8, repeat: Infinity, ease: 'easeInOut' },
                  }
            }
          />
          {/* Small verified aqua checkmark orb */}
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.25, type: 'spring', stiffness: 420, damping: 20 }}
            className="liquid-btn-secondary w-6.5 h-6.5 rounded-full flex items-center justify-center absolute right-0 bottom-1 border-2 border-white"
            aria-hidden="true"
          >
            <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
          </motion.span>
        </motion.button>
      </div>

      {/* Permanent blessing slogan line + reliable replay button */}
      <p className="mt-0.5 text-[12.5px] font-bold text-[#9A6808]">
        {BLESSING_SLOGAN}
      </p>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onReplay();
        }}
        className="relative z-20 mt-1.5 inline-flex items-center gap-1.5 rounded-full px-3 h-7 text-[11.5px] font-semibold text-[#5B45D6] bg-white/55 hover:bg-white/80 active:scale-95 border border-white/80 transition-all cursor-pointer shadow-xs"
      >
        <RotateCcw className="w-3 h-3" />
        <span>Replay Blessing</span>
      </button>
    </div>
  );
};
