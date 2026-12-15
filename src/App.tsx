import { useEffect, useState, type MouseEvent } from 'react';
import {
  Check,
  Droplets,
  Factory,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  ToggleRight,
  Zap,
} from 'lucide-react';
import {
  ASSETS,
  BRANCHES,
  COMPANY_WA,
  CONTENT,
  SUPPORT_WA,
  UNIT_PRICE,
  type Language,
} from './data/translations';
import { ResilientImage } from './components/ResilientImage';
import { LedPanelSimulator } from './components/LedPanelSimulator';
import { ReviewsSection } from './components/ReviewsSection';
import { WiringAndFaqSection } from './components/WiringAndFaqSection';
import { ReferralSection } from './components/ReferralSection';
import { OrderAndWarrantySection } from './components/OrderAndWarrantySection';
import { StaffBillingPortal } from './components/StaffBillingPortal';

const FEATURE_ICONS = [Zap, Factory, ToggleRight, Droplets] as const;

function isBillPath(pathname: string): boolean {
  return /^\/bill\/?$/i.test(pathname);
}

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [prefilledRefCode, setPrefilledRefCode] = useState('');
  const [showBillingPortal, setShowBillingPortal] = useState<boolean>(() =>
    typeof window !== 'undefined' ? isBillPath(window.location.pathname) : false
  );

  useEffect(() => {
    function handlePopState() {
      setShowBillingPortal(isBillPath(window.location.pathname));
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  function handleOpenBilling(e: MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    if (typeof window !== 'undefined' && !isBillPath(window.location.pathname)) {
      window.history.pushState({}, '', '/bill');
    }
    setShowBillingPortal(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleExitBilling() {
    if (typeof window !== 'undefined' && isBillPath(window.location.pathname)) {
      window.history.pushState({}, '', '/');
    }
    setShowBillingPortal(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (showBillingPortal) {
    return <StaffBillingPortal onBackToSite={handleExitBilling} />;
  }

  const t = CONTENT[lang];

  function handleApplyReferral(code: string) {
    setPrefilledRefCode(code);
    const el = document.getElementById('order-section');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <div id="top" className="min-h-screen bg-[#fdfbf7] text-[#1e293b] flex flex-col">
      {/* Regional Contact & Language Strip (non-sticky to keep sticky header compact) */}
      <div className="bg-[#06101f] text-[#f3e5ab] border-b border-[#d4af37]/25">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 text-xs">
          <p className="font-medium text-[#f3e5ab]/90">{t.topOrigin}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {BRANCHES.map((branch) => (
              <a
                key={branch.phoneDisplay}
                href={branch.telHref}
                className="inline-flex items-center gap-1 text-white hover:text-[#d4af37] transition-colors font-semibold tabular-nums whitespace-nowrap"
              >
                <Phone className="w-3 h-3 text-[#d4af37]" />
                <span>
                  {lang === 'en' ? branch.cityEn : branch.cityKn}: {branch.phoneDisplay}
                </span>
              </a>
            ))}
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'en' ? 'kn' : 'en'))}
              className="inline-flex items-center gap-1.5 text-[#d4af37] hover:text-white font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{t.toggleLangLabel}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Top Bar Contract: Single-line Wordmark — 4 Nav Links — 1 Primary Action */}
      <header className="sticky top-0 z-50 bg-[#0a192f]/95 backdrop-blur-md border-b border-[#d4af37]/30 shadow-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            aria-label="RUVIX CONTROL SYSTEMS Home"
            className="inline-flex items-center bg-white rounded-full px-3.5 py-1.5 shadow-sm border border-[#d4af37]/60 shrink-0 transition-transform duration-150 hover:scale-[1.02]"
          >
            <span className="block overflow-hidden aspect-[3.25/1] h-8 sm:h-9">
              <img
                src={ASSETS.brandLogo}
                alt="RUVIX CONTROL SYSTEMS"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center scale-[1.24]"
              />
            </span>
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-200"
          >
            <a
              href="#kit-quality"
              className="hover:text-[#d4af37] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.box}
            </a>
            <a
              href="#demo"
              className="hover:text-[#d4af37] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.demo}
            </a>
            <a
              href="#reviews"
              className="hover:text-[#d4af37] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.reviews}
            </a>
            <a
              href="#wiring-faq"
              className="hover:text-[#d4af37] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.wiringFaq}
            </a>
            <a
              href="#warranty"
              className="hover:text-[#d4af37] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.warranty}
            </a>
          </nav>

          <a
            href="#order-section"
            className="px-4 py-2 rounded-lg bg-[#059669] hover:bg-[#047857] text-white text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0"
          >
            {t.nav.orderCta}
          </a>
        </div>
      </header>

      <main className="flex-1">
        {/* Mysuru Palace Royal Arch Hero Section */}
        <section className="bg-[radial-gradient(ellipse_at_top,_#17325c_0%,_#0a192f_72%)] text-white px-4 sm:px-6 pt-8 pb-12 sm:pt-12 sm:pb-16">
          <div className="max-w-6xl mx-auto border-2 border-[#d4af37] rounded-t-[64px] sm:rounded-t-[110px] rounded-b-3xl bg-[#112240]/80 shadow-[0_0_0_6px_rgba(212,175,55,0.14),0_24px_60px_rgba(0,0,0,0.45)] px-5 sm:px-10 pt-8 sm:pt-12 pb-8 sm:pb-10">
            {/* Heritage Kicker + Segmented Language Toggle */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-6 mb-8 border-b border-[#d4af37]/25">
              <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#f3e5ab] text-center sm:text-left">
                {t.hero.heritage}
              </p>

              <div
                className="inline-flex items-center p-1 rounded-lg bg-[#0a192f] border border-[#d4af37]/40 shrink-0"
                role="group"
                aria-label="Language selector"
              >
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`px-3 py-1 rounded-md text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    lang === 'en'
                      ? 'bg-[#d4af37] text-[#0a192f]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setLang('kn')}
                  className={`px-3 py-1 rounded-md text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    lang === 'kn'
                      ? 'bg-[#d4af37] text-[#0a192f]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  ಕನ್ನಡ
                </button>
              </div>
            </div>

            {/* Balanced 2-Column Hero Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
              <div className="lg:col-span-7 flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center bg-white rounded-2xl px-4 sm:px-5 py-2.5 shadow-md border border-[#d4af37]/60 mb-5">
                    <span className="block overflow-hidden aspect-[3.25/1] h-11 sm:h-14">
                      <img
                        src={ASSETS.brandLogo}
                        alt="RUVIX CONTROL SYSTEMS"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-center scale-[1.24]"
                      />
                    </span>
                  </div>
                  <h1 className="text-[clamp(1.85rem,3.6vw,3.15rem)] font-extrabold leading-[1.16] tracking-tight text-white text-balance">
                    {t.hero.title}
                  </h1>
                  <p className="text-base sm:text-lg font-bold text-[#d4af37] mt-3">
                    {t.hero.tagline}
                  </p>
                  <p className="text-slate-200 text-sm sm:text-base leading-relaxed mt-4 max-w-2xl">
                    {t.hero.desc}
                  </p>
                </div>

                {/* Single Clear Price Spotlight */}
                <div className="mt-7 bg-white text-[#1e293b] rounded-2xl border-2 border-[#d4af37] p-5 sm:p-6 shadow-lg">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                    <span className="text-xs font-extrabold tracking-wide text-red-700">
                      {t.hero.discountLabel}
                    </span>
                    <span className="text-xs font-semibold text-[#059669]">
                      {t.hero.allInclusive}
                    </span>
                  </div>

                  <div className="flex items-baseline gap-3 my-2">
                    <span className="text-4xl sm:text-5xl font-extrabold text-[#0a192f] tabular-nums tracking-tight">
                      ₹{UNIT_PRICE.toLocaleString('en-IN')}
                    </span>
                    <span className="text-lg font-semibold text-slate-400 line-through tabular-nums">
                      {t.hero.mrpLabel}
                    </span>
                  </div>

                  <a
                    href="#order-section"
                    className="mt-4 block w-full text-center py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#059669] to-[#047857] hover:from-[#047857] hover:to-[#065f46] text-white font-extrabold text-sm sm:text-base shadow-md transition-transform duration-150 hover:-translate-y-0.5"
                  >
                    {t.hero.cta}
                  </a>
                </div>
              </div>

              {/* Real RUVIX Controller Product Visual */}
              <div className="lg:col-span-5 flex flex-col justify-center">
                <div className="rounded-2xl overflow-hidden border border-[#d4af37]/60 bg-[#06101f] p-3 sm:p-4 shadow-xl flex flex-col justify-between">
                  <div className="w-full aspect-[3/2] rounded-xl overflow-hidden bg-[#f1f2f4] flex items-center justify-center">
                    <ResilientImage
                      src={ASSETS.controllerHero}
                      alt="Real studio photograph of RUVIX Control Systems Smart Automatic Water Level Controller showing Main Power switch, Auto/Manual Bypass switch, Tank Water OK and Sump Water OK blue LEDs, Pump Motor ON green LED, and fuse"
                      fallbackTitle="RUVIX Smart Water Level Controller (IP65)"
                      className="w-full h-full object-contain object-center"
                    />
                  </div>
                  <div className="pt-3 px-1 text-center">
                    <p className="text-xs font-semibold text-[#f3e5ab] leading-relaxed">
                      {t.hero.photoCaption}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Full-Width Specification Strip below Hero Split */}
            <div className="mt-8 pt-6 border-t border-[#d4af37]/25 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {t.specs.map((spec) => (
                <div key={spec.label} className="text-left">
                  <p className="text-xs text-slate-400 font-medium">{spec.label}</p>
                  <p className="text-xs sm:text-sm font-bold text-white mt-0.5 tabular-nums">
                    {spec.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="hoysala-divider" aria-hidden="true" />

        {/* What You Get in the Box + Industrial Quality Guarantee */}
        <section id="kit-quality" className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs sm:text-sm font-bold tracking-wide text-[#0284c7] mb-1.5">
              {t.boxSection.kicker}
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0a192f] tracking-tight text-balance">
              {t.boxSection.title}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left: Box Contents + Real RUVIX Product Photography */}
            <div className="lg:col-span-7 bg-white border border-[#e6d5b8] rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between">
              <div className="w-full border-b border-[#e6d5b8] bg-[#f1f2f4] p-3 sm:p-4">
                <div className="aspect-[3/2] w-full rounded-xl overflow-hidden bg-[#f1f2f4] flex items-center justify-center">
                  <ResilientImage
                    src={ASSETS.completeKit}
                    alt="RUVIX Smart Automatic Water Level Controller real unit with front toggle switches, status indicators, and fuse"
                    fallbackTitle="RUVIX Complete Ready-to-Install Hardware Kit"
                    className="w-full h-full object-contain object-center"
                  />
                </div>
              </div>

              <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-lg sm:text-xl font-extrabold text-[#0a192f]">
                    {t.boxSection.kitHeading}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1 mb-4">
                    {t.boxSection.kitCaption}
                  </p>
                  <ul className="divide-y divide-slate-200/80">
                    {t.boxSection.kitItems.map((item) => (
                      <li key={item} className="py-3 flex items-start gap-3 text-sm font-semibold text-slate-800">
                        <span className="mt-0.5 w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 inline-flex items-center justify-center shrink-0">
                          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Right: Industrial Build Warranty Guarantee + Internals Photography */}
            <div className="lg:col-span-5 bg-gradient-to-br from-[#0a192f] to-[#112240] text-white border-2 border-[#d4af37] rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between">
              <div className="aspect-[4/3] w-full overflow-hidden border-b border-[#d4af37]/30 relative">
                <ResilientImage
                  src={ASSETS.industrialInternals}
                  alt="RUVIX industrial-grade durability and precision electrical engineering"
                  fallbackTitle="RUVIX Heavy-Duty Industrial Reliability"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0a192f] via-[#0a192f]/60 to-transparent p-4 pt-8">
                  <p className="text-xs text-[#f3e5ab] font-medium">
                    {t.boxSection.internalsCaption}
                  </p>
                </div>
              </div>

              <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
                <div>
                  <ShieldCheck className="w-9 h-9 text-[#d4af37] mb-3" />
                  <h3 className="text-xl font-extrabold text-[#d4af37] leading-snug text-balance">
                    {t.boxSection.warrantyTitle}
                  </h3>
                  <p className="text-slate-200 text-sm leading-relaxed mt-3">
                    {t.boxSection.warrantyDesc}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#d4af37]/30">
                  <p className="text-sm font-bold text-[#f3e5ab]">
                    {t.boxSection.warrantyChip}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bengaluru Tech Live LED Panel Simulator */}
        <LedPanelSimulator lang={lang} />

        {/* Key Features Grid */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs sm:text-sm font-bold tracking-wide text-[#0284c7] mb-1.5">
              {t.features.kicker}
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0a192f] tracking-tight text-balance">
              {t.features.title}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {t.features.items.map((item, idx) => {
              const Icon = FEATURE_ICONS[idx];
              return (
                <div
                  key={item.num}
                  className="bg-white border border-[#e6d5b8] hover:border-[#d4af37] rounded-2xl p-6 transition-all duration-150 hover:-translate-y-0.5 flex items-start gap-4"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#0a192f] text-[#d4af37] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-extrabold text-[#0a192f]">
                      <span className="font-mono text-sm text-[#b45309] mr-2">
                        {item.num}
                      </span>
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed mt-1.5">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <div className="hoysala-divider" aria-hidden="true" />

        {/* Verified Customer Reviews (5.0 ★★★★★ Across Karnataka) */}
        <ReviewsSection lang={lang} />

        {/* 3-Step Visual Wiring Guide & 4-Question FAQ Accordion */}
        <WiringAndFaqSection lang={lang} />

        <div className="hoysala-divider" aria-hidden="true" />

        {/* Refer a Friend & Earn up to ₹1,00,000 */}
        <ReferralSection lang={lang} onApplyReferralToOrder={handleApplyReferral} />

        {/* Direct Factory Order & 1-Year Digital Warranty Registration */}
        <OrderAndWarrantySection lang={lang} prefilledReferralCode={prefilledRefCode} />
      </main>

      {/* Quiet Royal Navy Footer */}
      <footer className="bg-[#0a192f] text-slate-300 border-t-2 border-[#d4af37]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-slate-800">
            <div>
              <div className="inline-flex items-center bg-white rounded-xl px-4 py-2 shadow-sm border border-[#d4af37]/50 mb-4">
                <span className="block overflow-hidden aspect-[3.25/1] h-10 sm:h-11">
                  <img
                    src={ASSETS.brandLogo}
                    alt="RUVIX CONTROL SYSTEMS"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center scale-[1.24]"
                  />
                </span>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">
                {t.footer.desc}
              </p>
              <p className="mt-3.5 inline-flex items-start gap-2 text-xs font-semibold text-[#f3e5ab]">
                <MapPin className="w-3.5 h-3.5 text-[#d4af37] shrink-0 mt-0.5" />
                <span>{t.footer.headOffice}</span>
              </p>
            </div>

            <div>
              <h4 className="text-sm font-bold text-[#d4af37] mb-3">
                {t.footer.salesHeading}
              </h4>
              <ul className="space-y-2 text-sm">
                {BRANCHES.map((branch) => (
                  <li key={branch.phoneDisplay}>
                    <a
                      href={branch.telHref}
                      className="inline-flex items-center gap-2 text-white hover:text-[#d4af37] transition-colors tabular-nums"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                      <span>
                        {lang === 'en'
                          ? `${branch.cityEn} (${branch.roleEn}): ${branch.phoneIntl}`
                          : `${branch.cityKn} (${branch.roleKn}): ${branch.phoneIntl}`}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-bold text-[#d4af37] mb-3">
                {t.footer.careHeading}
              </h4>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <a
                    href="mailto:ruvixcontrolsystems@gmail.com"
                    className="inline-flex items-center gap-2 text-white hover:text-[#d4af37] transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                    <span>ruvixcontrolsystems@gmail.com</span>
                  </a>
                </li>
                <li className="flex items-start gap-2 text-white tabular-nums">
                  <MessageCircle className="w-3.5 h-3.5 text-[#4ade80] shrink-0 mt-1" />
                  <span className="leading-relaxed">
                    <span>{t.footer.waSupportLabel} </span>
                    <a
                      href={`https://wa.me/${SUPPORT_WA}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#d4af37] underline-offset-2 hover:underline transition-colors whitespace-nowrap"
                    >
                      +91 8884044448
                    </a>
                    <span className="text-slate-400"> / </span>
                    <a
                      href={`https://wa.me/${COMPANY_WA}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#d4af37] underline-offset-2 hover:underline transition-colors whitespace-nowrap"
                    >
                      +91 6363394224
                    </a>
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-xs text-slate-400 pt-6 pb-10 sm:pb-4">
            <span>{t.footer.copyright}</span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <a
              href="/bill"
              onClick={handleOpenBilling}
              className="text-slate-400 hover:text-[#d4af37] underline-offset-4 hover:underline transition-colors"
            >
              Staff Login
            </a>
          </div>
        </div>
      </footer>

      {/* Floating Bottom-Right WhatsApp Help Button */}
      <a
        href={`https://wa.me/${SUPPORT_WA}?text=${encodeURIComponent(t.floatingWa.prefillText)}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${t.floatingWa.label} (+91 8884044448)`}
        className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#15803d] hover:bg-[#166534] text-white font-bold text-xs sm:text-sm shadow-lg border border-white/15 transition-transform duration-150 hover:-translate-y-0.5 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803d]"
      >
        <MessageCircle className="w-4 h-4 shrink-0" />
        <span>{t.floatingWa.label}</span>
      </a>
    </div>
  );
}
