import { CONTENT, type Language } from '../data/translations';

interface ReviewsSectionProps {
  lang: Language;
}

export function ReviewsSection({ lang }: ReviewsSectionProps) {
  const t = CONTENT[lang].reviews;

  return (
    <section id="reviews" className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
      <div className="text-center max-w-3xl mx-auto mb-10">
        <p className="text-xs sm:text-sm font-bold tracking-wide text-[#b45309] mb-1.5">
          {t.kicker}
        </p>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0a192f] tracking-tight text-balance">
          {t.title}
        </h2>
        <p className="text-sm sm:text-base text-slate-600 mt-2">
          {t.subtitle}
        </p>
        <p className="text-xs font-semibold text-slate-500 mt-3 tabular-nums">
          {t.summaryMeta}
        </p>
      </div>

      {/* 5 Verified Karnataka Reviews in a balanced 6-column editorial grid (3 on row 1, 2 centered/spanned on row 2) */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
        {t.items.map((review, index) => {
          const colSpanClass = index < 3 ? 'md:col-span-2' : 'md:col-span-3';
          return (
            <article
              key={review.name}
              className={`${colSpanClass} bg-white border border-[#e6d5b8] rounded-2xl p-6 flex flex-col justify-between shadow-sm`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className="text-amber-500 tracking-wider text-base leading-none"
                    aria-label="5 out of 5 stars"
                  >
                    ★★★★★
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    {t.verifiedLabel}
                  </span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  “{review.quote}”
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100">
                <p className="text-sm font-extrabold text-[#0a192f]">
                  {review.name}{' '}
                  <span className="font-semibold text-[#0284c7]">({review.city})</span>
                </p>
                <p className="text-xs text-slate-500 mt-0.5">{review.pumpContext}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
