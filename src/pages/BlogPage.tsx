import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Search } from 'lucide-react';
import { BLOG_ARTICLES, BlogArticle } from '../data/siteData';
import { SafeImage } from '../components/SafeImage';
import { usePageMeta } from '../hooks/usePageMeta';

const CATEGORIES: Array<'All' | BlogArticle['category']> = [
  'All',
  'Beginner Guides',
  'Mutual Fund Education',
  'Investment Terminology',
  'Financial Planning',
  'Market Education',
];

export function BlogPage() {
  const { slug } = useParams<{ slug?: string }>();
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<'All' | BlogArticle['category']>('All');

  const article = slug ? BLOG_ARTICLES.find((a) => a.slug === slug) : undefined;

  usePageMeta(
    article ? article.title : 'Learn & Blog',
    article
      ? article.excerpt
      : 'Educational guides on SIP, SWP, STP, rolling returns, XIRR, inflation, and regulatory clarity for Indian mutual fund investors.'
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BLOG_ARTICLES.filter((a) => {
      if (cat !== 'All' && a.category !== cat) return false;
      if (q && !a.title.toLowerCase().includes(q) && !a.excerpt.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [query, cat]);

  if (article) {
    return (
      <article className="max-w-3xl mx-auto px-4 md:px-6 py-10 md:py-14">
        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#536579] hover:text-[#092D55] mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to all articles</span>
        </Link>

        <div className="text-xs text-[#536579] mb-3">
          {article.category} <span aria-hidden="true">·</span> {article.publishedDate}{' '}
          <span aria-hidden="true">·</span> {article.readTime}
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[#092D55] leading-tight">
          {article.title}
        </h1>
        <p className="mt-4 text-lg text-[#536579] leading-relaxed">{article.excerpt}</p>

        <div className="mt-8 aspect-[16/10] rounded-2xl overflow-hidden border border-[#DCEBF0]">
          <SafeImage
            src={article.image}
            alt={article.title}
            fallbackTitle={article.category}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="mt-10 space-y-6 text-base text-[#092D55] leading-[1.8]">
          {article.content.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>

        <div className="mt-12 pt-6 border-t border-[#DCEBF0] text-xs text-[#536579] leading-relaxed">
          Educational Disclaimer: Articles published on Mutual Funds Dekho are for general investor literacy only and do not constitute personalised investment advice. Mutual Fund investments are subject to market risks.
        </div>
      </article>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-10 md:py-12">
      <div className="mb-8">
        <div className="text-xs text-[#536579] mb-2">Learn / Blog · Investor Education</div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[#092D55]">
          Financial Insights &amp; Beginner Guides
        </h1>
        <p className="mt-2 text-sm md:text-base text-[#536579] max-w-2xl">
          Understand concepts clearly before investing. Browse articles across mutual fund fundamentals, terminology, and long-term planning.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center mb-8">
        <div className="flex overflow-x-auto mfd-scroll gap-1.5 p-1 bg-white border border-[#DCEBF0] rounded-xl">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                cat === c ? 'bg-[#073B82] text-white' : 'text-[#536579] hover:text-[#092D55]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="relative md:w-72">
          <Search className="w-4 h-4 text-[#536579] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles..."
            aria-label="Search blog articles"
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#DCEBF0] bg-white text-sm outline-none focus:border-[#092D55]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((post) => (
          <Link
            key={post.slug}
            to={`/blog/${post.slug}`}
            className="group bg-white rounded-xl border border-[#DCEBF0] overflow-hidden hover:border-[#092D55]/30 transition-colors flex flex-col"
          >
            <div className="aspect-[4/3] overflow-hidden bg-[#E8EEF4]">
              <SafeImage
                src={post.image}
                alt={post.title}
                fallbackTitle={post.category}
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
              />
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <div className="text-xs text-[#536579] mb-2">
                  {post.category} <span aria-hidden="true">·</span> {post.readTime}
                </div>
                <h2 className="text-base font-semibold text-[#092D55] leading-snug group-hover:text-[#0077A3] transition-colors">
                  {post.title}
                </h2>
                <p className="mt-2 text-sm text-[#536579] leading-relaxed">{post.excerpt}</p>
              </div>
              <div className="mt-4 text-xs text-[#536579]">{post.publishedDate}</div>
            </div>
          </Link>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="py-12 text-center text-sm text-[#536579]">
          No articles matched your search.
        </div>
      )}
    </div>
  );
}
