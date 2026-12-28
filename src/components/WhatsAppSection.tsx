import { useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { BRAND } from '../data/siteData';
import { useToast } from './ToastContext';

const TOPICS = [
  {
    id: 'sip',
    label: 'Mutual Funds & SIP',
    template:
      'Hello The Stotram Wealth, I would like to discuss Mutual Funds and starting a SIP.',
  },
  {
    id: 'goals',
    label: 'Goal Planning',
    template:
      'Hello The Stotram Wealth, I would like help planning my long-term financial goals.',
  },
  {
    id: 'review',
    label: 'Portfolio Review',
    template:
      'Hello The Stotram Wealth, I would like to request a review of my existing mutual fund portfolio.',
  },
  {
    id: 'general',
    label: 'General Query',
    template:
      'Hello The Stotram Wealth, I have a question regarding investment services on Mutual Funds Dekho.',
  },
] as const;

export function buildWhatsAppHref(message: string): string {
  const trimmed = message.trim();
  const base = `https://wa.me/${BRAND.whatsappDigits}`;
  return trimmed ? `${base}?text=${encodeURIComponent(trimmed)}` : base;
}

function WhatsAppIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      <path d="M9.5 9.2c.2-.4.5-.5.8-.5h.4c.2 0 .4.1.5.4l.6 1.5c.1.2.1.4-.1.6l-.4.5c-.1.1-.1.3 0 .5.4.8 1.1 1.5 1.9 1.9.2.1.4.1.5 0l.5-.4c.2-.2.4-.2.6-.1l1.5.6c.3.1.4.3.4.5v.4c0 .3-.1.6-.5.8-.6.3-1.4.4-2.2.1-1.3-.4-2.5-1.3-3.4-2.5-.8-1-1.3-2.1-1.4-3.1 0-.4.1-.8.3-1.2z" />
    </svg>
  );
}

interface WhatsAppSectionProps {
  compact?: boolean;
}

export function WhatsAppSection({ compact = false }: WhatsAppSectionProps) {
  const { notify } = useToast();
  const [selectedTopic, setSelectedTopic] = useState<string>(TOPICS[0].id);
  const [message, setMessage] = useState<string>(TOPICS[0].template);
  const [copied, setCopied] = useState(false);

  const handleSelectTopic = (id: string, template: string) => {
    setSelectedTopic(id);
    setMessage(template);
  };

  const handleCopyNumber = async () => {
    try {
      await navigator.clipboard.writeText(BRAND.whatsappNumber);
      setCopied(true);
      notify(`Copied ${BRAND.whatsappName} (${BRAND.whatsappNumber}).`);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      notify(`WhatsApp number: ${BRAND.whatsappNumber}`, 'info');
    }
  };

  const whatsappHref = buildWhatsAppHref(message);

  if (compact) {
    return (
      <div className="mfd-surface-3d rounded-2xl p-6 space-y-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl mfd-icon-3d inline-flex items-center justify-center shrink-0 text-[#11733E]">
            <WhatsAppIcon className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-[#092D55]">WhatsApp Chat</h2>
            <p className="text-xs text-[#536579] mt-0.5 leading-relaxed">
              Message <span className="font-semibold text-[#092D55]">{BRAND.whatsappName}</span> directly for quick assistance.
            </p>
          </div>
        </div>

        <div className="mfd-recessed rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2">
          <div>
            <div className="text-[11px] text-[#536579]">{BRAND.whatsappName}</div>
            <div className="text-sm font-mono font-semibold text-[#092D55] tabular-nums">
              {BRAND.whatsappNumber}
            </div>
          </div>
          <button
            type="button"
            onClick={handleCopyNumber}
            aria-label="Copy WhatsApp number"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#092D55] mfd-btn-secondary-3d cursor-pointer shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#11733E]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        <a
          href={buildWhatsAppHref(TOPICS[0].template)}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-white text-sm font-semibold mfd-btn-whatsapp-3d whitespace-nowrap"
        >
          <WhatsAppIcon className="w-4 h-4" />
          <span>Chat on WhatsApp</span>
          <ArrowUpRight className="w-4 h-4" />
        </a>
      </div>
    );
  }

  return (
    <section
      aria-labelledby="whatsapp-connect-heading"
      className="max-w-[1280px] mx-auto px-4 md:px-6 pt-20"
    >
      <div className="mfd-surface-3d rounded-2xl overflow-hidden">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#11733E] via-[#25D366] to-[#092D55]" aria-hidden="true" />
        <div className="p-6 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left: Direct WhatsApp contact card */}
        <div className="lg:col-span-5 space-y-5">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#178F4F] to-[#0F6938] border border-[#25D366]/40 shadow-[0_8px_18px_-6px_rgba(17,115,62,0.5)] inline-flex items-center justify-center shrink-0 text-white">
              <WhatsAppIcon className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs font-bold text-[#0F6938]">Direct Messaging</div>
              <div className="text-sm font-bold text-[#092D55]">{BRAND.whatsappName}</div>
            </div>
          </div>

          <div>
            <h2
              id="whatsapp-connect-heading"
              className="text-2xl md:text-3xl font-bold tracking-tight text-[#092D55]"
            >
              Shift Directly to WhatsApp for a Quick Chat
            </h2>
            <p className="mt-2.5 text-sm md:text-base text-[#536579] leading-relaxed">
              Have a question about mutual funds, SIPs, goals, or your portfolio? Start a direct conversation with {BRAND.whatsappName} on WhatsApp — no form required.
            </p>
          </div>

          <div className="mfd-recessed rounded-xl p-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-medium text-[#536579]">Official WhatsApp Contact</div>
              <div className="text-sm font-bold text-[#092D55] mt-0.5">
                {BRAND.whatsappName}
              </div>
              <div className="text-base font-mono font-bold text-[#092D55] tabular-nums mt-0.5">
                {BRAND.whatsappNumber}
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopyNumber}
              aria-label={`Copy WhatsApp number ${BRAND.whatsappNumber}`}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#092D55] mfd-btn-secondary-3d cursor-pointer shrink-0"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-[#11733E]" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <p className="text-xs text-[#536579] leading-relaxed">
            Operated under {BRAND.entity} ({BRAND.arn}). Opens in WhatsApp App or WhatsApp Web in a new tab.
          </p>
        </div>

        {/* Right: Quick message composer + WhatsApp redirect CTA */}
        <div className="lg:col-span-7 space-y-4">
          <div>
            <div className="text-xs font-bold text-[#092D55] mb-2.5">
              Choose a quick topic (optional)
            </div>
            <div className="flex flex-wrap gap-2">
              {TOPICS.map((topic) => {
                const active = selectedTopic === topic.id;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => handleSelectTopic(topic.id, topic.template)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                      active ? 'mfd-btn-3d text-white' : 'mfd-btn-secondary-3d text-[#092D55]'
                    }`}
                  >
                    {topic.label}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="block">
            <span className="text-xs font-bold text-[#092D55]">
              Your message to {BRAND.whatsappName}
            </span>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write a brief message before opening WhatsApp..."
              className="mt-1.5 w-full px-4 py-3 rounded-xl bg-white border border-[#B6D4DE] text-sm text-[#092D55] placeholder:text-[#536579] outline-none focus:border-[#11733E] focus-visible:outline-[#11733E] shadow-[inset_0_2px_4px_rgba(1,41,105,0.06)]"
            />
          </label>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-lg text-white text-sm font-semibold mfd-btn-whatsapp-3d whitespace-nowrap"
            >
              <WhatsAppIcon className="w-5 h-5" />
              <span>Chat with {BRAND.whatsappName}</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
            <span className="text-xs font-semibold text-[#536579] font-mono tabular-nums">
              {BRAND.whatsappNumber}
            </span>
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}
