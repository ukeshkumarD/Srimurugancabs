import React, { useState } from 'react';
import { ArrowRight, Check, Copy, Tag } from 'lucide-react';
import { motion } from 'motion/react';
import { PROMO_OFFERS } from '../data/fleetData';
import { PromoOffer } from '../types/cab';

interface OffersScreenProps {
  onApplyOffer: (offer: PromoOffer) => void;
}

export const OffersScreen: React.FC<OffersScreenProps> = ({ onApplyOffer }) => {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCopy = (code: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    setCopiedCode(code);
    window.setTimeout(() => setCopiedCode(null), 1800);
  };

  return (
    <div className="min-h-full px-4 sm:px-6 lg:px-8 pt-5 lg:pt-7 pb-24 lg:pb-12">
      <div className="max-w-4xl">
        <h1 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.02em] text-[#171923]">
          Offers & Privileges
        </h1>
        <p className="text-[13.5px] text-[#596072] mt-1">
          Exclusive savings on airport transfers, temple circuits, and outstation road trips.
        </p>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {PROMO_OFFERS.map((offer, idx) => {
            const isCopied = copiedCode === offer.code;
            const cardClass =
              idx === 0
                ? 'liquid-glass-iridescent'
                : idx === 1
                  ? 'liquid-glass-aqua'
                  : 'liquid-glass';

            return (
              <motion.article
                key={offer.id}
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  duration: 0.35,
                  delay: idx * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={{ y: -4 }}
                className={`${cardClass} rounded-[26px] p-5 flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-center gap-2 text-[12.5px] font-semibold text-[#4B5264]">
                    <Tag className="w-4 h-4 text-[#6A4DF5]" />
                    <span className="capitalize">
                      {offer.applicableTrip === 'all'
                        ? 'All Rides'
                        : `${offer.applicableTrip} Rides`}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Valid till {offer.validUntil}</span>
                  </div>

                  <h2 className="text-[20px] font-bold text-[#171923] mt-2.5 leading-snug">
                    {offer.title}
                  </h2>
                  <p className="text-[13.5px] text-[#4E5568] mt-1.5 leading-relaxed">
                    {offer.description}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-white/60 flex items-center justify-between gap-3">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => handleCopy(offer.code)}
                    className="liquid-pill h-10 px-3.5 rounded-full text-[#171923] text-[13px] font-bold tracking-wider flex items-center gap-2"
                  >
                    <span>{offer.code}</span>
                    {isCopied ? (
                      <motion.span
                        initial={{ scale: 0.5 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', stiffness: 460 }}
                      >
                        <Check className="w-4 h-4 text-[#2D8E8A]" />
                      </motion.span>
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[#596072]" />
                    )}
                  </motion.button>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onApplyOffer(offer)}
                    className={`liquid-shimmer h-10 px-4 rounded-full text-[13.5px] font-semibold flex items-center gap-1.5 whitespace-nowrap ${
                      idx % 2 === 0 ? 'liquid-btn-primary' : 'liquid-btn-secondary'
                    }`}
                  >
                    <span>Apply & Book</span>
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
