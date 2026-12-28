import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { BRAND, SERVICES } from '../data/siteData';
import { ContactSubmission, storage } from '../utils/storage';
import { useToast } from '../components/ToastContext';
import { WhatsAppSection } from '../components/WhatsAppSection';
import { usePageMeta } from '../hooks/usePageMeta';

type FormTab = 'Appointment' | 'Callback' | 'Contact' | 'Service Inquiry';

export function ContactPage() {
  usePageMeta(
    'Contact Us & Book Appointment',
    'Connect with Mutual Funds Dekho (The Stotram Moneymart, Jaipur). Book an appointment, request a callback, or send a service inquiry.'
  );

  const [params] = useSearchParams();
  const initialTabParam = params.get('tab');
  const initialService = params.get('service') || SERVICES[0].title;

  const mapTab = (t: string | null): FormTab => {
    if (t === 'appointment') return 'Appointment';
    if (t === 'callback') return 'Callback';
    if (t === 'inquiry') return 'Service Inquiry';
    return 'Contact';
  };

  const { notify } = useToast();
  const [tab, setTab] = useState<FormTab>(mapTab(initialTabParam));
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState(initialService);
  const [preferredDate, setPreferredDate] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<{ referenceId: string; message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) {
      notify('Please agree to the privacy & data consent checkbox.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: tab,
          name,
          email,
          phone,
          service: tab === 'Service Inquiry' || tab === 'Appointment' ? service : undefined,
          preferredDate: tab === 'Appointment' ? preferredDate : undefined,
          message,
          consent,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify(json.error || 'Please check all required fields.', 'error');
      } else {
        const record: ContactSubmission = {
          id: json.referenceId,
          type: tab,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          service,
          preferredDate,
          message: message.trim(),
          createdAt: new Date().toISOString(),
        };
        storage.addInquiry(record);
        setConfirmation({ referenceId: json.referenceId, message: json.message });
        setName('');
        setEmail('');
        setPhone('');
        setMessage('');
        setPreferredDate('');
        setConsent(false);
        notify('Your inquiry has been validated and recorded.');
      }
    } catch {
      notify('Network error submitting inquiry. Please try calling us directly.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-10 md:py-14">
      <div className="mb-10">
        <div className="text-xs text-[#536579] mb-2">Contact Us · {BRAND.entity}</div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[#092D55]">
          Get Financial Guidance
        </h1>
        <p className="mt-2 text-sm md:text-base text-[#536579] max-w-2xl">
          Book an appointment, request a callback, or inquire about mutual funds, SIP, SWP, STP, insurance, NPS, SGB, or PMS/AIF services.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Verified Contact Info */}
        <div className="lg:col-span-4 space-y-5">
          <div className="mfd-surface-3d rounded-2xl p-6 space-y-5">
            <h2 className="text-lg font-bold text-[#092D55]">Direct Office Details</h2>
            <div className="flex items-start gap-3 text-sm">
              <Phone className="w-4 h-4 text-[#0077A3] shrink-0 mt-1" />
              <div>
                <div className="text-xs text-[#536579]">Phone</div>
                <a href={BRAND.phoneHref} className="font-mono font-semibold text-[#092D55] hover:text-[#0077A3]">
                  {BRAND.phone}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3 text-sm">
              <Mail className="w-4 h-4 text-[#0077A3] shrink-0 mt-1" />
              <div>
                <div className="text-xs text-[#536579]">Email</div>
                <a href={BRAND.emailHref} className="font-medium text-[#092D55] hover:text-[#0077A3] break-all">
                  {BRAND.email}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3 text-sm">
              <MapPin className="w-4 h-4 text-[#0077A3] shrink-0 mt-1" />
              <div>
                <div className="text-xs text-[#536579]">Office Address</div>
                <p className="text-[#092D55] leading-relaxed">{BRAND.address}</p>
              </div>
            </div>
          </div>

          <WhatsAppSection compact />

          <div className="mfd-surface-navy-3d text-white rounded-2xl p-6 text-xs leading-relaxed space-y-1.5">
            <div className="font-semibold text-sm">{BRAND.entity}</div>
            <div className="font-mono text-[#7DDDF4]">{BRAND.arn}</div>
            <div className="text-slate-300">MF Validity: {BRAND.mfValidity}</div>
            <div className="text-slate-300">SIF Validity: {BRAND.sifValidity}</div>
          </div>
        </div>

        {/* Form Area */}
        <div className="lg:col-span-8 mfd-surface-3d rounded-2xl p-6 md:p-8">
          <div className="flex overflow-x-auto mfd-scroll gap-1.5 p-1.5 mfd-recessed rounded-xl mb-6 w-fit max-w-full">
            {(['Appointment', 'Callback', 'Contact', 'Service Inquiry'] as FormTab[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setTab(t);
                  setConfirmation(null);
                }}
                className={`px-4 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === t ? 'mfd-btn-3d text-white' : 'text-[#536579] hover:text-[#092D55]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {confirmation ? (
            <div className="py-10 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-[#0077A3] mx-auto" />
              <h2 className="text-xl font-bold text-[#092D55]">Request Validated</h2>
              <div className="text-xs font-mono text-[#536579]">
                Reference ID: {confirmation.referenceId}
              </div>
              <p className="text-sm text-[#536579] max-w-md mx-auto leading-relaxed">
                {confirmation.message}
              </p>
              <button
                type="button"
                onClick={() => setConfirmation(null)}
                className="mt-4 px-5 py-2.5 rounded-lg border border-[#DCEBF0] text-sm font-semibold text-[#092D55] hover:bg-[#E4F3F8] cursor-pointer"
              >
                Send another inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block text-sm">
                  <span className="font-semibold text-[#092D55]">Full Name *</span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 w-full px-3.5 py-2.5 rounded-lg border border-[#B6D4DE] bg-white text-sm text-[#092D55] outline-none focus:border-[#092D55]"
                  />
                </label>
                <label className="block text-sm">
                  <span className="font-semibold text-[#092D55]">Phone Number *</span>
                  <input
                    type="tel"
                    required
                    minLength={8}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91"
                    className="mt-1 w-full px-3.5 py-2.5 rounded-lg border border-[#B6D4DE] bg-white text-sm text-[#092D55] outline-none focus:border-[#092D55]"
                  />
                </label>
              </div>

              <label className="block text-sm">
                <span className="font-semibold text-[#092D55]">Email Address *</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full px-3.5 py-2.5 rounded-lg border border-[#B6D4DE] bg-white text-sm text-[#092D55] outline-none focus:border-[#092D55]"
                />
              </label>

              {(tab === 'Appointment' || tab === 'Service Inquiry') && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block text-sm">
                    <span className="font-semibold text-[#092D55]">Service Topic</span>
                    <select
                      value={service}
                      onChange={(e) => setService(e.target.value)}
                      className="mt-1 w-full px-3.5 py-2.5 rounded-lg border border-[#B6D4DE] text-sm text-[#092D55] bg-white"
                    >
                      {SERVICES.map((s) => (
                        <option key={s.id} value={s.title}>{s.title}</option>
                      ))}
                    </select>
                  </label>
                  {tab === 'Appointment' && (
                    <label className="block text-sm">
                      <span className="font-semibold text-[#092D55]">Preferred Date</span>
                      <input
                        type="date"
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="mt-1 w-full px-3.5 py-2.5 rounded-lg border border-[#B6D4DE] bg-white text-sm text-[#092D55]"
                      />
                    </label>
                  )}
                </div>
              )}

              <label className="block text-sm">
                <span className="font-semibold text-[#092D55]">How can we help? *</span>
                <textarea
                  required
                  minLength={5}
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your financial goals, time horizon, or questions..."
                  className="mt-1 w-full px-3.5 py-2.5 rounded-lg border border-[#B6D4DE] bg-white text-sm text-[#092D55] outline-none focus:border-[#092D55]"
                />
              </label>

              <label className="flex items-start gap-2.5 text-xs text-[#536579] cursor-pointer">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 rounded border-[#B6D4DE]"
                />
                <span>
                  I consent to {BRAND.entity} contacting me regarding this inquiry in accordance with the Privacy Policy (DPDP Act, 2023).
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 rounded-lg text-white text-sm font-semibold mfd-btn-cyan-3d disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Submitting...' : `Submit ${tab}`}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
