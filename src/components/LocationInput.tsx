import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, LocateFixed, MapPin, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { TAMIL_NADU_LOCATIONS } from '../data/fleetData';

interface LocationInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  prefix?: string;
  required?: boolean;
  iconColorClass?: string;
  inputClassName?: string;
  enableCurrentLocation?: boolean;
}

async function reverseGeocode(lat: number, lon: number): Promise<string> {
  const fallback = `Current Location (${lat.toFixed(4)}, ${lon.toFixed(4)})`;
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5500);
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&zoom=16`,
      {
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
        },
      }
    );
    window.clearTimeout(timer);
    if (!res.ok) return fallback;
    const data = (await res.json()) as {
      address?: Record<string, string>;
      display_name?: string;
    };
    const addr = data?.address;
    if (addr) {
      const parts = [
        addr.suburb || addr.neighbourhood || addr.quarter || addr.road,
        addr.city || addr.town || addr.village || addr.county || addr.state_district,
        addr.state,
      ].filter(Boolean);
      const uniqueParts = Array.from(new Set(parts));
      if (uniqueParts.length > 0) {
        return uniqueParts.slice(0, 3).join(', ');
      }
    }
    if (data?.display_name) {
      return data.display_name.split(',').slice(0, 3).join(',').trim();
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export const LocationInput: React.FC<LocationInputProps> = ({
  id,
  value,
  onChange,
  placeholder,
  prefix,
  required = false,
  iconColorClass = 'text-[#6A4DF5]',
  inputClassName = '',
  enableCurrentLocation = true,
}) => {
  const [open, setOpen] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredSuggestions = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (!q) return TAMIL_NADU_LOCATIONS.slice(0, 7);
    return TAMIL_NADU_LOCATIONS.filter((loc) =>
      loc.toLowerCase().includes(q)
    ).slice(0, 7);
  }, [value]);

  const trimmed = value.trim();
  const isExactPreset = TAMIL_NADU_LOCATIONS.some(
    (loc) => loc.toLowerCase() === trimmed.toLowerCase()
  );

  const handleSelect = (loc: string) => {
    setGeoError(null);
    onChange(loc);
    setOpen(false);
    inputRef.current?.blur();
  };

  const handleUseCurrentLocation = () => {
    if (isLocating) return;
    setGeoError(null);

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoError('Location service is not supported in this browser.');
      setOpen(true);
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const resolved = await reverseGeocode(
            pos.coords.latitude,
            pos.coords.longitude
          );
          onChange(resolved);
          setOpen(false);
          inputRef.current?.blur();
        } finally {
          setIsLocating(false);
        }
      },
      (err) => {
        setIsLocating(false);
        setOpen(true);
        if (err.code === err.PERMISSION_DENIED) {
          setGeoError('Location permission denied. Allow access or type manually.');
        } else if (err.code === err.TIMEOUT) {
          setGeoError('Location request timed out. Please try again.');
        } else {
          setGeoError('Unable to detect your location right now.');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  };

  const rightPaddingClass = enableCurrentLocation
    ? value
      ? 'pr-14'
      : 'pr-9'
    : value
      ? 'pr-8'
      : 'pr-3.5';

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative flex items-center">
        <MapPin
          className={`w-3.5 h-3.5 ${iconColorClass} absolute left-3.5 pointer-events-none shrink-0`}
        />
        {prefix && <span className="sr-only">{prefix}</span>}
        <input
          ref={inputRef}
          id={id}
          type="text"
          value={value}
          required={required}
          autoComplete="off"
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setGeoError(null);
            onChange(e.target.value);
            if (!open) setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setOpen(false);
              inputRef.current?.blur();
            } else if (e.key === 'Enter' && open && trimmed) {
              setOpen(false);
            }
          }}
          placeholder={placeholder}
          className={`liquid-pill w-full h-10 pl-9 ${rightPaddingClass} rounded-full text-[13px] font-medium text-[#171923] placeholder:text-[#6E768A] focus:outline-none focus:ring-2 focus:ring-[#6A4DF5]/35 ${inputClassName}`}
        />

        <div className="absolute right-2 flex items-center gap-0.5">
          {value && (
            <button
              type="button"
              tabIndex={-1}
              onMouseDown={(e) => {
                e.preventDefault();
                setGeoError(null);
                onChange('');
                setOpen(true);
                inputRef.current?.focus();
              }}
              className="w-5 h-5 rounded-full flex items-center justify-center text-[#5D6579] hover:text-[#171923] hover:bg-white/70 transition-colors"
              aria-label={`Clear ${prefix || 'location'}`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          {enableCurrentLocation && (
            <button
              type="button"
              tabIndex={-1}
              disabled={isLocating}
              onMouseDown={(e) => {
                e.preventDefault();
                handleUseCurrentLocation();
              }}
              className="w-6 h-6 rounded-full flex items-center justify-center text-[#6A4DF5] hover:bg-[#6A4DF5]/12 transition-colors disabled:opacity-60"
              aria-label={`Use current location for ${prefix || 'location'}`}
              title="Use current location"
            >
              {isLocating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <LocateFixed className="w-3.5 h-3.5" />
              )}
            </button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 rounded-[20px] bg-white/95 backdrop-blur-xl border border-white shadow-[0_14px_34px_-10px_rgba(23,25,35,0.22)] p-1.5 max-h-64 overflow-y-auto"
          >
            {enableCurrentLocation && (
              <button
                type="button"
                disabled={isLocating}
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleUseCurrentLocation();
                }}
                className="w-full px-3 py-2.5 rounded-[14px] text-left text-[12.5px] font-semibold text-[#1E2230] bg-[#EDF7F6] hover:bg-[#DDF2F0] flex items-center gap-2.5 transition-colors mb-1 disabled:opacity-70"
              >
                <span className="w-7 h-7 rounded-full bg-[#38B2AE] text-white flex items-center justify-center shrink-0 shadow-xs">
                  {isLocating ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <LocateFixed className="w-3.5 h-3.5" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block leading-tight text-[#171923]">
                    {isLocating ? 'Detecting location...' : 'Use Current Location'}
                  </span>
                  <span className="block text-[11px] font-medium text-[#2D8E8A] leading-tight mt-0.5">
                    Auto-fill using GPS
                  </span>
                </span>
              </button>
            )}

            {geoError && (
              <p className="mx-1 mb-1 px-2.5 py-1.5 rounded-xl bg-[#FFF1F2] text-[11.5px] font-medium text-[#C23E4B]">
                {geoError}
              </p>
            )}

            {trimmed && !isExactPreset && (
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSelect(trimmed);
                }}
                className="w-full px-3 py-2 rounded-[14px] text-left text-[12.5px] font-semibold text-[#6A4DF5] hover:bg-[#6A4DF5]/10 flex items-center gap-2 transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Use &ldquo;{trimmed}&rdquo;</span>
              </button>
            )}

            {filteredSuggestions.length > 0 && (
              <p className="px-3 pt-1.5 pb-1 text-[10.5px] font-bold uppercase tracking-wide text-[#7A8296]">
                Popular Locations
              </p>
            )}

            {filteredSuggestions.map((loc) => (
              <button
                key={loc}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSelect(loc);
                }}
                className={`w-full px-3 py-2 rounded-[14px] text-left text-[12.5px] font-medium flex items-center gap-2 transition-colors ${
                  loc === value
                    ? 'bg-[#6A4DF5]/12 text-[#6A4DF5] font-semibold'
                    : 'text-[#1E2230] hover:bg-[#F1F3F9]'
                }`}
              >
                <MapPin className="w-3.5 h-3.5 text-[#8A92A6] shrink-0" />
                <span className="truncate">{loc}</span>
              </button>
            ))}

            {!trimmed && (
              <p className="px-3 py-1.5 text-[11px] text-[#6E768A] border-t border-[#E6EAF2] mt-1">
                Or type any custom street, town, or landmark
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
