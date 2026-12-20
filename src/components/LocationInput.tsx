import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MapPin, X } from 'lucide-react';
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
}) => {
  const [open, setOpen] = useState(false);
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
    onChange(loc);
    setOpen(false);
    inputRef.current?.blur();
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative flex items-center">
        <MapPin
          className={`w-3.5 h-3.5 ${iconColorClass} absolute left-3.5 pointer-events-none shrink-0`}
        />
        {prefix && (
          <span className="sr-only">{prefix}</span>
        )}
        <input
          ref={inputRef}
          id={id}
          type="text"
          value={value}
          required={required}
          autoComplete="off"
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            if (!open) setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setOpen(false);
              inputRef.current?.blur();
            } else if (e.key === 'Enter' && open) {
              if (trimmed) {
                setOpen(false);
              }
            }
          }}
          placeholder={placeholder}
          className={`liquid-pill w-full h-10 pl-9 pr-8 rounded-full text-[13px] font-medium text-[#171923] placeholder:text-[#6E768A] focus:outline-none focus:ring-2 focus:ring-[#6A4DF5]/35 ${inputClassName}`}
        />
        {value && (
          <button
            type="button"
            tabIndex={-1}
            onMouseDown={(e) => {
              e.preventDefault();
              onChange('');
              setOpen(true);
              inputRef.current?.focus();
            }}
            className="absolute right-2.5 w-5 h-5 rounded-full flex items-center justify-center text-[#5D6579] hover:text-[#171923] hover:bg-white/70 transition-colors"
            aria-label={`Clear ${prefix || 'location'}`}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 rounded-[20px] bg-white/95 backdrop-blur-xl border border-white shadow-[0_14px_34px_-10px_rgba(23,25,35,0.22)] p-1.5 max-h-56 overflow-y-auto"
          >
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
