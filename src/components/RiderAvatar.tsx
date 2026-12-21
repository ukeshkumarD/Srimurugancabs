import React from 'react';

interface RiderAvatarProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  photoUrl?: string | null;
  displayName?: string | null;
}

export const RiderAvatar: React.FC<RiderAvatarProps> = ({
  size = 'md',
  className = '',
  photoUrl,
  displayName,
}) => {
  const dims =
    size === 'sm'
      ? 'w-9 h-9'
      : size === 'lg'
        ? 'w-16 h-16'
        : 'w-10 h-10';

  if (photoUrl) {
    return (
      <div
        className={`${dims} rounded-full overflow-hidden bg-white/80 ring-2 ring-white/90 shadow-[0_6px_16px_rgba(32,38,56,0.12)] shrink-0 ${className}`}
      >
        <img
          src={photoUrl}
          alt={displayName || 'Rider profile'}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`${dims} rounded-full overflow-hidden bg-white/80 ring-2 ring-white/90 shadow-[0_6px_16px_rgba(32,38,56,0.12)] shrink-0 flex items-center justify-center ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 64 64"
        className="w-full h-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="64" height="64" fill="#E6EBF5" />
        <circle cx="32" cy="24" r="13.5" fill="#1C1E2B" />
        <path
          d="M18.5 28C18.5 19 24.5 12 32 12C39.5 12 45.5 19 45.5 28V39C45.5 41 44 43 42 43H22C20 43 18.5 41 18.5 39V28Z"
          fill="#191B26"
        />
        <ellipse cx="32" cy="28" rx="9.5" ry="11" fill="#CA906C" />
        <path
          d="M22.5 25C24.5 20.5 28 18.5 32 18.5C36 18.5 39.5 20.5 41.5 25C38.5 22.5 35.5 21.8 32 21.8C28.5 21.8 25.5 22.5 22.5 25Z"
          fill="#191B26"
        />
        <circle cx="28.6" cy="27.5" r="1.15" fill="#182024" />
        <circle cx="35.4" cy="27.5" r="1.15" fill="#182024" />
        <circle cx="32" cy="24.2" r="0.95" fill="#B52B36" />
        <path
          d="M29 33C30.2 34.4 33.8 34.4 35 33"
          stroke="#7A3E32"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M14 64C15.5 51.5 22.5 44.5 32 44.5C41.5 44.5 48.5 51.5 50 64H14Z"
          fill="#6E52F6"
        />
        <path
          d="M27.5 44.8L32 51.5L36.5 44.8"
          stroke="#FFFFFF"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};
