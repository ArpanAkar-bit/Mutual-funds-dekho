import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import { BLOG_ARTICLES, CALCULATORS, RESEARCH_FEATURES, SERVICES } from '../data/siteData';

interface SearchEntry {
  title: string;
  subtitle: string;
  category: string;
  to: string;
  keywords: string;
}

const PLACEHOLDER_TERMS = [
  'SIP Calculator',
  'Mutual Funds',
  'Retirement Goal',
  'Rolling Returns',
  'SWP Plans',
  'DEKHO AI',
];

const QUICK_DESTINATIONS: SearchEntry[] = [
  {
    title: 'MF Research Terminal',
    subtitle: 'Screen live AMFI NAV schemes, returns, and risk ratios',
    category: 'Research',
    to: '/mf-research',
    keywords: 'amfi nav research screen mutual funds flexi mid large small cap',
  },
  {
    title: 'Goal Planner',
    subtitle: 'Plan retirement, dream home, education, and wealth milestones',
    category: 'Planning',
    to: '/goal-planner',
    keywords: 'goal planner retirement home education wealth inflation',
  },
  {
    title: 'DEKHO AI Learning Companion',
    subtitle: 'Ask plain-English educational questions on investing concepts',
    category: 'Learning',
    to: '/dekho-ai',
    keywords: 'dekho ai assistant question sip xirr expense ratio learn',
  },
  {
    title: 'Personal Dashboard',
    subtitle: 'Track manual holdings, XIRR, goals, and watchlist locally',
    category: 'Account',
    to: '/dashboard',
    keywords: 'dashboard portfolio login watchlist holdings xirr',
  },
  {
    title: 'Book Guidance / Contact Desk',
    subtitle: 'Schedule a session with The Stotram Moneymart in Jaipur or online',
    category: 'Guidance',
    to: '/contact-us',
    keywords: 'contact guidance appointment callback jaipur whatsapp advisor',
  },
];

export function HeroSearchBar() {
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [termIdx, setTermIdx] = useState(0);

  useEffect(() => {
    const motionOk =
      typeof window === 'undefined' ||
      window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches;
    if (!motionOk) return;
    const id = window.setInterval(() => {
      setTermIdx((i) => (i + 1) % PLACEHOLDER_TERMS.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const allEntries = useMemo<SearchEntry[]>(() => {
    return [
      ...QUICK_DESTINATIONS,
      ...SERVICES.map((s) => ({
        title: s.title,
        subtitle: s.shortDesc,
        category: 'Service',
        to: `/services#${s.slug}`,
        keywords: `${s.title} ${s.category} ${s.shortDesc} ${s.slug}`.toLowerCase(),
      })),
      ...RESEARCH_FEATURES.map((f) => ({
        title: f.title,
        subtitle: f.description,
        category: 'MF Research',
        to: `/mf-research/${f.slug}`,
        keywords: `${f.title} ${f.description} research amfi`.toLowerCase(),
      })),
      ...CALCULATORS.map((c) => ({
        title: c.name,
        subtitle: c.summary,
        category: 'Calculator',
        to: `/calculators/${c.slug}`,
        keywords: `${c.name} ${c.group} ${c.summary} calculator`.toLowerCase(),
      })),
      ...BLOG_ARTICLES.map((b) => ({
        title: b.title,
        subtitle: b.excerpt,
        category: 'Article',
        to: `/blog/${b.slug}`,
        keywords: `${b.title} ${b.category} ${b.excerpt} blog guide`.toLowerCase(),
      })),
    ];
  }, []);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return QUICK_DESTINATIONS;
    return allEntries
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.keywords.includes(q)
      )
      .slice(0, 6);
  }, [query, allEntries]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (matches.length > 0) {
      setOpen(false);
      navigate(matches[0].to);
    } else if (query.trim().length > 0) {
      setOpen(false);
      navigate('/mf-research');
    }
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      <form
        onSubmit={handleSubmit}
        role="search"
        aria-label="Search tools, calculators, services, and research"
        className="flex items-center gap-2.5 h-12 px-4 rounded-full bg-white/95 backdrop-blur-md border border-white/80 shadow-[0_14px_34px_-12px_rgba(4,14,28,0.55)] focus-within:ring-2 focus-within:ring-[#08B4D2] transition-shadow"
      >
        <Search className="w-4 h-4 text-[#073B82] shrink-0" aria-hidden="true" />
        <input
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder={`Search for "${PLACEHOLDER_TERMS[termIdx]}"`}
          aria-label="Search calculators, mutual fund research, services, and guides"
          className="flex-1 bg-transparent text-sm text-[#092D55] placeholder:text-[#536579] outline-none min-w-0"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="text-[#536579] hover:text-[#092D55] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </form>

      {open && (
        <div
          role="listbox"
          aria-label="Search suggestions"
          className="absolute left-0 right-0 bottom-full mb-2 bg-white border border-[#DCEBF0] rounded-2xl shadow-[0_24px_48px_-16px_rgba(7,22,41,0.45)] overflow-hidden z-50 max-h-80 overflow-y-auto"
        >
          <div className="px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-[#536579] bg-[#E4F3F8]/70 border-b border-[#DCEBF0]">
            {query.trim() ? `Results (${matches.length})` : 'Popular Tools'}
          </div>
          {matches.length === 0 ? (
            <div className="px-4 py-4 text-sm text-[#536579]">
              No matches found. Press Enter to browse the MF Research Terminal.
            </div>
          ) : (
            <div className="divide-y divide-[#DCEBF0]">
              {matches.map((item) => (
                <button
                  key={`${item.category}-${item.to}`}
                  type="button"
                  role="option"
                  aria-selected={false}
                  onClick={() => {
                    setOpen(false);
                    setQuery('');
                    navigate(item.to);
                  }}
                  className="w-full text-left px-4 py-3 hover:bg-[#EFF9FC] flex items-center justify-between gap-3 transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#092D55] truncate">
                      {item.title}
                    </div>
                    <div className="text-xs text-[#536579] truncate mt-0.5">
                      {item.category} · {item.subtitle}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#00658F] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
