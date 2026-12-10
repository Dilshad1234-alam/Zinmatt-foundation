import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Bell, IndianRupee, Users, Mail, CheckCircle2, ArrowRight } from 'lucide-react';

const SEEN_STORAGE_KEY = 'zinmatt_admin_bell_seen_at';

function formatRelativeTime(timestamp) {
  if (!timestamp || Number.isNaN(timestamp)) return 'Recently';
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(timestamp).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function NotificationBell({
  donations = [],
  records = [],
  setActiveNav,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [seenAt, setSeenAt] = useState(() => {
    try {
      const saved = localStorage.getItem(SEEN_STORAGE_KEY);
      return saved ? Number(saved) || 0 : 0;
    } catch {
      return 0;
    }
  });
  const containerRef = useRef(null);

  // Close on outside click or Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  // Aggregate Paid/Verified Donations + Pending Volunteers + Unread Contact Enquiries
  const notifications = useMemo(() => {
    const items = [];

    (Array.isArray(donations) ? donations : []).forEach((don, idx) => {
      const st = String(don?.status || '').toLowerCase();
      if (st !== 'paid' && st !== 'verified') return;
      const ts = new Date(don.createdAt || don.updatedAt || 0).getTime() || 0;
      const donorName = don.donorName || don.fullName || 'Supporter';
      const amountFmt = Number(don.amount || 0).toLocaleString('en-IN');

      items.push({
        id: `don-${don._id || idx}`,
        kind: 'donation',
        targetNav: 'donations',
        title: `New Donation: ₹${amountFmt} from ${donorName}`,
        subtitle: don.cause || 'General Fund',
        timestamp: ts,
      });
    });

    (Array.isArray(records) ? records : []).forEach((rec, idx) => {
      const type = rec?.type;
      const st = String(rec?.status || '').toLowerCase();
      const ts = new Date(rec?.createdAt || 0).getTime() || 0;

      if (type === 'Volunteer' && st === 'pending') {
        items.push({
          id: `vol-${rec.id || idx}`,
          kind: 'volunteer',
          targetNav: 'volunteers',
          title: `Volunteer Application: ${rec.name || 'Applicant'}`,
          subtitle: rec.preferredCause || rec.initiative || 'General Volunteer',
          timestamp: ts,
        });
      } else if (type === 'Enquiry' && (st === 'unread' || st === 'new')) {
        items.push({
          id: `inq-${rec.id || idx}`,
          kind: 'enquiry',
          targetNav: 'contact',
          title: `New Enquiry: ${rec.name || 'Visitor'}`,
          subtitle: rec.topic || rec.initiative || 'General Inquiry',
          timestamp: ts,
        });
      }
    });

    return items.sort((a, b) => b.timestamp - a.timestamp).slice(0, 10);
  }, [donations, records]);

  const hasUnread = useMemo(
    () => notifications.some((item) => item.timestamp > seenAt),
    [notifications, seenAt]
  );

  const handleToggleBell = () => {
    const nowTs = Date.now();
    try {
      localStorage.setItem(SEEN_STORAGE_KEY, String(nowTs));
    } catch {
      // Ignore storage quota errors
    }
    setSeenAt(nowTs);
    setIsOpen((prev) => !prev);
  };

  const handleItemClick = (targetNav) => {
    setIsOpen(false);
    setActiveNav?.(targetNav);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={handleToggleBell}
        aria-expanded={isOpen}
        aria-label="Notifications"
        title="Notifications"
        className="relative p-2.5 rounded-xl border border-[#EEEEEE] bg-white text-[#242424] hover:bg-[#FFF9F5] transition-colors cursor-pointer"
      >
        <Bell className="w-4 h-4" />
        {hasUnread && (
          <span
            aria-label="Unread notifications"
            className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#FB7336] ring-2 ring-white"
          />
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white border border-[#EEEEEE] shadow-xl z-50 overflow-hidden animate-fade-in">
          <div className="px-4 py-3 bg-[#FFF9F5] border-b border-[#EEEEEE] flex items-center justify-between">
            <div>
              <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-sm text-[#242424]">
                Activity Alerts
              </h3>
              <p className="text-[11px] text-[#666666]">
                Recent donations, pending volunteers &amp; unread enquiries
              </p>
            </div>
            {notifications.length > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-[#FFEAD0] text-[#FB7336] text-[10px] font-bold">
                {notifications.length} recent
              </span>
            )}
          </div>

          {notifications.length === 0 ? (
            <div className="px-5 py-8 text-center space-y-2">
              <div className="w-10 h-10 rounded-full bg-[#E8F8EE] text-[#1B8044] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <p className="text-xs font-semibold text-[#242424]">
                All caught up — no new alerts
              </p>
              <p className="text-[11px] text-[#888888]">
                New paid donations, volunteer signups, and enquiries will appear here.
              </p>
            </div>
          ) : (
            <div className="max-h-96 overflow-y-auto divide-y divide-[#F5F5F5]">
              {notifications.map((item) => {
                const iconConfig =
                  item.kind === 'donation'
                    ? {
                        Icon: IndianRupee,
                        wrap: 'bg-[#FFF0E8] text-[#FB7336]',
                      }
                    : item.kind === 'volunteer'
                    ? {
                        Icon: Users,
                        wrap: 'bg-[#E8F8EE] text-[#1B8044]',
                      }
                    : {
                        Icon: Mail,
                        wrap: 'bg-[#FEF6E7] text-[#D97706]',
                      };
                const { Icon, wrap } = iconConfig;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleItemClick(item.targetNav)}
                    className="w-full px-4 py-3 text-left hover:bg-[#FFFDFB] transition-colors flex items-start gap-3 group cursor-pointer"
                  >
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${wrap}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-[#242424] group-hover:text-[#FB7336] transition-colors leading-snug">
                        {item.title}
                      </p>
                      <div className="flex items-center justify-between gap-2 mt-1">
                        <span className="text-[11px] text-[#666666] truncate">
                          {item.subtitle}
                        </span>
                        <span className="text-[10px] text-[#888888] font-medium shrink-0">
                          {formatRelativeTime(item.timestamp)}
                        </span>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-[#FB7336] shrink-0 mt-1 transition-colors" />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
