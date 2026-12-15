import { useState } from 'react';
import { CONTENT, type Language } from '../data/translations';

type SimCondition = 'filling' | 'full' | 'dry';
type HardwareMode = 'auto' | 'off' | 'manual';

interface LedPanelSimulatorProps {
  lang: Language;
}

export function LedPanelSimulator({ lang }: LedPanelSimulatorProps) {
  const [condition, setCondition] = useState<SimCondition>('filling');
  const [hardwareMode, setHardwareMode] = useState<HardwareMode>('auto');
  const t = CONTENT[lang].sim;

  // Real hardware logic:
  // - Auto Mode:
  //     Tank Blue LED ON when Tank is Full (water available), OFF when Tank is Empty (low)
  //     Sump Blue LED ON when Sump has water (OK), OFF when Sump is Empty
  //     Motor Green LED ON ONLY when Tank is Empty AND Sump has Water
  // - Manual / Bypass Mode:
  //     Water pumps directly from Sump to Tank and Tank is filled/full -> ALL 3 LEDs glow ON:
  //     Tank Blue LED ON ("Water Available (OK)"), Sump Blue LED ON ("Water Available (OK)"), Motor Green LED ON
  // - OFF Mode:
  //     Motor turns OFF ("Motor OFF"), while Tank & Sump LEDs accurately display "Water Available (OK)" if water is present
  const tankHasWater = condition === 'full';
  const sumpHasWater = condition === 'filling' || condition === 'full';

  const tankLedOn = hardwareMode === 'manual' ? true : tankHasWater;
  const sumpLedOn = hardwareMode === 'manual' ? true : sumpHasWater;

  const motorOn =
    hardwareMode === 'manual'
      ? true
      : hardwareMode === 'off'
        ? false
        : !tankHasWater && sumpHasWater;

  const tankText =
    hardwareMode === 'manual'
      ? t.readouts.waterAvailableOk
      : hardwareMode === 'off'
        ? tankLedOn
          ? t.readouts.waterAvailableOk
          : t.readouts.tankEmpty
        : tankLedOn
          ? t.readouts.tankFull
          : t.readouts.tankEmpty;

  const sumpText = sumpLedOn ? t.readouts.sumpAvailable : t.readouts.sumpEmpty;

  let motorText: string = t.readouts.motorStopped;
  if (hardwareMode === 'manual') {
    motorText = t.readouts.motorManualOn;
  } else if (hardwareMode === 'off') {
    motorText = t.readouts.motorManualOff;
  } else if (motorOn) {
    motorText = t.readouts.motorRunning;
  } else if (!sumpHasWater) {
    motorText = t.readouts.motorProtected;
  } else {
    motorText = t.readouts.motorStopped;
  }

  const tankWaterHeight = tankLedOn ? 74 : 26;
  const sumpWaterHeight = sumpLedOn ? 70 : 12;

  return (
    <section id="demo" className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
      <div className="bg-[#0a192f] text-white rounded-3xl border border-[#d4af37]/40 p-6 sm:p-10 shadow-xl">
        <div className="max-w-2xl mx-auto text-center mb-8">
          <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#38bdf8] mb-1.5">
            {t.kicker}
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight text-balance">
            {t.title}
          </h2>
          <p className="text-slate-300 text-sm sm:text-base mt-2">
            {t.subtitle}
          </p>
        </div>

        {/* Scenario Controls */}
        <div className="flex flex-wrap justify-center gap-2.5 mb-8" role="group" aria-label="Water level simulation scenarios">
          {(['filling', 'full', 'dry'] as const).map((key) => {
            const active = condition === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setCondition(key);
                  setHardwareMode('auto');
                }}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4af37] ${
                  active
                    ? 'bg-[#d4af37] text-[#0a192f] shadow-md'
                    : 'bg-[#112240] text-slate-200 border border-slate-700 hover:border-[#d4af37]/60 hover:text-white'
                }`}
              >
                {t.states[key]}
              </button>
            );
          })}
        </div>

        {/* Hardware Faceplate + Live Hydraulic Schematic */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Physical Controller Faceplate */}
          <div className="lg:col-span-7 bg-[#112240] rounded-2xl border border-slate-700/80 p-5 sm:p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between border-b border-slate-700/80 pb-3 mb-5">
              <span className="font-display text-sm font-bold tracking-wider text-[#d4af37]">
                RUVIX CONTROL PANEL
              </span>
              <span className="font-mono text-xs text-slate-400">
                1.5 HP · IP65 · 12V SAFE SENSORS
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              {/* Tank LED: ON (Glowing Blue) when Tank has water or in Manual Bypass, OFF (Dim/Grey) when Tank Empty */}
              <div className="bg-[#0a192f] rounded-xl p-4 border border-slate-700/80 text-center flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full mb-3 transition-all duration-200 ${
                    tankLedOn ? 'led-blue-on' : 'led-off'
                  }`}
                  aria-hidden="true"
                />
                <span className="text-xs font-bold tracking-wide text-slate-100">
                  {t.tankLabel}
                </span>
                <span
                  className={`text-xs font-mono mt-1.5 font-medium ${
                    tankLedOn ? 'text-[#38bdf8]' : 'text-slate-400'
                  }`}
                >
                  {tankText}
                </span>
              </div>

              {/* Sump LED: ON (Glowing Blue) when Sump has water or in Manual Bypass, OFF (Dim/Grey) when Sump Empty */}
              <div className="bg-[#0a192f] rounded-xl p-4 border border-slate-700/80 text-center flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full mb-3 transition-all duration-200 ${
                    sumpLedOn ? 'led-blue-on' : 'led-off'
                  }`}
                  aria-hidden="true"
                />
                <span className="text-xs font-bold tracking-wide text-slate-100">
                  {t.sumpLabel}
                </span>
                <span
                  className={`text-xs font-mono mt-1.5 font-medium ${
                    sumpLedOn ? 'text-[#38bdf8]' : 'text-slate-400'
                  }`}
                >
                  {sumpText}
                </span>
              </div>

              {/* Motor LED */}
              <div className="bg-[#0a192f] rounded-xl p-4 border border-slate-700/80 text-center flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full mb-3 transition-all duration-200 ${
                    motorOn ? 'led-green-on' : 'led-off'
                  }`}
                  aria-hidden="true"
                />
                <span className="text-xs font-bold tracking-wide text-slate-100">
                  {t.motorLabel}
                </span>
                <span
                  className={`text-xs font-mono mt-1.5 font-medium ${
                    motorOn ? 'text-[#4ade80]' : 'text-slate-400'
                  }`}
                >
                  {motorText}
                </span>
              </div>
            </div>

            {/* 15A Toggle Switch Selector */}
            <div className="bg-[#0a192f] rounded-xl p-4 border border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-slate-200">{t.switchLabel}</p>
                <p className="text-xs text-slate-400 font-mono">
                  {hardwareMode === 'auto'
                    ? 'AUTO'
                    : hardwareMode === 'off'
                      ? 'OFF'
                      : 'MANUAL BYPASS'}
                </p>
              </div>
              <div className="inline-flex bg-[#112240] p-1 rounded-lg border border-slate-700 self-start sm:self-auto">
                {(['auto', 'off', 'manual'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setHardwareMode(mode)}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      hardwareMode === mode
                        ? mode === 'manual'
                          ? 'bg-emerald-600 text-white'
                          : mode === 'off'
                            ? 'bg-slate-600 text-white'
                            : 'bg-[#d4af37] text-[#0a192f]'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {t.modes[mode]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Live Animated Hydraulic Cross-Section */}
          <div className="lg:col-span-5 bg-[#112240] rounded-2xl border border-slate-700/80 p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-300">
                {t.diagram.overheadTank} &amp; {t.diagram.undergroundSump}
              </span>
              <span
                className={`text-xs font-mono font-semibold ${
                  motorOn ? 'text-[#4ade80]' : 'text-slate-400'
                }`}
              >
                {motorOn ? t.diagram.flowActive : t.diagram.flowIdle}
              </span>
            </div>

            <svg
              viewBox="0 0 360 220"
              className="w-full h-52 sm:h-56"
              role="img"
              aria-label="Live overhead tank and underground sump water automation diagram"
            >
              {/* Pipe from Sump -> Pump -> Overhead Tank */}
              <path
                d="M 105 170 L 185 170 L 185 42 L 222 42"
                fill="none"
                stroke="#334155"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {motorOn && (
                <path
                  d="M 105 170 L 185 170 L 185 42 L 222 42"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="animate-water-flow"
                />
              )}

              {/* Underground Sump */}
              <g>
                <rect
                  x="22"
                  y="112"
                  width="92"
                  height="86"
                  rx="8"
                  fill="#0a192f"
                  stroke="#64748b"
                  strokeWidth="2"
                />
                <rect
                  x="24"
                  y={196 - sumpWaterHeight}
                  width="88"
                  height={sumpWaterHeight}
                  rx="5"
                  fill={sumpLedOn ? '#0284c7' : '#b45309'}
                  fillOpacity={sumpLedOn ? '0.65' : '0.4'}
                  className="transition-all duration-300"
                />
                {/* Sump Float Switch */}
                <rect
                  x="58"
                  y={sumpLedOn ? 132 : 174}
                  width="18"
                  height="10"
                  rx="3"
                  fill="#facc15"
                  stroke="#1d4ed8"
                  strokeWidth="1.5"
                  className="transition-all duration-300"
                />
                <text x="68" y="213" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="600">
                  {t.diagram.undergroundSump}
                </text>
              </g>

              {/* Pump Motor */}
              <g>
                <circle
                  cx="185"
                  cy="170"
                  r="19"
                  fill={motorOn ? '#059669' : '#1e293b'}
                  stroke={motorOn ? '#4ade80' : '#64748b'}
                  strokeWidth="2.5"
                />
                <text x="185" y="174" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="700">
                  1.5HP
                </text>
                <text x="185" y="206" textAnchor="middle" fill="#94a3b8" fontSize="9.5">
                  {t.diagram.pumpUnit}
                </text>
              </g>

              {/* Overhead Tank */}
              <g>
                <rect
                  x="226"
                  y="24"
                  width="108"
                  height="96"
                  rx="8"
                  fill="#0a192f"
                  stroke="#d4af37"
                  strokeWidth="2"
                />
                <rect
                  x="228"
                  y={118 - tankWaterHeight}
                  width="104"
                  height={tankWaterHeight}
                  rx="5"
                  fill="#0284c7"
                  fillOpacity="0.72"
                  className="transition-all duration-300"
                />
                {/* Tank Float Switch */}
                <rect
                  x="270"
                  y={tankLedOn ? 42 : 82}
                  width="18"
                  height="10"
                  rx="3"
                  fill="#facc15"
                  stroke="#1d4ed8"
                  strokeWidth="1.5"
                  className="transition-all duration-300"
                />
                <text x="280" y="138" textAnchor="middle" fill="#f3e5ab" fontSize="10" fontWeight="600">
                  {t.diagram.overheadTank}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
