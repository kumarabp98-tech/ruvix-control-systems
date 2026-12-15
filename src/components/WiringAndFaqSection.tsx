import { useState } from 'react';
import { ChevronDown, Cpu, PlugZap, Waves } from 'lucide-react';
import { CONTENT, type Language } from '../data/translations';

interface WiringAndFaqSectionProps {
  lang: Language;
}

const STEP_ICONS = [PlugZap, Cpu, Waves] as const;

export function WiringAndFaqSection({ lang }: WiringAndFaqSectionProps) {
  const t = CONTENT[lang].wiringFaq;
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  function toggleFaq(index: number) {
    setOpenFaqIndex((prev) => (prev === index ? null : index));
  }

  return (
    <section id="wiring-faq" className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <p className="text-xs sm:text-sm font-bold tracking-wide text-[#0284c7] mb-1.5">
          {t.kicker}
        </p>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0a192f] tracking-tight text-balance">
          {t.title}
        </h2>
      </div>

      {/* 3-Step Visual Wiring & Installation Overview */}
      <div className="bg-white border border-[#e6d5b8] rounded-3xl p-6 sm:p-8 shadow-sm mb-10">
        <div className="max-w-2xl mb-6">
          <h3 className="text-lg sm:text-xl font-extrabold text-[#0a192f]">
            {t.wiringHeading}
          </h3>
          <p className="text-sm text-slate-600 mt-1">{t.wiringSub}</p>
        </div>

        {/* Clean Terminal Schematic Diagram */}
        <div className="bg-[#0a192f] rounded-2xl p-4 sm:p-6 mb-7 border border-[#d4af37]/35 overflow-x-auto">
          <svg
            viewBox="0 0 820 180"
            className="w-full min-w-[600px] h-auto"
            role="img"
            aria-label="3-step wiring overview diagram showing 230V AC Mains Input, 1.5 HP Motor Output, and Tank & Sump 12V low-voltage safe Float Switches connected to the RUVIX IP65 panel"
          >
            {/* Left: 230V AC Mains */}
            <rect x="16" y="42" width="160" height="84" rx="10" fill="#112240" stroke="#f59e0b" strokeWidth="2" />
            <text x="96" y="74" textAnchor="middle" fill="#fde68a" fontSize="13" fontWeight="700">
              01 · {t.diagramLabels.powerIn}
            </text>
            <text x="96" y="96" textAnchor="middle" fill="#cbd5e1" fontSize="11">
              L (Phase) + N (Neutral)
            </text>

            {/* Line: Mains -> Panel */}
            <line x1="176" y1="74" x2="270" y2="74" stroke="#ef4444" strokeWidth="3" />
            <line x1="176" y1="94" x2="270" y2="94" stroke="#94a3b8" strokeWidth="3" />

            {/* Center: RUVIX Panel */}
            <rect x="270" y="20" width="260" height="136" rx="14" fill="#112240" stroke="#d4af37" strokeWidth="2.5" />
            <text x="400" y="48" textAnchor="middle" fill="#d4af37" fontSize="13" fontWeight="800" letterSpacing="1">
              {t.diagramLabels.panelTitle}
            </text>
            {/* Terminal strip visual inside panel */}
            <rect x="292" y="66" width="66" height="44" rx="6" fill="#0a192f" stroke="#f59e0b" strokeWidth="1.2" />
            <text x="325" y="92" textAnchor="middle" fill="#fde68a" fontSize="11" fontWeight="700">
              AC IN
            </text>

            <rect x="368" y="66" width="66" height="44" rx="6" fill="#0a192f" stroke="#4ade80" strokeWidth="1.2" />
            <text x="401" y="92" textAnchor="middle" fill="#86efac" fontSize="11" fontWeight="700">
              MOTOR
            </text>

            <rect x="444" y="66" width="66" height="44" rx="6" fill="#0a192f" stroke="#38bdf8" strokeWidth="1.2" />
            <text x="477" y="92" textAnchor="middle" fill="#7dd3fc" fontSize="11" fontWeight="700">
              12V FLOAT
            </text>

            <text x="400" y="138" textAnchor="middle" fill="#94a3b8" fontSize="9.5">
              Heavy Industrial Material Build · 12V Low-Voltage Safe Sensors
            </text>

            {/* Right Top: Motor Output */}
            <path d="M 401 66 L 401 10 L 580 10 L 580 46 L 612 46" fill="none" stroke="#4ade80" strokeWidth="3" />
            <rect x="612" y="16" width="192" height="60" rx="10" fill="#112240" stroke="#4ade80" strokeWidth="2" />
            <text x="708" y="42" textAnchor="middle" fill="#86efac" fontSize="12.5" fontWeight="700">
              02 · {t.diagramLabels.motorOut}
            </text>
            <text x="708" y="60" textAnchor="middle" fill="#cbd5e1" fontSize="10.5">
              Single-Phase Pump Output
            </text>

            {/* Right Bottom: Float Switches */}
            <line x1="530" y1="116" x2="612" y2="116" stroke="#38bdf8" strokeWidth="3" strokeDasharray="5 4" />
            <rect x="612" y="92" width="192" height="68" rx="10" fill="#112240" stroke="#38bdf8" strokeWidth="2" />
            <text x="708" y="116" textAnchor="middle" fill="#7dd3fc" fontSize="12" fontWeight="700">
              03 · {t.diagramLabels.tankFloat}
            </text>
            <text x="708" y="138" textAnchor="middle" fill="#bae6fd" fontSize="12" fontWeight="700">
              + {t.diagramLabels.sumpFloat}
            </text>
          </svg>
        </div>

        {/* 3 Numbered Wiring Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {t.steps.map((step, idx) => {
            const Icon = STEP_ICONS[idx];
            return (
              <div
                key={step.num}
                className="bg-[#fdfbf7] border border-[#e6d5b8] rounded-2xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-9 h-9 rounded-lg bg-[#0a192f] text-[#d4af37] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="font-mono text-sm font-bold text-[#b45309]">
                      {step.num}
                    </span>
                  </div>
                  <h4 className="text-base font-extrabold text-[#0a192f]">
                    {step.title}
                  </h4>
                  <p className="text-sm text-slate-600 leading-relaxed mt-2">
                    {step.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4-Question Interactive FAQ Accordion */}
      <div className="bg-white border border-[#e6d5b8] rounded-3xl p-6 sm:p-8 shadow-sm">
        <h3 className="text-lg sm:text-xl font-extrabold text-[#0a192f] mb-5">
          {t.faqHeading}
        </h3>
        <div className="divide-y divide-slate-200">
          {t.faqs.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={faq.q} className="py-1">
                <button
                  type="button"
                  onClick={() => toggleFaq(idx)}
                  aria-expanded={isOpen}
                  className="w-full py-4 flex items-center justify-between gap-4 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a192f] rounded-lg"
                >
                  <span className="text-sm sm:text-base font-bold text-[#0a192f]">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#b45309] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="pb-4 pr-6 text-sm text-slate-600 leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
