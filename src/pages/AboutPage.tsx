import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { BRAND, IMAGES, VERIFIED_TESTIMONIALS } from '../data/siteData';
import { SafeImage } from '../components/SafeImage';
import { usePageMeta } from '../hooks/usePageMeta';

export function AboutPage() {
  usePageMeta(
    'About Us',
    'Learn about Mutual Funds Dekho (The Stotram Moneymart, ARN-347083), active since 2016 in Jaipur, Rajasthan.'
  );

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-10 md:py-14 space-y-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center">
          <div className="text-xs text-[#536579] mb-3">
            About Us · Active Since {BRAND.activeSince} · Jaipur, Rajasthan
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[#092D55] leading-tight">
            Investor-First Mutual Fund Distribution, Grounded in Calm Clarity
          </h1>
          <p className="mt-4 text-base text-[#536579] leading-relaxed">
            <strong>{BRAND.name}</strong> is the digital platform of <strong>{BRAND.entity}</strong>, serving Indian individuals and families since {BRAND.activeSince}. Our work emphasizes need-based, transparent, and non-intrusive guidance built around long-term household goals rather than short-term market noise.
          </p>
          <p className="mt-4 text-base text-[#536579] leading-relaxed">
            Clients work directly with experienced team professionals — including Mr. Sushant Akar — across mutual fund research, systematic planning, protection reviews, and disciplined execution on NSE NMF II, BSE STAR MF, MFU, CAMS, and KFintech.
          </p>
          <div className="mt-8">
            <Link
              to="/contact-us?tab=appointment"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#073B82] text-white text-sm font-semibold hover:bg-[#0A4BA6] transition-colors"
            >
              <span>Schedule a Consultation</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
        <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#DCEBF0] min-h-[300px]">
          <SafeImage
            src={IMAGES.office}
            alt="The Stotram Moneymart advisory office in Jaipur"
            fallbackTitle="Jaipur Office"
            className="w-full h-full object-cover lg:h-full"
          />
        </div>
      </div>

      {/* Registration Details */}
      <section className="bg-white border border-[#DCEBF0] rounded-2xl p-6 md:p-10">
        <div className="flex items-start gap-3 mb-6">
          <ShieldCheck className="w-6 h-6 text-[#0077A3] shrink-0 mt-0.5" />
          <div>
            <h2 className="text-2xl font-bold text-[#092D55]">Verified Regulatory Credentials</h2>
            <p className="text-sm text-[#536579] mt-1">
              Full registration details published transparently per SEBI and AMFI norms.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pt-6 border-t border-[#DCEBF0] text-sm">
          <div>
            <div className="text-xs text-[#536579]">Registered Entity</div>
            <div className="font-semibold text-[#092D55] mt-1">{BRAND.entity}</div>
          </div>
          <div>
            <div className="text-xs text-[#536579]">AMFI Registration Number</div>
            <div className="font-mono font-semibold text-[#092D55] mt-1">{BRAND.arn}</div>
          </div>
          <div>
            <div className="text-xs text-[#536579]">MF ARN Validity</div>
            <div className="font-medium text-[#092D55] mt-1">{BRAND.mfValidity}</div>
          </div>
          <div>
            <div className="text-xs text-[#536579]">SIF ARN Validity</div>
            <div className="font-medium text-[#092D55] mt-1">{BRAND.sifValidity}</div>
          </div>
        </div>
        <p className="mt-6 text-xs text-[#536579] leading-relaxed">
          Regulatory clarification: {BRAND.entity} operates strictly as an AMFI-Registered Mutual Fund &amp; Specialized Investment Fund (SIF) Distributor providing trail-only execution and incidental guidance — not as a SEBI-Registered Investment Adviser (RIA).
        </p>
      </section>

      {/* Verified Client Experiences */}
      <section>
        <h2 className="text-2xl font-bold text-[#092D55] mb-6">Client Experiences</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {VERIFIED_TESTIMONIALS.map((t) => (
            <blockquote key={t.name} className="p-6 md:p-8 bg-white border border-[#DCEBF0] rounded-2xl">
              <p className="text-base text-[#092D55] leading-relaxed">“{t.quote}”</p>
              <footer className="mt-6 pt-4 border-t border-[#DCEBF0]">
                <div className="font-semibold text-[#092D55]">{t.name}</div>
                <div className="text-xs text-[#536579] mt-0.5">{t.relationship}</div>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>
    </div>
  );
}
