import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Calculator,
  Compass,
  ExternalLink,
  LineChart,
  ShieldCheck,
  Target,
  TrendingUp,
} from 'lucide-react';
import {
  BRAND,
  IMAGES,
  SERVICES,
  RESEARCH_FEATURES,
  BLOG_ARTICLES,
  VERIFIED_TESTIMONIALS,
} from '../data/siteData';
import { SafeImage } from '../components/SafeImage';
import { TiltCard } from '../components/TiltCard';
import { HeroScene3D } from '../components/HeroScene3D';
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

  const goalsPreview = [
    {
      title: 'Plan Retirement',
      desc: 'Calculate inflation-adjusted pension corpora and SWP cash-flow sustainability.',
      to: '/goal-planner?preset=retirement',
    },
    {
      title: 'Buy Your Dream Home',
      desc: 'Map down-payment savings against rising real-estate timelines and existing investments.',
      to: '/goal-planner?preset=home',
    },
    {
      title: "Children's Education",
      desc: 'Model higher-education cost escalation with targeted monthly SIP discipline.',
      to: '/goal-planner?preset=education',
    },
    {
      title: 'Build Long-Term Wealth',
      desc: 'Combine Top-up SIP increments and compounding toward multi-crore milestones.',
      to: '/goal-planner?preset=wealth',
    },
  ];

  return (
    <div>
      {/* 1. Hero Section — Dark futuristic #071629 band with network nodes, 3D grid & parallax */}
      <HeroScene3D>
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-12 md:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <div className="text-xs md:text-sm font-semibold text-[#7DDDF4] mb-4">
                {BRAND.entity} <span aria-hidden="true" className="text-white/35">·</span>{' '}
                <span className="text-slate-200">{BRAND.status}</span>{' '}
                <span aria-hidden="true" className="text-white/35">·</span>{' '}
                <span className="font-mono text-white">{BRAND.arn}</span>
              </div>
              <h1 className="text-[clamp(2.25rem,3.8vw,3.4rem)] font-bold tracking-tight leading-[1.12] text-white">
                Make Smarter Financial Decisions. Build a Better Tomorrow.
              </h1>
              <p className="mt-5 text-base md:text-lg text-slate-300 leading-relaxed max-w-xl">
                Research mutual funds, plan your financial goals, calculate investment returns and make informed financial decisions with Mutual Funds Dekho.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/mf-research"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-white text-sm font-semibold mfd-btn-3d whitespace-nowrap"
                >
                  <span>Explore Mutual Funds</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/goal-planner"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold mfd-btn-ghost-dark whitespace-nowrap"
                >
                  <span>Plan Your Goals</span>
                </Link>
              </div>
              <p className="mt-6 text-xs text-slate-300/85 leading-relaxed max-w-lg">
                Serving Indian families since {BRAND.activeSince}. Mutual Fund &amp; SIF investments are subject to market risks. Read all scheme related documents carefully.
              </p>
            </div>

            <div className="lg:col-span-6">
              <TiltCard
                maxTilt={4}
                className="rounded-2xl overflow-hidden border border-[#08B4D2]/35 min-h-[300px] lg:min-h-[440px] h-full shadow-[0_28px_60px_-20px_rgba(0,8,22,0.78),0_0_0_1px_rgba(8,180,210,0.18)]"
              >
                <SafeImage
                  src={IMAGES.hero}
                  alt="Mutual Funds Dekho wealth advisory studio"
                  fallbackTitle="Mutual Funds Dekho"
                  className="w-full h-full object-cover lg:h-full"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#092D55]/72 via-[#092D55]/12 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 mfd-glass-strip rounded-xl px-4 py-3.5 flex flex-col sm:flex-row sm:items-end justify-between gap-3 text-white z-20">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-[#7DDDF4] font-medium">
                      Core Philosophy
                    </div>
                    <div className="text-base md:text-lg font-semibold tracking-tight leading-snug">
                      {BRAND.tagline}
                    </div>
                  </div>
                  <div className="flex items-center gap-4 md:gap-5 text-[11px] text-slate-200 tabular-nums shrink-0">
                    <div>
                      <div className="text-white font-semibold text-sm">13 Tools</div>
                      <div>Calculators</div>
                    </div>
                    <div>
                      <div className="text-white font-semibold text-sm">6 Modules</div>
                      <div>MF Research</div>
                    </div>
                    <div>
                      <div className="text-white font-semibold text-sm">11 Services</div>
                      <div>Wealth Desk</div>
                    </div>
                  </div>
                </div>
              </TiltCard>
            </div>
          </div>

          {/* Quick Action Panel — full-width 4-card row below hero split */}
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                title: 'Explore Mutual Funds',
                desc: 'Screen AMFI schemes, risk ratios, and trailing histories.',
                to: '/mf-research',
                Icon: LineChart,
              },
              {
                title: 'Calculate SIP',
                desc: 'Project SIP, Top-up SIP, Target, SWP & STP outcomes.',
                to: '/calculators/sip-return-calculator',
                Icon: Calculator,
              },
              {
                title: 'Plan Financial Goals',
                desc: 'Adjust targets for inflation and map monthly savings.',
                to: '/goal-planner',
                Icon: Target,
              },
              {
                title: 'Get Financial Guidance',
                desc: 'Book a session with our Jaipur wealth distribution desk.',
                to: '/contact-us',
                Icon: Compass,
              },
            ].map(({ title, desc, to, Icon }) => (
              <TiltCard key={title} maxTilt={5} className="rounded-xl h-full">
                <Link
                  to={to}
                  className="group p-5 rounded-xl mfd-glass-dark flex flex-col justify-between h-full"
                >
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-[#08B4D2]/15 border border-[#08B4D2]/40 inline-flex items-center justify-center mb-3.5 shadow-[inset_0_1px_0_rgba(125,221,244,0.3)]">
                      <Icon className="w-5 h-5 text-[#7DDDF4]" strokeWidth={1.9} />
                    </div>
                    <h2 className="text-base font-bold text-white flex items-center justify-between gap-2">
                      <span>{title}</span>
                      <ArrowUpRight className="w-4 h-4 text-[#7DDDF4] group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-300 leading-relaxed">{desc}</p>
                  </div>
                </Link>
              </TiltCard>
            ))}
          </div>
        </div>
      </HeroScene3D>

      {/* 2. Market Overview — Clean light soft cyan (#E4F3F8) band */}
      <section className="bg-[#E4F3F8] border-b border-[#DCEBF0]">
        <ScrollReveal className="max-w-[1280px] mx-auto px-4 md:px-6 py-16 md:py-20">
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
              {new Date(market.asOf).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
            </div>
          )}
        </div>

        <div className="mfd-surface-3d rounded-2xl overflow-hidden">
          <div className="h-1.5 w-full bg-gradient-to-r from-[#092D55] via-[#08B4D2] to-[#00658F]" aria-hidden="true" />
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
                          <span className="text-sm font-semibold text-[#092D55]">{ref.name}</span>
                          <span className="text-xs text-[#536579] whitespace-nowrap">{ref.exchange}</span>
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
                        <p className="mt-1.5 text-xs text-[#536579] leading-relaxed">{ref.note}</p>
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

      {/* 3. Explore Investment Categories — Full-bleed dark futuristic #071629 band */}
      <section className="relative overflow-hidden mfd-band-navy py-16 md:py-24">
        <NetworkBackdrop density="low" interactive={false} className="z-0 opacity-65" />
        <ScrollReveal className="relative z-10 max-w-[1280px] mx-auto px-4 md:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
                Explore Investment Categories
              </h2>
              <p className="text-sm md:text-base text-slate-200 mt-1.5 max-w-2xl">
                Every core mutual fund avenue, retirement product, protection solution, and liquidity facility under one transparent roof.
              </p>
            </div>
            <Link
              to="/services"
              className="text-sm font-semibold text-[#4AD2F0] hover:text-white inline-flex items-center gap-1 whitespace-nowrap transition-colors"
            >
              <span>View all 11 services</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {SERVICES.map((svc, idx) =>
              idx === 0 ? (
                <div key={svc.id} className="lg:col-span-2">
                  <TiltCard maxTilt={2.5} className="rounded-xl h-full">
                    <Link
                      to={`/services#${svc.slug}`}
                      className="group p-6 md:p-7 rounded-xl mfd-surface-cyan-3d mfd-card-lift text-white h-full flex flex-col justify-between"
                    >
                      <div>
                        <div className="text-xs font-mono mb-3 text-[#B5EEFB]">
                          {svc.number}. {svc.category}
                        </div>
                        <h3 className="font-bold text-white text-xl md:text-2xl">
                          {svc.title}
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-slate-100 max-w-xl">
                          {svc.description}
                        </p>
                      </div>
                      <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#7DDDF4] group-hover:text-white transition-colors">
                        <span>Explore details</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </Link>
                  </TiltCard>
                </div>
              ) : (
                <Link
                  key={svc.id}
                  to={`/services#${svc.slug}`}
                  className="group p-6 rounded-xl bg-white border border-white/80 shadow-[0_14px_30px_-14px_rgba(0,12,36,0.55)] hover:border-[#08B4D2] mfd-card-lift flex flex-col justify-between"
                >
                  <div>
                    <div className="text-xs font-mono font-medium mb-3 text-[#00658F]">
                      {svc.number}. {svc.category}
                    </div>
                    <h3 className="text-lg font-bold text-[#092D55]">{svc.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#536579]">{svc.shortDesc}</p>
                  </div>
                  <div className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-[#092D55] group-hover:text-[#00658F]">
                    <span>Explore details</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </Link>
              )
            )}
          </div>
        </ScrollReveal>
      </section>

      {/* 4. Featured Research — Clean light soft cyan (#E4F3F8) band */}
      <section className="bg-[#E4F3F8] border-b border-[#DCEBF0] py-16 md:py-24">
        <ScrollReveal className="max-w-[1280px] mx-auto px-4 md:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#092D55]">
                Featured Mutual Fund Research
              </h2>
              <p className="text-sm md:text-base text-[#536579] mt-1.5 max-w-2xl">
                Objective screening powered by historical AMFI NAV data — focused on rolling consistency, risk-adjusted returns, and real cash-flow simulations.
              </p>
            </div>
            <Link
              to="/mf-research"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-white text-sm font-semibold mfd-btn-cyan-3d whitespace-nowrap"
            >
              <span>Open Research Terminal</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {RESEARCH_FEATURES.map((feat, i) => (
              <Link
                key={feat.id}
                to={`/mf-research/${feat.slug}`}
                className="group p-6 rounded-xl bg-white border border-[#DCEBF0] shadow-[inset_0_1px_0_rgba(255,255,255,1),0_8px_18px_-12px_rgba(1,41,105,0.16)] hover:border-[#092D55] mfd-card-lift flex flex-col justify-between"
              >
                <div>
                  <div className="text-xs font-mono font-semibold text-[#00658F] mb-2">
                    0{i + 1} · Research Module
                  </div>
                  <h3 className="text-base font-bold text-[#092D55] group-hover:text-[#00658F] transition-colors leading-snug">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#536579] leading-relaxed">
                    {feat.description}
                  </p>
                </div>
                <div className="mt-5 text-xs font-bold text-[#092D55] inline-flex items-center gap-1 group-hover:text-[#00658F]">
                  <span>Launch tool</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </ScrollReveal>
      </section>

      {/* 5. Financial Planning & Goal Planner — Clean light Ice Blue (#EFF9FC) band */}
      <section className="bg-[#EFF9FC]">
        <ScrollReveal className="max-w-[1280px] mx-auto px-4 md:px-6 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-5">
            <TiltCard
              maxTilt={3.5}
              className="rounded-2xl overflow-hidden border border-[#DCEBF0] min-h-[280px] h-full shadow-[0_24px_48px_-18px_rgba(1,41,105,0.36),0_8px_18px_-8px_rgba(1,41,105,0.16)]"
            >
              <SafeImage
                src={IMAGES.planning}
                alt="Indian family planning financial milestones"
                fallbackTitle="Goal Planning"
                className="w-full h-full object-cover lg:h-full"
              />
            </TiltCard>
          </div>
          <div className="lg:col-span-7 flex flex-col justify-center">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#092D55]">
              Plan Life Milestones Before Picking Products
            </h2>
            <p className="mt-3 text-sm md:text-base text-[#536579] leading-relaxed max-w-xl">
              Use the interactive Goal Planner to enter your target cost, existing corpus, timeline, and inflation rate — instantly discovering the monthly SIP needed.
            </p>
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {goalsPreview.map((g) => (
                <Link
                  key={g.title}
                  to={g.to}
                  className="p-5 rounded-xl mfd-surface-3d mfd-card-lift hover:border-[#092D55]"
                >
                  <div className="w-9 h-9 rounded-lg mfd-icon-navy-3d inline-flex items-center justify-center mb-3">
                    <TrendingUp className="w-4 h-4 text-[#4AD2F0]" strokeWidth={2} />
                  </div>
                  <h3 className="text-base font-bold text-[#092D55]">{g.title}</h3>
                  <p className="mt-1.5 text-sm text-[#536579] leading-relaxed">{g.desc}</p>
                </Link>
              ))}
            </div>
            <div className="mt-6">
              <Link
                to="/goal-planner"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-white text-sm font-semibold mfd-btn-3d"
              >
                <span>Open Goal Planner</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
        </ScrollReveal>
      </section>

      {/* 6. Why Mutual Funds Dekho? — Dark futuristic #071629 trust band */}
      <section className="relative overflow-hidden mfd-band-navy py-16 md:py-24">
        <NetworkBackdrop density="low" interactive={false} className="z-0 opacity-60" />
        <ScrollReveal className="relative z-10 max-w-[1280px] mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5 text-white">
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
                Why Mutual Funds Dekho?
              </h2>
              <p className="mt-3 text-sm md:text-base text-slate-200 leading-relaxed">
                Founded under {BRAND.entity} (active since {BRAND.activeSince}), our practice focuses on transparent, trail-only mutual fund distribution with calm behavioral guidance.
              </p>
              <div className="mt-6 space-y-4 border-t border-white/15 pt-6 text-sm">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#4AD2F0] shrink-0 mt-0.5" strokeWidth={1.9} />
                  <div>
                    <div className="font-semibold text-white">{BRAND.status}</div>
                    <div className="text-[#7DDDF4] text-xs mt-0.5 font-mono">
                      {BRAND.arn} · MF: {BRAND.mfValidity} · SIF: {BRAND.sifValidity}
                    </div>
                  </div>
                </div>
                <div className="text-xs text-slate-300 leading-relaxed">
                  Execution infrastructure: {BRAND.platforms.join(', ')}. Operating strictly as an AMFI-registered distributor providing incidental guidance — never charging separate RIA advisory fees.
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {VERIFIED_TESTIMONIALS.map((t) => (
                <blockquote
                  key={t.name}
                  className="p-6 rounded-xl bg-white border border-white/80 shadow-[0_16px_34px_-14px_rgba(0,12,36,0.58)] mfd-card-lift flex flex-col justify-between"
                >
                  <p className="text-sm md:text-base text-[#092D55] font-medium leading-relaxed">
                    “{t.quote}”
                  </p>
                  <footer className="mt-6 pt-4 border-t border-[#DCEBF0]">
                    <div className="text-sm font-bold text-[#092D55]">{t.name}</div>
                    <div className="text-xs text-[#536579] mt-0.5">{t.relationship}</div>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 7. Latest Financial Insights — Clean light soft cyan (#E4F3F8) band */}
      <section className="bg-[#E4F3F8] border-b border-[#DCEBF0] py-16 md:py-24">
        <ScrollReveal className="max-w-[1280px] mx-auto px-4 md:px-6">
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
                className="group mfd-surface-3d mfd-card-lift rounded-xl overflow-hidden hover:border-[#092D55] flex flex-col"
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

      {/* 9. Final Conversion Section — Dark futuristic #071629 promotional card */}
      <section className="max-w-[1280px] mx-auto px-4 md:px-6 pt-20">
        <ScrollReveal>
          <div className="relative rounded-2xl mfd-surface-navy-3d overflow-hidden text-white">
            <NetworkBackdrop density="low" interactive={false} className="z-0 opacity-65" />
            <div className="relative z-10 h-1.5 w-full bg-[#08B4D2]" aria-hidden="true" />
            <div className="relative z-10 p-8 md:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <h2 className="text-2xl md:text-4xl font-bold tracking-tight leading-tight text-white">
                Your Financial Journey Deserves the Right Guidance.
              </h2>
              <p className="mt-3 text-sm md:text-base text-slate-300 leading-relaxed">
                Schedule a conversation with {BRAND.entity} in Jaipur or online to align your SIPs, protection, and long-term milestones.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/contact-us?tab=appointment"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg text-white text-sm font-semibold mfd-btn-cyan-3d whitespace-nowrap"
              >
                <span>Book an Appointment</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/dekho-ai"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg mfd-btn-ghost-dark text-sm font-semibold whitespace-nowrap"
              >
                <span>Ask DEKHO AI</span>
              </Link>
            </div>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
