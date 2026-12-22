import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CarFront,
  MessageCircle,
  RotateCcw,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { BRAND_LOGO_URL } from '../data/fleetData';
import { Vehicle } from '../types/cab';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface CabChatbotProps {
  vehicles: Vehicle[];
  activeBookingsCount: number;
  userDisplayName?: string | null;
  onOpenBooking: () => void;
}

const STARTER_PROMPTS = [
  'Estimate Chennai to Pondicherry fare',
  'Best promo code for temple trip?',
  'How do I track my live cab?',
  'Sedan vs Innova rate enna?',
];

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text: 'Vanakkam! Ask me about cab fares, promo codes, temple circuits, or live ride tracking in **English**, **தமிழ்**, or **Tanglish**.',
};

/**
 * Safely renders inline **bold** segments into React nodes without HTML injection.
 */
function renderInlineText(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-[#171923]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderFormattedMessage(text: string, isUser: boolean): React.ReactNode {
  if (isUser) {
    return <p className="whitespace-pre-wrap break-words">{text}</p>;
  }
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 break-words">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;
        const isBullet = /^[-*•]\s+/.test(trimmed);
        if (isBullet) {
          return (
            <div key={i} className="flex items-start gap-2 pl-0.5">
              <span
                className="w-1.5 h-1.5 rounded-full bg-[#6A4DF5] shrink-0 mt-2"
                aria-hidden="true"
              />
              <span>{renderInlineText(trimmed.replace(/^[-*•]\s+/, ''))}</span>
            </div>
          );
        }
        return <p key={i}>{renderInlineText(trimmed)}</p>;
      })}
    </div>
  );
}

export const CabChatbot: React.FC<CabChatbotProps> = ({
  vehicles,
  activeBookingsCount,
  userDisplayName,
  onOpenBooking,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending, errorText, isOpen]);

  useEffect(() => {
    if (isOpen) {
      const t = window.setTimeout(() => inputRef.current?.focus(), 180);
      return () => window.clearTimeout(t);
    }
  }, [isOpen]);

  const sendMessage = async (rawText: string, appendUser = true) => {
    const trimmed = rawText.trim();
    if (!trimmed || isSending) return;

    setErrorText(null);
    setLastFailedPrompt(null);

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = appendUser ? [...messages, userMsg] : messages;
    if (appendUser) {
      setMessages(nextHistory);
      setInput('');
    }

    setIsSending(true);
    try {
      const payloadMessages = nextHistory
        .filter((m) => m.id !== 'welcome')
        .slice(-16)
        .map((m) => ({ role: m.role, text: m.text }));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: payloadMessages,
          context: {
            vehicles: vehicles.map((v) => ({
              name: v.detailTitle,
              ratePerKm: v.ratePerKm,
              baseFare: v.baseFare,
              seats: v.seats,
            })),
            activeBookingsCount,
            userName: userDisplayName || undefined,
          },
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        throw new Error(
          data.error || 'Could not reach the assistant right now. Please try again.'
        );
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply as string,
        },
      ]);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Network error. Please check your connection and try again.';
      setErrorText(msg);
      setLastFailedPrompt(trimmed);
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input, true);
  };

  const handleClearChat = () => {
    setMessages([WELCOME_MESSAGE]);
    setErrorText(null);
    setLastFailedPrompt(null);
    setInput('');
  };

  const showStarters = messages.length === 1 && !isSending;

  return (
    <>
      {/* Floating Chat Launcher Button */}
      <motion.button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        aria-label={isOpen ? 'Close chat assistant' : 'Open SM Cabs chat assistant'}
        aria-expanded={isOpen}
        className="liquid-btn-primary fixed bottom-[92px] right-4 lg:bottom-6 lg:right-6 z-40 w-14 h-14 rounded-full flex items-center justify-center cursor-pointer"
      >
        <AnimatePresence mode="wait" initial={false}>
          {isOpen ? (
            <motion.span
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.16 }}
            >
              <X className="w-6 h-6 text-white" />
            </motion.span>
          ) : (
            <motion.span
              key="open"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              transition={{ duration: 0.16 }}
            >
              <MessageCircle className="w-6 h-6 text-white" />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Floating Frosted Glass Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.section
            role="dialog"
            aria-label="SM Cabs Chat Assistant"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            className="liquid-glass fixed inset-x-3 bottom-[156px] sm:inset-x-auto sm:right-4 sm:w-[376px] lg:bottom-[88px] lg:right-6 z-40 max-h-[68vh] sm:h-[520px] sm:max-h-[76vh] rounded-[28px] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <header className="px-4 py-3 border-b border-white/65 bg-white/45 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-full bg-white/85 border border-white flex items-center justify-center shrink-0 overflow-hidden shadow-xs">
                  <img
                    src={BRAND_LOGO_URL}
                    alt="SM Cabs"
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <h2 className="text-[14.5px] font-bold text-[#171923] truncate leading-tight">
                    SM Cabs Assistant
                  </h2>
                  <p className="text-[11.5px] text-[#596072] truncate">
                    Fares · Offers · Tamil &amp; English
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {messages.length > 1 && (
                  <button
                    type="button"
                    onClick={handleClearChat}
                    title="Clear conversation"
                    aria-label="Clear conversation"
                    className="liquid-pill w-8 h-8 rounded-full flex items-center justify-center text-[#525A6E] hover:text-[#171923] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close chat"
                  className="liquid-pill w-8 h-8 rounded-full flex items-center justify-center text-[#171923] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </header>

            {/* Message Thread */}
            <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-3.5 space-y-3">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[86%] rounded-[20px] px-3.5 py-2.5 text-[13.5px] leading-relaxed ${
                        isUser
                          ? 'liquid-btn-primary text-white rounded-br-md'
                          : 'bg-white/78 border border-white/90 text-[#262B3A] rounded-bl-md shadow-[0_4px_12px_rgba(24,30,48,0.05)]'
                      }`}
                    >
                      {renderFormattedMessage(msg.text, isUser)}
                    </div>
                  </motion.div>
                );
              })}

              {/* Quick starter prompt chips */}
              {showStarters && (
                <div className="pt-1 flex flex-wrap gap-2">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt, true)}
                      className="liquid-pill px-3 py-1.5 rounded-full text-[12px] font-semibold text-[#4B39B8] hover:text-[#332296] text-left transition-colors cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}

              {/* Typing indicator */}
              {isSending && (
                <div className="flex justify-start" aria-label="Assistant is typing">
                  <div className="bg-white/78 border border-white/90 rounded-[20px] rounded-bl-md px-4 py-3 flex items-center gap-1.5">
                    {[0, 1, 2].map((dot) => (
                      <motion.span
                        key={dot}
                        className="w-2 h-2 rounded-full bg-[#6A4DF5]"
                        animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
                        transition={{
                          duration: 0.9,
                          delay: dot * 0.16,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Error banner with retry */}
              {errorText && (
                <div
                  role="alert"
                  className="rounded-[18px] bg-[#FCE8EA]/90 border border-[#F5C2C7] px-3.5 py-2.5 text-[12.5px] text-[#9E2430] flex items-start justify-between gap-2"
                >
                  <span>{errorText}</span>
                  {lastFailedPrompt && (
                    <button
                      type="button"
                      onClick={() => void sendMessage(lastFailedPrompt, false)}
                      className="inline-flex items-center gap-1 shrink-0 font-bold text-[#7E1A24] underline cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Retry</span>
                    </button>
                  )}
                </div>
              )}

              <div ref={listEndRef} />
            </div>

            {/* Footer Input + Book Cab shortcut */}
            <div className="px-3.5 pt-2 pb-3 border-t border-white/65 bg-white/40 shrink-0">
              <form onSubmit={handleSubmit} className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  maxLength={1000}
                  disabled={isSending}
                  placeholder="Ask about fares, routes, offers..."
                  aria-label="Message SM Cabs assistant"
                  className="liquid-pill flex-1 h-10 px-3.5 rounded-full text-[13.5px] text-[#171923] placeholder:text-[#666E82] focus:outline-none focus:ring-2 focus:ring-[#6A4DF5]/40 disabled:opacity-60"
                />
                <motion.button
                  type="submit"
                  disabled={!input.trim() || isSending}
                  whileTap={{ scale: 0.92 }}
                  aria-label="Send message"
                  className="liquid-btn-primary w-10 h-10 rounded-full flex items-center justify-center shrink-0 disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Send className="w-4 h-4 text-white" />
                </motion.button>
              </form>
              <div className="mt-2 flex items-center justify-between px-1">
                <span className="text-[11px] text-[#596072]">
                  Pay via UPI or Cash after ride
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    onOpenBooking();
                  }}
                  className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[#5B45D6] hover:text-[#3E2AB8] cursor-pointer"
                >
                  <CarFront className="w-3.5 h-3.5" />
                  <span>Book a Cab</span>
                </button>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
};
