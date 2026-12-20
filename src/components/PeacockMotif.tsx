import React from 'react';
import { motion } from 'motion/react';

interface PeacockMotifProps {
  className?: string;
}

/**
 * Animated refractive glass orb and concentric specular ring motif
 * matching the Liquid Glass UI Kit circular glass accents.
 */
export const PeacockMotif: React.FC<PeacockMotifProps> = ({ className = '' }) => {
  return (
    <motion.svg
      viewBox="0 0 360 360"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
      initial={{ opacity: 0.7, rotate: -4 }}
      animate={{
        opacity: [0.65, 0.9, 0.65],
        rotate: [-3, 3, -3],
        scale: [0.98, 1.03, 0.98],
      }}
      transition={{
        duration: 12,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    >
      <circle
        cx="90"
        cy="90"
        r="175"
        stroke="url(#liquidPrismRim)"
        strokeWidth="1.2"
        strokeOpacity="0.45"
      />
      <motion.circle
        cx="90"
        cy="90"
        r="128"
        stroke="url(#liquidAquaRim)"
        strokeWidth="1.4"
        strokeOpacity="0.52"
        animate={{ scale: [1, 1.04, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '90px 90px' }}
      />
      <motion.circle
        cx="90"
        cy="90"
        r="84"
        stroke="#FFFFFF"
        strokeWidth="1.2"
        strokeOpacity="0.65"
        strokeDasharray="6 8"
        animate={{ rotate: [0, 360] }}
        transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
        style={{ transformOrigin: '90px 90px' }}
      />
      <defs>
        <linearGradient id="liquidPrismRim" x1="0" y1="0" x2="260" y2="260" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" />
          <stop offset="0.5" stopColor="#8B72FF" stopOpacity="0.6" />
          <stop offset="1" stopColor="#5CD8D2" stopOpacity="0.4" />
        </linearGradient>
        <linearGradient id="liquidAquaRim" x1="0" y1="0" x2="220" y2="240" gradientUnits="userSpaceOnUse">
          <stop stopColor="#72E5DF" />
          <stop offset="1" stopColor="#F5BCA2" stopOpacity="0.6" />
        </linearGradient>
      </defs>
    </motion.svg>
  );
};
