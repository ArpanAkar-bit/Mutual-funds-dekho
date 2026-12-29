import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Calculator,
  ExternalLink,
  GitCompareArrows,
  LineChart,
  MessageCircle,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  BRAND,
  IMAGES,
  BLOG_ARTICLES,
  VERIFIED_TESTIMONIALS,
} from '../data/siteData';
import { SafeImage } from '../components/SafeImage';
import { HeroSearchBar } from '../components/HeroSearchBar';
import { InlineSipWorkbench } from '../components/InlineSipWorkbench';
import { NetworkBackdrop } from '../components/NetworkBackdrop';
import { ScrollReveal } from '../components/ScrollReveal';
import { WhatsAppSection } from '../components/WhatsAppSection';
import { usePageMeta } from '../hooks/usePageMeta';

interface MarketRef {
  name: string;
  exchange: string;
  note: string;
  url: string;
  displayValue?: string;
  change?: number;
  changeDisplay?: string;
  changePercent?: string;
  asOfDate?: string;
  sourceLabel?: string;
  isProxy?: boolean;
}

interface MarketOverviewResp {
  feedConfigured: boolean;
  provider?: 'truedata' | 'alphavantage' | 'none';
  asOf: string;
  status?: 'live_delayed' | 'rate_limited' | 'delayed_or_unconfigured' | 'partial';
  message: string;
  references: MarketRef[];
}

export function HomePage() {
  usePageMeta(
    'Understand. Plan. Invest. Grow.',
    'Research mutual funds, plan your financial goals, calculate SIP, SWP & STP returns, and make informed financial decisions with Mutual Funds Dekho (ARN-347083).'
  );

  const [market, setMarket] = useState<MarketOverviewResp | null>(null);
  const [marketLoading, setMarketLoading] = useState(true);

  useEffect(() => {
    fetch('/api/market-overview')
      .then((r) => r.json())
      .then((d: MarketOverviewResp) => setMarket(d))
      .catch(() => setMarket(null))
      .finally(() => setMarketLoading(false));
  }, []);

  const heroQuickCards = [
    { label: 'Mutual Funds', to: '/mf-research', Icon: LineChart },
    { label: 'SIP Plans', to: '/services#sip', Icon: TrendingUp },
    { label: 'Calculators', to: '/calculators', Icon: Calculator },
    { label: 'Goal Planner', to: '/goal-planner', Icon: Target },
  ];

  const featuredSolutions = [
    {
      title: 'Mutual Funds',
      desc: 'Equity, debt, hybrid, ELSS, and index schemes mapped to your horizon.',
      cta: 'Explore Funds',
      to: '/mf-research',
    },
    {
      title: 'Systematic Investment Plan',
      desc: 'Build wealth steadily with disciplined monthly SIP and annual step-ups.',
      cta: 'Plan Your SIP',
      to: '/calculators/sip-return-calculator',
    },
    {
      title: 'Goal Planner',
      desc: 'Model retirement, dream home, and education targets adjusted for inflation.',
      cta: 'Map Your Goals',
      to: '/goal-planner',
    },
    {
      title: 'Retirement & SWP',
      desc: 'Structure calm post-retirement monthly withdrawals and capital longevity.',
      cta: 'Simulate SWP',
      to: '/calculators/swp-return-calculator',
    },
  ];

  const quickStripLinks = [
    { label: 'MF Research', to: '/mf-research', Icon: LineChart },
    { label: 'SIP Top-up', to: '/calculators/top-up-sip-calculator', Icon: TrendingUp },
    { label: 'Compare Funds', to: '/mf-research/comparison', Icon: GitCompareArrows },
    { label: 'Ask DEKHO AI', to: '/dekho-ai', Icon: MessageSquareText },
    {
      label: 'WhatsApp Desk',
      href: `https://wa.me/${BRAND.whatsappDigits}?text=${encodeURIComponent(
        `Hello ${BRAND.whatsappName}, I would like to discuss Mutual Funds and financial planning.`
      )}`,
      Icon: MessageCircle,
    },
  ];

  const programmes = [
    {
      title: 'AMFI Fund Screening',
      desc: 'Filter schemes by category, AMC, trailing CAGR, Sharpe ratio, and historical SIP XIRR.',
      cta: 'Open Screener',
      to: '/mf-research',
    },
    {
      title: 'Rolling Returns Analysis',
      desc: 'Evaluate 1-Year and 3-Year consistency across market cycles without end-date bias.',
      cta: 'Inspect Rolling Returns',
      to: '/mf-research/rolling-returns',
    },
    {
      title: 'DEKHO AI Learning',
      desc: 'Ask plain-English questions about SIP, SWP, STP, XIRR, taxation, and fund concepts.',
      cta: 'Start Learning',
      to: '/dekho-ai',
    },
  ];

  const trustStats = [
    { value: BRAND.activeSince, label: 'Serving Indian families since' },
    { value: '13', label: 'Transparent financial calculators' },
    { value: '6', label: 'Live AMFI research modules' },
    { value: '11', label: 'Investment & protection services' },
  ];

  return (
    <div className="bg-[#EFF9FC]">
      {/* 1. Full-Bleed Editorial Lifestyle Hero */}
      <section className="relative overflow-x-clip bg-[#071629] text-white">
        <img
          src={IMAGES.heroBanner}
          alt="Confident Indian investor planning wealth calmly from a sunlit garden terrace"
          className="absolute inset-0 w-full h-full object-cover object-[72%_25%] md:object-[68%_22%]"
          referrerPolicy="no-referrer"
        />
        {/* Measured contrast scrim so left typography is razor-sharp while right portrait stays warm & vivid */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#071629]/45 md:bg-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#071629]/92 via-[#071629]/62 to-[#071629]/12"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#071629]/82 via-transparent to-[#071629]/28"
        />

        <div className="relative z-10 max-w-[1280px] mx-auto px-4 md:px-6 pt-14 pb-10 md:pt-24 md:pb-12 min-h-[500px] lg:min-h-[560px] flex flex-col justify-between gap-10 md:gap-12">
          {/* Top editorial copy */}
          <div className="max-w-xl">
            <div className="text-xs md:text-sm font-medium text-[#7DDDF4] mb-3.5 tracking-wide">
              {BRAND.entity} <span aria-hidden="true" className="text-white/40">·</span>{' '}
              <span className="text-slate-100">{BRAND.arn}</span>
            </div>
            <h1 className="text-[clamp(2.25rem,4.4vw,3.6rem)] font-bold tracking-tight leading-[1.08] text-white">
              Invest with clarity. Build lasting wealth.
            </h1>
            <p className="mt-4 text-base md:text-lg text-slate-200 leading-relaxed max-w-md">
              Research mutual funds, calculate returns, and map every family milestone with calm, transparent guidance.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link
                to="/mf-research"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-white text-sm font-semibold mfd-btn-cyan-3d whitespace-nowrap"
              >
                <span>Explore Mutual Funds</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/goal-planner"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-semibold mfd-btn-ghost-dark whitespace-nowrap"
              >
                <span>Plan Your Goals</span>
              </Link>
            </div>
          </div>

          {/* Bottom Floating Search + Quick Category Row */}
          <div className="flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-6 pt-2">
            <HeroSearchBar />

            <div className="grid grid-cols-2 sm:flex sm:items-center gap-2.5 sm:overflow-x-auto pb-1 lg:pb-0 mfd-scroll">
              {heroQuickCards.map(({ label, to, Icon }) => (
                <Link
                  key={label}
                  to={to}
                  className="group inline-flex items-center gap-2 sm:gap-2.5 px-3 sm:px-4 py-2.5 rounded-xl bg-white/95 hover:bg-white border border-white/80 text-[#092D55] shadow-[0_12px_28px_-12px_rgba(4,14,28,0.48)] transition-all hover:-translate-y-0.5 whitespace-nowrap shrink-0"
                >
                  <span className="w-7 h-7 rounded-lg bg-[#E4F3F8] group-hover:bg-[#08B4D2]/18 inline-flex items-center justify-center shrink-0 transition-colors">
                    <Icon className="w-4 h-4 text-[#073B82]" strokeWidth={2} />
                  </span>
                  <span className="text-xs md:text-sm font-semibold truncate">{label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. "What Do You Need Today?" — 4-Column Featured Solutions + Service Quick-Strip */}
      <section className="max-w-[1280px] mx-auto px-4 md:px-6 pt-16 pb-16 md:pt-20 md:pb-20">
        <ScrollReveal>
          <div className="text-center max-w-2xl mx-auto mb-10 md:mb-12">
            <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#00658F] mb-2">
              What Do You Need Today?
            </div>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-[#092D55] leading-tight">
              Every financial goal, one trusted partner
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredSolutions.map((item) => (
              <Link
                key={item.title}
                to={item.to}
                className="group bg-white border border-[#DCEBF0] rounded-2xl p-6 hover:border-[#08B4D2] shadow-[0_10px_26px_-16px_rgba(9,45,85,0.18)] mfd-card-lift flex flex-col justify-between min-h-[196px]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-bold text-[#092D55] leading-snug">
                      {item.title}
                    </h3>
                    <ArrowUpRight className="w-4 h-4 text-[#536579] group-hover:text-[#08B4D2] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 mt-1" />
                  </div>
                  <p className="mt-2.5 text-sm text-[#536579] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
                <div className="mt-6 text-xs font-bold text-[#00658F] group-hover:text-[#073B82] inline-flex items-center gap-1 transition-colors">
                  <span>{item.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            ))}
          </div>

          {/* Horizontal Quick-Service Strip */}
          <div className="mt-8 bg-white border border-[#DCEBF0] rounded-2xl p-2 shadow-[0_10px_26px_-18px_rgba(9,45,85,0.18)] flex flex-col lg:flex-row lg:items-center gap-2">
            <div className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#073B82] text-white text-xs font-semibold whitespace-nowrap shrink-0">
              <Sparkles className="w-4 h-4 text-[#7DDDF4]" />
              <span>Quick Tools</span>
            </div>
            <div className="flex-1 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1.5">
              {quickStripLinks.map(({ label, to, href, Icon }) =>
                href ? (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs md:text-sm font-medium text-[#092D55] hover:bg-[#EFF9FC] hover:text-[#00658F] transition-colors whitespace-nowrap"
                  >
                    <Icon className="w-4 h-4 text-[#08B4D2] shrink-0" strokeWidth={1.9} />
                    <span className="truncate">{label}</span>
                  </a>
                ) : (
                  <Link
                    key={label}
                    to={to!}
                    className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs md:text-sm font-medium text-[#092D55] hover:bg-[#EFF9FC] hover:text-[#00658F] transition-colors whitespace-nowrap"
                  >
                    <Icon className="w-4 h-4 text-[#08B4D2] shrink-0" strokeWidth={1.9} />
                    <span className="truncate">{label}</span>
                  </Link>
                )
              )}
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 3. Interactive 2-Column Split Workbench: Goal Path + Live Calculator */}
      <section className="bg-[#E4F3F8] border-y border-[#DCEBF0] py-16 md:py-20">
        <ScrollReveal className="max-w-[1280px] mx-auto px-4 md:px-6">
          <InlineSipWorkbench />
        </ScrollReveal>
      </section>

      {/* 4. Editorial Lounge Banner + 3-Column Wealth Programmes Row */}
      <section className="max-w-[1280px] mx-auto px-4 md:px-6 py-16 md:py-24">
        <ScrollReveal>
          <div className="bg-white border border-[#DCEBF0] rounded-2xl overflow-hidden shadow-[0_16px_38px_-18px_rgba(9,45,85,0.2)] grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-5 p-7 md:p-10 flex flex-col justify-center">
              <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#00658F] mb-2">
                Personalised Distribution Desk
              </div>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#092D55] leading-snug">
                Calm, transparent guidance for every stage of your family’s wealth journey
              </h2>
              <p className="mt-3 text-sm md:text-base text-[#536579] leading-relaxed">
                From your first ₹1,000 monthly SIP to retirement SWP and protection planning — explore all 11 services under {BRAND.entity}.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to="/services"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-white text-sm font-semibold mfd-btn-3d whitespace-nowrap"
                >
                  <span>View All 11 Services</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/contact-us?tab=appointment"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-semibold text-[#073B82] hover:bg-[#EFF9FC] transition-colors whitespace-nowrap"
                >
                  <Wallet className="w-4 h-4 text-[#08B4D2]" />
                  <span>Book Consultation</span>
                </Link>
              </div>
            </div>
            <div className="lg:col-span-7 min-h-[260px] lg:min-h-[340px] relative">
              <SafeImage
                src={IMAGES.loungeBanner}
                alt="Indian couple reviewing mutual fund portfolio plans in a modern sunlit living room"
                fallbackTitle="Wealth Guidance"
                className="w-full h-full object-cover object-center lg:h-full"
              />
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
            {programmes.map((prog) => (
              <Link
                key={prog.title}
                to={prog.to}
                className="group bg-white border border-[#DCEBF0] rounded-2xl p-6 md:p-7 hover:border-[#08B4D2] shadow-[0_10px_24px_-16px_rgba(9,45,85,0.16)] mfd-card-lift flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-xl font-bold text-[#092D55] leading-snug">
                      {prog.title}
                    </h3>
                    <ArrowUpRight className="w-4 h-4 text-[#536579] group-hover:text-[#08B4D2] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 mt-1" />
                  </div>
                  <p className="mt-2.5 text-sm text-[#536579] leading-relaxed">{prog.desc}</p>
                </div>
                <div className="mt-6 text-xs font-bold text-[#00658F] group-hover:text-[#073B82] inline-flex items-center gap-1 transition-colors">
                  <span>{prog.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </ScrollReveal>
      </section>

      {/* 5. "The Spirit Behind Our Guidance" — Dark Navy #071629 Trust, Verified Stats & Testimonials */}
      <section className="relative overflow-hidden mfd-band-navy py-16 md:py-24 text-white">
        <NetworkBackdrop density="low" interactive={false} className="z-0 opacity-60" />
        <ScrollReveal className="relative z-10 max-w-[1280px] mx-auto px-4 md:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
              The spirit behind our guidance
            </h2>
            <p className="mt-3 text-sm md:text-base text-slate-300 leading-relaxed">
              Trail-only mutual fund distribution with zero separate advisory fees, anchored by AMFI transparency standards.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center tabular-nums">
            {trustStats.map((s) => (
              <div key={s.label} className="px-3">
                <div className="text-3xl md:text-5xl font-bold tracking-tight text-[#7DDDF4] font-mono">
                  {s.value}
                </div>
                <div className="mt-2 text-xs md:text-sm text-slate-200">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="mt-12 pt-10 border-t border-white/15 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-3">
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#4AD2F0] shrink-0 mt-0.5" strokeWidth={1.9} />
                <div>
                  <div className="font-semibold text-white text-sm md:text-base">
                    {BRAND.status}
                  </div>
                  <div className="text-[#7DDDF4] text-xs mt-1 font-mono leading-relaxed">
                    {BRAND.arn} · MF: {BRAND.mfValidity} · SIF: {BRAND.sifValidity}
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed pl-8">
                Execution infrastructure: {BRAND.platforms.join(', ')}. Operating strictly as an AMFI-registered distributor providing incidental guidance — never charging separate RIA advisory fees.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {VERIFIED_TESTIMONIALS.map((t) => (
                <blockquote
                  key={t.name}
                  className="p-6 rounded-2xl bg-white border border-white/80 shadow-[0_16px_34px_-14px_rgba(0,12,36,0.58)] flex flex-col justify-between"
                >
                  <p className="text-sm text-[#092D55] font-medium leading-relaxed">
                    “{t.quote}”
                  </p>
                  <footer className="mt-5 pt-4 border-t border-[#DCEBF0]">
                    <div className="text-sm font-bold text-[#092D55]">{t.name}</div>
                    <div className="text-xs text-[#536579] mt-0.5">{t.relationship}</div>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 6. Market Overview — Honest Live Benchmark Strip */}
      <section className="bg-[#E4F3F8] border-b border-[#DCEBF0]">
        <ScrollReveal className="max-w-[1280px] mx-auto px-4 md:px-6 py-14 md:py-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#092D55]">
                Market Overview
              </h2>
              <p className="text-sm text-[#536579] mt-1">
                Transparent benchmark references for Nifty 50, Sensex, and Gold.
              </p>
            </div>
            {market && (
              <div className="text-xs font-medium text-[#536579] tabular-nums">
                Status:{' '}
                {market.status === 'live_delayed'
                  ? market.provider === 'truedata'
                    ? 'TrueData authorised feed active'
                    : 'Alpha Vantage feed active (delayed)'
                  : market.status === 'partial'
                  ? market.provider === 'truedata'
                    ? 'TrueData partial feed'
                    : 'Alpha Vantage partial feed'
                  : market.status === 'rate_limited'
                  ? 'Feed rate-limited'
                  : market.feedConfigured
                  ? 'Feed awaiting response'
                  : 'Authorised live feed not connected'}{' '}
                · Checked{' '}
                {new Date(market.asOf).toLocaleTimeString('en-IN', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </div>
            )}
          </div>

          <div className="mfd-surface-3d rounded-2xl overflow-hidden">
            <div
              className="h-1 w-full bg-gradient-to-r from-[#092D55] via-[#08B4D2] to-[#00658F]"
              aria-hidden="true"
            />
            <div className="p-6">
              {marketLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[1, 2, 3].map((k) => (
                    <div key={k} className="h-24 rounded-lg bg-[#E4F3F8] animate-pulse" />
                  ))}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#DCEBF0]">
                    {(market?.references ?? []).map((ref, idx) => {
                      const hasQuote = Boolean(ref.displayValue);
                      const isUp = typeof ref.change === 'number' && ref.change >= 0;
                      const isDown = typeof ref.change === 'number' && ref.change < 0;
                      const spacing =
                        idx === 0
                          ? 'pb-6 md:pb-0 md:pr-6'
                          : idx === 1
                          ? 'py-6 md:py-0 md:px-6'
                          : 'pt-6 md:pt-0 md:pl-6';
                      return (
                        <div key={ref.name} className={`flex flex-col justify-between ${spacing}`}>
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-semibold text-[#092D55]">
                                {ref.name}
                              </span>
                              <span className="text-xs text-[#536579] whitespace-nowrap">
                                {ref.exchange}
                              </span>
                            </div>
                            {hasQuote ? (
                              <div className="mt-3">
                                <div className="flex items-baseline gap-2.5 flex-wrap tabular-nums">
                                  <span className="text-2xl font-bold font-mono text-[#092D55]">
                                    {ref.displayValue}
                                  </span>
                                  {(ref.change !== undefined || ref.changePercent) && (
                                    <span
                                      className={`text-xs font-semibold font-mono ${
                                        isDown
                                          ? 'text-red-700'
                                          : isUp
                                          ? 'text-emerald-700'
                                          : 'text-[#536579]'
                                      }`}
                                    >
                                      {ref.changeDisplay
                                        ? ref.changeDisplay
                                        : ref.change !== undefined
                                        ? `${ref.change >= 0 ? '+' : ''}${ref.change.toFixed(2)}`
                                        : ''}
                                      {ref.changePercent ? ` (${ref.changePercent})` : ''}
                                    </span>
                                  )}
                                </div>
                                {ref.sourceLabel && (
                                  <div className="mt-1 text-[11px] font-medium text-[#0077A3]">
                                    {ref.sourceLabel}
                                    {ref.asOfDate ? (
                                      <>
                                        {' '}· <span className="whitespace-nowrap">{ref.asOfDate}</span>
                                      </>
                                    ) : null}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <div className="mt-3 text-lg font-semibold font-mono tabular-nums text-[#536579]">
                                {market?.status === 'rate_limited'
                                  ? 'Rate limit reached'
                                  : market?.feedConfigured
                                  ? 'Quote unavailable'
                                  : 'Feed awaiting API key'}
                              </div>
                            )}
                            <p className="mt-1.5 text-xs text-[#536579] leading-relaxed">
                              {ref.note}
                            </p>
                          </div>
                          <a
                            href={ref.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#00658F] hover:underline self-start"
                          >
                            <span>View official portal</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      );
                    })}
                  </div>
                  <p className="mt-6 pt-4 border-t border-[#DCEBF0] text-xs text-[#536579]">
                    {market?.message ||
                      'Authorised market index feed is currently unavailable. We never show simulated or fabricated Sensex, Nifty 50, or Gold prices.'}
                  </p>
                </>
              )}
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 7. Latest Financial Insights */}
      <section className="max-w-[1280px] mx-auto px-4 md:px-6 py-16 md:py-20">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#092D55]">
                Latest Financial Insights
              </h2>
              <p className="text-sm text-[#536579] mt-1">
                Clear, jargon-free guides for building lasting investing literacy.
              </p>
            </div>
            <Link
              to="/blog"
              className="text-sm font-semibold text-[#00658F] hover:text-[#092D55] inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>Browse all articles</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {BLOG_ARTICLES.slice(0, 3).map((post) => (
              <Link
                key={post.slug}
                to={`/blog/${post.slug}`}
                className="group bg-white border border-[#DCEBF0] mfd-card-lift rounded-2xl overflow-hidden hover:border-[#08B4D2] shadow-[0_10px_24px_-16px_rgba(9,45,85,0.16)] flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#E4F3F8] border-b border-[#DCEBF0]">
                  <SafeImage
                    src={post.image}
                    alt={post.title}
                    fallbackTitle={post.category}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-xs font-semibold text-[#00658F] mb-2">
                      {post.category} <span aria-hidden="true" className="text-[#95ABC5]">·</span>{' '}
                      <span className="text-[#536579] font-medium">{post.readTime}</span>
                    </div>
                    <h3 className="text-base font-bold text-[#092D55] leading-snug group-hover:text-[#00658F] transition-colors">
                      {post.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#536579] leading-relaxed">{post.excerpt}</p>
                  </div>
                  <div className="mt-4 text-xs font-medium text-[#536579]">{post.publishedDate}</div>
                </div>
              </Link>
            ))}
          </div>
        </ScrollReveal>
      </section>

      {/* 8. Direct WhatsApp Chat Section */}
      <ScrollReveal>
        <WhatsAppSection />
      </ScrollReveal>
    </div>
  );
}
