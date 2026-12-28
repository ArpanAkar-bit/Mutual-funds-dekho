import { useEffect, useRef, useState } from 'react';
import { Send, X } from 'lucide-react';
import { BRAND } from '../data/siteData';
import { buildWhatsAppHref } from './WhatsAppSection';

const QUICK_PROMPTS = [
  'I want to start a SIP.',
  'Help me plan a financial goal.',
  'I need a portfolio review.',
] as const;

function WhatsAppMark({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M16.04 3C8.86 3 3.02 8.84 3.02 16.02c0 2.3.6 4.54 1.74 6.52L3 29l6.65-1.74a13 13 0 0 0 6.39 1.66h.01c7.18 0 13.02-5.84 13.02-13.02C29.07 8.84 23.22 3 16.04 3zm0 23.73h-.01a10.78 10.78 0 0 1-5.5-1.5l-.39-.23-3.95 1.03 1.05-3.85-.25-.4a10.77 10.77 0 0 1-1.65-5.76c0-5.95 4.85-10.8 10.81-10.8 2.89 0 5.6 1.12 7.64 3.17a10.74 10.74 0 0 1 3.16 7.64c0 5.95-4.85 10.7-10.91 10.7zm5.92-8.08c-.32-.16-1.92-.95-2.22-1.06-.3-.11-.52-.16-.73.16-.22.33-.84 1.06-1.03 1.28-.19.21-.38.24-.7.08-.33-.16-1.37-.5-2.61-1.6-.96-.86-1.62-1.92-1.8-2.25-.19-.32-.02-.5.14-.66.15-.15.32-.38.49-.57.16-.19.21-.32.32-.54.11-.22.05-.41-.03-.57-.08-.16-.73-1.76-1-2.41-.26-.63-.53-.55-.73-.56h-.62c-.22 0-.57.08-.87.41-.3.32-1.14 1.11-1.14 2.71s1.17 3.14 1.33 3.36c.16.22 2.3 3.51 5.57 4.92.78.34 1.39.54 1.86.69.78.25 1.49.21 2.05.13.63-.09 1.92-.79 2.19-1.55.27-.76.27-1.41.19-1.55-.08-.13-.3-.21-.62-.38z" />
    </svg>
  );
}

export function FloatingWhatsApp() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState(
    `Hello ${BRAND.whatsappName}, I would like to connect regarding Mutual Funds Dekho.`
  );
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    }

    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  const whatsappHref = buildWhatsAppHref(message);

  return (
    <div
      ref={containerRef}
      className="fixed bottom-[72px] right-4 lg:bottom-6 lg:right-6 z-50 flex flex-col items-end gap-3"
    >
      {/* Popup Chat Card */}
      {open && (
        <div
          role="dialog"
          aria-label={`Chat on WhatsApp with ${BRAND.whatsappName}`}
          className="w-[min(340px,calc(100vw-2rem))] rounded-2xl overflow-hidden bg-white border border-[#DCEBF0] mfd-dropdown-3d mfd-wa-popup-in"
        >
          {/* Header */}
          <div className="mfd-wa-header px-4 py-3.5 text-white flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-white/15 border border-white/25 inline-flex items-center justify-center shrink-0">
                <WhatsAppMark className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold leading-snug truncate">
                  {BRAND.whatsappName}
                </div>
                <div className="text-[11px] font-mono text-emerald-100 tabular-nums">
                  {BRAND.whatsappNumber}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close WhatsApp popup"
              className="w-8 h-8 rounded-full hover:bg-white/15 inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4 text-white" />
            </button>
          </div>

          {/* Body */}
          <div className="p-4 bg-[#E4F3F8] space-y-3.5">
            <div className="bg-white border border-[#DCEBF0] rounded-xl rounded-tl-sm px-3.5 py-2.5 text-xs text-[#092D55] leading-relaxed shadow-[0_2px_6px_-2px_rgba(1,41,105,0.08)]">
              <div className="text-[11px] font-semibold text-[#11733E] mb-0.5">
                {BRAND.whatsappName}
              </div>
              Namaste! How can we help you with Mutual Funds, SIPs, or your Financial Goals today?
            </div>

            <div className="flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => setMessage(`Hello ${BRAND.whatsappName}, ${prompt}`)}
                  className="px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-[#092D55] bg-white border border-[#DCEBF0] hover:border-[#11733E]/50 hover:bg-emerald-50/40 transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>

            <label className="block">
              <span className="sr-only">Message for {BRAND.whatsappName}</span>
              <textarea
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your message..."
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#DCEBF0] text-xs text-[#092D55] placeholder:text-[#536579] outline-none focus:border-[#11733E]"
              />
            </label>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold mfd-btn-whatsapp-3d"
            >
              <Send className="w-4 h-4" />
              <span>Start WhatsApp Chat</span>
            </a>

            <div className="text-[10px] text-center text-[#536579]">
              {BRAND.entity} · {BRAND.arn} · Opens WhatsApp directly
            </div>
          </div>
        </div>
      )}

      {/* Floating Circular WhatsApp Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={
          open
            ? `Close WhatsApp chat for ${BRAND.whatsappName}`
            : `Open WhatsApp chat with ${BRAND.whatsappName} (${BRAND.whatsappNumber})`
        }
        className="w-14 h-14 rounded-full mfd-wa-fab-3d text-white inline-flex items-center justify-center cursor-pointer focus-visible:outline-[#11733E]"
      >
        {open ? (
          <X className="w-6 h-6 text-white" strokeWidth={2.25} />
        ) : (
          <WhatsAppMark className="w-8 h-8 text-white" />
        )}
      </button>
    </div>
  );
}
