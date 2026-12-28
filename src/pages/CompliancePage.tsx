import { Link, useParams } from 'react-router-dom';
import { BRAND, COMPLIANCE_DOCS } from '../data/siteData';
import { usePageMeta } from '../hooks/usePageMeta';

export function CompliancePage() {
  const { docSlug } = useParams<{ docSlug?: string }>();
  const activeDoc =
    COMPLIANCE_DOCS.find((d) => d.slug === docSlug) ?? COMPLIANCE_DOCS[0];

  usePageMeta(activeDoc.title, activeDoc.summary);

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-10 md:py-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-3 bg-white border border-[#DCEBF0] rounded-2xl p-3 space-y-1">
          <div className="px-3 py-2 text-xs font-semibold text-[#536579]">
            Policies &amp; Disclosures
          </div>
          {COMPLIANCE_DOCS.map((doc) => {
            const active = doc.slug === activeDoc.slug;
            return (
              <Link
                key={doc.slug}
                to={`/compliance/${doc.slug}`}
                className={`block px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  active
                    ? 'bg-[#073B82] text-white font-semibold'
                    : 'text-[#092D55] hover:bg-[#E4F3F8]'
                }`}
              >
                {doc.title}
              </Link>
            );
          })}
        </aside>

        <article className="lg:col-span-9 bg-white border border-[#DCEBF0] rounded-2xl p-6 md:p-10 space-y-8">
          <div className="border-b border-[#DCEBF0] pb-6">
            <div className="text-xs text-[#536579] mb-2">
              {BRAND.entity} · {BRAND.arn}
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#092D55]">
              {activeDoc.title}
            </h1>
            <p className="mt-2 text-sm md:text-base text-[#536579]">{activeDoc.summary}</p>
          </div>

          {activeDoc.sections.map((sec) => (
            <section key={sec.heading} className="space-y-2">
              <h2 className="text-lg font-semibold text-[#092D55]">{sec.heading}</h2>
              <p className="text-sm md:text-base text-[#536579] leading-relaxed">{sec.body}</p>
            </section>
          ))}

          <div className="pt-6 border-t border-[#DCEBF0] text-xs text-[#536579] space-y-1">
            <div>Entity: {BRAND.entity} · {BRAND.status}</div>
            <div>MF ARN Validity: {BRAND.mfValidity} · SIF ARN Validity: {BRAND.sifValidity}</div>
            <div>Grievance Desk: {BRAND.email} · {BRAND.phone}</div>
          </div>
        </article>
      </div>
    </div>
  );
}
