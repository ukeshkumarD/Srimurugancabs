import React from 'react';
import { Bell, CheckCheck, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { AppTab, NotificationItem } from '../types/cab';

interface NotificationsSheetProps {
  isOpen: boolean;
  notifications: NotificationItem[];
  onClose: () => void;
  onMarkAllRead: () => void;
  onSelectNotification: (notif: NotificationItem) => void;
}

export const NotificationsSheet: React.FC<NotificationsSheetProps> = ({
  isOpen,
  notifications,
  onClose,
  onMarkAllRead,
  onSelectNotification,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end sm:items-start sm:justify-end bg-[#181B2C]/35 backdrop-blur-md sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Notifications"
        >
          <motion.div
            initial={{ y: 40, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="liquid-glass w-full sm:max-w-md rounded-t-[30px] sm:rounded-[30px] overflow-hidden"
          >
            <div className="p-5 border-b border-white/60 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Bell className="w-5 h-5 text-[#6A4DF5]" />
                <h2 className="text-[20px] font-bold text-[#171923]">
                  Notifications
                </h2>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onMarkAllRead}
                  className="liquid-pill h-9 px-3 rounded-full text-[12.5px] font-semibold text-[#6A4DF5] flex items-center gap-1"
                >
                  <CheckCheck className="w-4 h-4" />
                  <span>Mark read</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="liquid-pill w-9 h-9 rounded-full flex items-center justify-center text-[#171923]"
                  aria-label="Close notifications"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="max-h-[65vh] overflow-y-auto p-3 space-y-2">
              {notifications.map((notif, idx) => (
                <motion.button
                  key={notif.id}
                  type="button"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04, duration: 0.2 }}
                  onClick={() => onSelectNotification(notif)}
                  className={`w-full p-3.5 rounded-[20px] text-left transition-all ${
                    notif.read
                      ? 'bg-white/45 hover:bg-white/70 border border-white/60'
                      : 'liquid-pill'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[14px] font-bold text-[#171923]">
                      {notif.title}
                    </p>
                    <span className="text-[11.5px] text-[#596072] whitespace-nowrap shrink-0">
                      {notif.timeAgo}
                    </span>
                  </div>
                  <p className="text-[13px] text-[#4E5568] mt-1 leading-relaxed">
                    {notif.body}
                  </p>
                </motion.button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export type { AppTab };
