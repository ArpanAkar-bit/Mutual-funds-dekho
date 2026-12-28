import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { BRAND, SERVICES, ServiceItem } from '../data/siteData';
import { usePageMeta } from '../hooks/usePageMeta';

const CATEGORIES: Array<'All' | ServiceItem['category']> = [
  'All',
  'Core Mutual Funds',
  'Specialized & Alternative',
  'Protection & Retirement',
  'Liquidity & Planning',
];

export function ServicesPage() {
  usePageMeta(
    'Explore Investments & Services',
    'Mutual Funds, SIP, SWP, STP, Lump Sum Investments, PMS/AIF, Life & Health Insurance, NPS, Sovereign Gold Bonds, Loans Against Securities, and Financial Planning.'
  );

  const [filter, setFilter] = useState<'All' | ServiceItem['category']>('All');

  const items = filter === 'All' ? SERVICES : SERVICES.filter((s) => s.category === filter);

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-10 md:py-12">
      <div className="mb-8">
        <div className="text-xs text-[#536579] mb-2">
          Explore Investments · {BRAND.entity} ({BRAND.arn})
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[#092D55]">
          Comprehensive Investment &amp; Wealth Services
        </h1>
        <p className="mt-2 text-sm md:text-base text-[#536579] max-w-2xl leading-relaxed">
          Every existing service offered through Mutual Funds Dekho — structured clearly with suitability context and transparent distribution execution.
        </p>
      </div>

      <div className="flex overflow-x-auto mfd-scroll gap-1.5 p-1 bg-white border border-[#DCEBF0] rounded-xl mb-8 w-fit max-w-full">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setFilter(c)}
            className={`px-4 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
              filter === c ? 'bg-[#073B82] text-white' : 'text-[#536579] hover:text-[#092D55]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {items.map((svc) => (
          <section
            key={svc.id}
            id={svc.slug}
            className="bg-white border border-[#DCEBF0] rounded-2xl p-6 md:p-7 flex flex-col justify-between scroll-mt-24"
          >
            <div>
              <div className="text-xs font-mono text-[#536579] mb-2">
                {svc.number}. {svc.category}
              </div>
              <h2 className="text-xl font-bold text-[#092D55]">{svc.title}</h2>
              <p className="mt-2.5 text-sm text-[#536579] leading-relaxed">{svc.description}</p>
              <div className="mt-4 pt-4 border-t border-[#DCEBF0]">
                <div className="text-xs font-semibold text-[#092D55] mb-2">Key Highlights</div>
                <ul className="space-y-1.5 text-sm text-[#536579]">
                  {svc.keyHighlights.map((h) => (
                    <li key={h} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#0077A3] shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <p className="mt-4 text-xs text-[#536579]">
                <strong className="text-[#092D55]">Suitable for:</strong> {svc.whoItSuits}
              </p>
            </div>
            <div className="mt-6">
              <Link
                to={`/contact-us?tab=inquiry&service=${encodeURIComponent(svc.title)}`}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0077A3] hover:text-[#006086]"
              >
                <span>Inquire about {svc.title}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
