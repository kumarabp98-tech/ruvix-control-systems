import { useState, type FormEvent } from 'react';
import { Check, Copy, Share2, ArrowDownRight } from 'lucide-react';
import { CONTENT, type Language } from '../data/translations';

interface ReferralSectionProps {
  lang: Language;
  onApplyReferralToOrder: (code: string) => void;
}

export function ReferralSection({ lang, onApplyReferralToOrder }: ReferralSectionProps) {
  const t = CONTENT[lang].refer;
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [refCode, setRefCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  function handleGenerate(e: FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    const digitsOnly = phone.replace(/\D/g, '');
    if (!trimmedName || digitsOnly.length < 4) {
      setError(t.validationErr);
      return;
    }
    setError('');
    const cleanName = trimmedName
      .replace(/[^a-zA-Z]/g, '')
      .toUpperCase()
      .padEnd(3, 'X')
      .substring(0, 3);
    const last4 = digitsOnly.slice(-4);
    setRefCode(`RUVIX-${cleanName}-${last4}`);
    setCopied(false);
  }

  function handleCopy() {
    if (!refCode) return;
    navigator.clipboard?.writeText(refCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const shareUrl = refCode
    ? `https://wa.me/?text=${encodeURIComponent(
        `ನಮಸ್ಕಾರ! ನಾನು *RUVIX Smart Automatic Water Controller* ಬಳಸುತ್ತಿದ್ದೇನೆ — ಇದು ತುಂಬಾ ಬಲಿಷ್ಠವಾದ ಇಂಡಸ್ಟ್ರಿಯಲ್ ಕ್ವಾಲಿಟಿ ಪ್ರಾಡಕ್ಟ್ (100% Shock-Proof & 1-Year Warranty). ನೀವೂ ಆರ್ಡರ್ ಮಾಡುವಾಗ ನನ್ನ Referral ID *${refCode}* ಬಳಸಿ!\n\nಹೆಚ್ಚಿನ ಮಾಹಿತಿ ಮತ್ತು ಆರ್ಡರ್ ಮಾಡಲು ಇಲ್ಲಿ ಕ್ಲಿಕ್ ಮಾಡಿ:\n${typeof window !== 'undefined' ? window.location.href : ''}`
      )}`
    : '#';

  return (
    <section id="refer" className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
      <div className="bg-gradient-to-br from-[#fffbeb] via-[#fef9e7] to-[#fef3c7] border-2 border-[#d4af37] rounded-3xl p-6 sm:p-10 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6">
            <p className="text-xs sm:text-sm font-bold tracking-wide text-[#b45309] mb-2">
              {t.kicker}
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0a192f] tracking-tight text-balance">
              {t.title}
            </h2>
            <p className="text-3xl sm:text-4xl font-extrabold text-[#b45309] mt-3 mb-4 tabular-nums">
              {t.highlight}
            </p>
            <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
              {t.desc}
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="bg-white rounded-2xl border border-[#e6d5b8] p-6 shadow-sm">
              <h3 className="text-lg font-bold text-[#0a192f] mb-4">
                {t.formTitle}
              </h3>

              <form onSubmit={handleGenerate} className="space-y-4" noValidate>
                <div>
                  <label htmlFor="ref-name" className="block text-xs font-bold text-[#0a192f] mb-1.5">
                    {t.nameLabel}
                  </label>
                  <input
                    id="ref-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.namePlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0a192f] focus:ring-2 focus:ring-[#0a192f]/15"
                  />
                </div>

                <div>
                  <label htmlFor="ref-phone" className="block text-xs font-bold text-[#0a192f] mb-1.5">
                    {t.phoneLabel}
                  </label>
                  <input
                    id="ref-phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/[^\d]/g, ''))}
                    placeholder={t.phonePlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0a192f] focus:ring-2 focus:ring-[#0a192f]/15"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-3 px-5 rounded-xl bg-[#0a192f] text-[#f3e5ab] border border-[#d4af37] font-bold text-sm hover:bg-[#112240] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a192f]"
                >
                  {t.generateBtn}
                </button>
              </form>

              {refCode && (
                <div className="mt-5 bg-emerald-50 border border-dashed border-emerald-500 rounded-xl p-4 text-center">
                  <p className="text-xs font-bold text-emerald-900">
                    {t.resultLabel}
                  </p>
                  <p className="font-mono text-2xl font-extrabold text-emerald-700 tracking-wider my-1.5">
                    {refCode}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
                    <a
                      href={shareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#25d366] hover:bg-[#1fb857] text-white font-bold text-xs sm:text-sm transition-colors whitespace-nowrap"
                    >
                      <Share2 className="w-4 h-4" />
                      {t.shareBtn}
                    </a>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-emerald-300 text-emerald-900 hover:bg-emerald-100 font-semibold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                      {copied ? t.copiedBtn : t.copyBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => onApplyReferralToOrder(refCode)}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-[#0a192f] text-[#f3e5ab] hover:bg-[#112240] font-semibold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <ArrowDownRight className="w-4 h-4" />
                      {t.applyBtn}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
