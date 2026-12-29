import { useState, useEffect, ReactNode, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  Menu,
  X,
  Home,
  LineChart,
  Calculator,
  Target,
  MessageSquareText,
  ArrowUp,
} from 'lucide-react';
import { BRAND, RESEARCH_FEATURES, CALCULATORS, COMPLIANCE_DOCS } from '../data/siteData';
import { FloatingWhatsApp } from './FloatingWhatsApp';

interface DropdownGroup {
  id: string;
  label: string;
  links: Array<{ to: string; label: string; desc?: string }>;
}

const DROPDOWN_GROUPS: DropdownGroup[] = [
  {
    id: 'explore',
    label: 'Explore',
    links: [
      { to: '/services', label: 'All Investment Services', desc: 'Mutual Funds, SIP, SWP, STP, PMS/AIF, NPS, SGB' },
      { to: '/goal-planner', label: 'Goal Planner', desc: 'Retirement, Dream Home, Education & Wealth' },
      { to: '/blog', label: 'Learn / Blog', desc: 'Investor education & market literacy guides' },
      { to: '/dekho-ai', label: 'DEKHO AI Companion', desc: 'Ask educational questions on investing' },
    ],
  },
  {
    id: 'research',
    label: 'MF Research',
    links: [
      { to: '/mf-research', label: 'Research Terminal', desc: 'Search & screen AMFI mutual funds' },
      ...RESEARCH_FEATURES.map((f) => ({
        to: `/mf-research/${f.slug}`,
        label: f.title,
      })),
    ],
  },
  {
    id: 'calculators',
    label: 'Calculators',
    links: [
      { to: '/calculators', label: 'All Calculators (13)', desc: 'SIP, Target, Lump Sum, Loan, Crorepati, SWP & STP' },
      ...CALCULATORS.slice(0, 6).map((c) => ({
        to: `/calculators/${c.slug}`,
        label: c.name,
      })),
      { to: '/calculators/swp-return-calculator', label: 'SWP Return Calculator' },
      { to: '/calculators/stp-return-calculator', label: 'STP Return Calculator' },
    ],
  },
];

export function Layout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <div className="min-h-screen flex flex-col bg-[#EFF9FC] text-[#092D55]">
      {/* Top Navigation Bar — strict 3-zone contract */}
      <header className="sticky top-0 z-40 h-14 md:h-16 bg-[#08B4D2] border-b border-[#092D55]/25 mfd-header-3d">
        <div
          ref={navRef}
          className="max-w-[1280px] mx-auto h-full px-4 md:px-6 flex items-center justify-between gap-6 md:gap-8"
        >
          {/* Zone 1: Brand Logo */}
          <Link
            to="/"
            aria-label={`${BRAND.name} home`}
            className="inline-flex items-center shrink-0 focus-visible:rounded-md"
          >
            <img
              src="/assets/aistudio/logo-header-cyan.png"
              alt="Mutual Funds Dekho"
              data-mfd-nav-logo="true"
              className="h-9 sm:h-10 md:h-11 w-auto object-contain"
            />
          </Link>

          {/* Zone 2: Concise single-line nav links (5 items) */}
          <nav
            className="hidden lg:flex items-center gap-2 text-sm font-semibold text-[#092D55]"
            aria-label="Primary navigation"
          >
            {DROPDOWN_GROUPS.map((group) => (
              <div key={group.id} className="relative">
                <button
                  type="button"
                  onClick={() => setOpenMenu((cur) => (cur === group.id ? null : group.id))}
                  aria-expanded={openMenu === group.id}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-[#092D55]/12 hover:text-[#051D3B] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    openMenu === group.id ? 'bg-[#092D55]/12 text-[#051D3B]' : ''
                  }`}
                >
                  <span>{group.label}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-150 ${
                      openMenu === group.id ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openMenu === group.id && (
                  <div className="absolute left-0 top-full mt-2 w-80 bg-white border border-[#DCEBF0] rounded-xl mfd-dropdown-3d p-2 z-50">
                    {group.links.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        className="block px-3 py-2.5 rounded-lg hover:bg-[#E4F3F8] transition-colors"
                      >
                        <div className="text-sm font-medium text-[#092D55] leading-snug">
                          {item.label}
                        </div>
                        {item.desc && (
                          <div className="text-xs text-[#536579] mt-0.5 leading-snug">
                            {item.desc}
                          </div>
                        )}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            <Link
              to="/about-us"
              className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0 hover:bg-[#092D55]/12 hover:text-[#051D3B] ${
                isActive('/about-us') ? 'bg-[#092D55]/14 text-[#051D3B]' : ''
              }`}
            >
              About Us
            </Link>

            <Link
              to="/dashboard"
              className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0 hover:bg-[#092D55]/12 hover:text-[#051D3B] ${
                isActive('/dashboard') ? 'bg-[#092D55]/14 text-[#051D3B]' : ''
              }`}
            >
              Dashboard
            </Link>
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Hamburger */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/contact-us"
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs md:text-sm font-semibold text-white rounded-lg mfd-btn-3d whitespace-nowrap shrink-0"
            >
              Get Guidance
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#092D55] hover:bg-[#092D55]/12 transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden bg-white border-b border-[#DCEBF0] shadow-lg max-h-[calc(100vh-56px)] overflow-y-auto px-4 py-5 space-y-5">
            <div className="grid grid-cols-2 gap-2">
              <Link to="/" className="px-3 py-2.5 rounded-lg bg-[#E4F3F8] text-sm font-medium text-[#092D55]">Home</Link>
              <Link to="/services" className="px-3 py-2.5 rounded-lg bg-[#E4F3F8] text-sm font-medium text-[#092D55]">Explore Investments</Link>
              <Link to="/mf-research" className="px-3 py-2.5 rounded-lg bg-[#E4F3F8] text-sm font-medium text-[#092D55]">MF Research</Link>
              <Link to="/calculators" className="px-3 py-2.5 rounded-lg bg-[#E4F3F8] text-sm font-medium text-[#092D55]">Calculators</Link>
              <Link to="/goal-planner" className="px-3 py-2.5 rounded-lg bg-[#E4F3F8] text-sm font-medium text-[#092D55]">Goal Planner</Link>
              <Link to="/dekho-ai" className="px-3 py-2.5 rounded-lg bg-[#E4F3F8] text-sm font-medium text-[#092D55]">DEKHO AI</Link>
              <Link to="/blog" className="px-3 py-2.5 rounded-lg bg-[#E4F3F8] text-sm font-medium text-[#092D55]">Learn / Blog</Link>
              <Link to="/about-us" className="px-3 py-2.5 rounded-lg bg-[#E4F3F8] text-sm font-medium text-[#092D55]">About Us</Link>
              <Link to="/contact-us" className="px-3 py-2.5 rounded-lg bg-[#E4F3F8] text-sm font-medium text-[#092D55]">Contact Us</Link>
              <Link to="/dashboard" className="px-3 py-2.5 rounded-lg bg-[#E4F3F8] text-sm font-medium text-[#092D55]">Login / Dashboard</Link>
            </div>
            <Link
              to="/contact-us"
              className="block w-full text-center px-4 py-3 text-sm font-semibold text-white rounded-lg mfd-btn-cyan-3d"
            >
              Get Financial Guidance
            </Link>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-16 lg:pb-0">{children}</main>

      {/* Footer — Quiet editorial institutional footer */}
      <footer className="bg-[#071629] text-slate-200 mt-16">
        <div className="h-1 w-full bg-[#08B4D2]" aria-hidden="true" />
        <div className="border-b border-white/10">
          <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-4 flex items-center justify-between gap-4">
            <span className="text-xs md:text-sm font-medium text-slate-300">
              {BRAND.name} · {BRAND.entity} ({BRAND.arn})
            </span>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-[#08B4D2]/25 border border-white/20 hover:border-[#08B4D2] text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Scroll to top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-3">
            <Link
              to="/"
              aria-label={`${BRAND.name} home`}
              className="inline-block bg-white rounded-xl px-3.5 py-2.5 mfd-logo-badge-3d"
            >
              <img
                src="/assets/aistudio/r4_312992692001683376_d990ce24.png"
                alt="Mutual Funds Dekho"
                className="h-9 w-auto object-contain"
              />
            </Link>
            <p className="text-sm text-slate-200 leading-relaxed">
              {BRAND.tagline} Operated by {BRAND.entity}, serving Indian investors since {BRAND.activeSince}.
            </p>
            <div className="pt-2 text-xs text-slate-300 space-y-1 leading-relaxed">
              <div>{BRAND.status}</div>
              <div className="font-mono text-[#7DDDF4]">{BRAND.arn}</div>
              <div>MF Validity: {BRAND.mfValidity}</div>
              <div>SIF Validity: {BRAND.sifValidity}</div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Platform</h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li><Link to="/services" className="hover:text-white transition-colors">Explore Investments</Link></li>
              <li><Link to="/mf-research" className="hover:text-white transition-colors">MF Research Terminal</Link></li>
              <li><Link to="/mf-research/comparison" className="hover:text-white transition-colors">Performance Comparison</Link></li>
              <li><Link to="/calculators" className="hover:text-white transition-colors">Calculator Centre</Link></li>
              <li><Link to="/goal-planner" className="hover:text-white transition-colors">Goal Planner</Link></li>
              <li><Link to="/dekho-ai" className="hover:text-white transition-colors">DEKHO AI Learning</Link></li>
              <li><Link to="/blog" className="hover:text-white transition-colors">Learn / Blog</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Compliance & Policies</h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              {COMPLIANCE_DOCS.map((doc) => (
                <li key={doc.slug}>
                  <Link
                    to={`/compliance/${doc.slug}`}
                    className="hover:text-white transition-colors"
                  >
                    {doc.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3 text-sm text-slate-300">
            <h3 className="text-sm font-semibold text-white mb-4">Contact</h3>
            <p className="leading-relaxed">{BRAND.address}</p>
            <p>
              <a href={BRAND.phoneHref} className="hover:text-white transition-colors font-mono tabular-nums">
                {BRAND.phone}
              </a>
            </p>
            <p>
              <a
                href={`https://wa.me/${BRAND.whatsappDigits}?text=${encodeURIComponent(
                  `Hello ${BRAND.whatsappName}, I would like to connect regarding Mutual Funds Dekho.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors text-[#7DDDF4]"
              >
                WhatsApp · {BRAND.whatsappName} ({BRAND.whatsappNumber})
              </a>
            </p>
            <p>
              <a href={BRAND.emailHref} className="hover:text-white transition-colors break-all">
                {BRAND.email}
              </a>
            </p>
            <div className="pt-2 text-xs text-slate-400">
              Execution channels: {BRAND.platforms.join(' · ')}
            </div>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-6 space-y-2 text-xs text-slate-300 leading-relaxed">
            <p>
              <strong>Regulatory Disclaimer:</strong> Mutual Fund and Specialized Investment Fund (SIF) investments are subject to market risks. Read all scheme related documents carefully. Past performance does not guarantee future returns. {BRAND.entity} ({BRAND.arn}) operates strictly as an AMFI-Registered Distributor, not a SEBI-Registered Investment Adviser (RIA).
            </p>
            <p className="text-slate-400">
              © {new Date().getFullYear()} {BRAND.name} · {BRAND.entity}. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      {/* Compact Mobile Bottom Navigation (56px — keeps total sticky height <= 15% of 844px) */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-[#E4F3F8]/98 backdrop-blur border-t border-[#DCEBF0] grid grid-cols-5 mfd-bottom-nav-3d"
        aria-label="Mobile navigation"
      >
        {[
          { to: '/', label: 'Home', Icon: Home },
          { to: '/mf-research', label: 'Research', Icon: LineChart },
          { to: '/calculators', label: 'Calc', Icon: Calculator },
          { to: '/goal-planner', label: 'Goals', Icon: Target },
          { to: '/dekho-ai', label: 'DEKHO AI', Icon: MessageSquareText },
        ].map(({ to, label, Icon }) => {
          const active = isActive(to);
          return (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                active ? 'text-[#0077A3]' : 'text-[#536579]'
              }`}
            >
              <Icon className="w-4 h-4" strokeWidth={active ? 2.25 : 1.75} />
              <span className="whitespace-nowrap">{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Persistent Floating WhatsApp Chat Button & Popup */}
      <FloatingWhatsApp />
    </div>
  );
}
