import { useEffect, useState, type FormEvent } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  KeyRound,
  Lock,
  MessageCircle,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { ASSETS, SUPPORT_WA } from '../data/translations';

export const WEBSITE_ACTIVATION_KEY = 'ruvix_website_activated_2800_v1';
const VALID_ACTIVATION_CODE = 'RVX2800';
const UPI_ID = 'girigowda54921@ybl';
const UPI_PAYMENT_URI =
  'upi://pay?pa=girigowda54921@ybl&pn=RUVIX%20Web%20Services&am=2800&cu=INR';
const WHATSAPP_SCREENSHOT_MSG =
  'Hi, I have paid ₹2,800 for website activation. Here is the payment screenshot.';

interface WebsiteActivationGateProps {
  onUnlock: () => void;
}

export function isWebsiteActivated(): boolean {
  try {
    return localStorage.getItem(WEBSITE_ACTIVATION_KEY) === 'true';
  } catch {
    return false;
  }
}

export function WebsiteActivationGate({ onUnlock }: WebsiteActivationGateProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [activationKey, setActivationKey] = useState('');
  const [keyError, setKeyError] = useState('');

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(UPI_PAYMENT_URI, {
      width: 240,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#0a192f',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        // Handled cleanly by UPI ID & deep link fallback below
      });
    return () => {
      active = false;
    };
  }, []);

  function handleCopyUpi() {
    navigator.clipboard?.writeText(UPI_ID).catch(() => {});
    setCopiedUpi(true);
    window.setTimeout(() => setCopiedUpi(false), 2000);
  }

  function handleActivateSubmit(e: FormEvent) {
    e.preventDefault();
    const entered = activationKey.trim().toUpperCase();
    if (!entered) {
      setKeyError('Please enter your Activation Key to unlock the website.');
      return;
    }

    if (entered !== VALID_ACTIVATION_CODE) {
      setKeyError('Invalid Activation Key. Please check the key shared after payment and try again.');
      return;
    }

    try {
      localStorage.setItem(WEBSITE_ACTIVATION_KEY, 'true');
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
    setKeyError('');
    onUnlock();
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_#17325c_0%,_#0a192f_72%)] text-slate-900 flex flex-col items-center justify-center px-4 py-8 sm:py-12">
      <div className="w-full max-w-lg bg-white rounded-3xl border-2 border-[#d4af37] shadow-[0_24px_70px_rgba(0,0,0,0.5)] overflow-hidden">
        {/* Top Navy + Gold Header Banner */}
        <div className="bg-[#0a192f] px-6 py-5 border-b border-[#d4af37]/40 flex flex-col items-center text-center">
          <div className="inline-flex items-center bg-white rounded-xl px-3.5 py-2 shadow-sm border border-[#d4af37]/60 mb-3.5">
            <span className="block overflow-hidden aspect-[3.25/1] h-8 sm:h-9">
              <img
                src={ASSETS.brandLogo}
                alt="RUVIX CONTROL SYSTEMS"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center scale-[1.24]"
              />
            </span>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/40 text-[#f3e5ab] text-xs font-bold mb-2">
            <Lock className="w-3.5 h-3.5 text-[#d4af37]" />
            <span>Awaiting Activation Payment</span>
          </div>

          <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            Website Handover &amp; Activation
          </h1>
          <p className="text-xs text-slate-300 mt-1 max-w-sm">
            Complete the one-time website handover &amp; setup fee below to unlock the live website and staff ERP dashboard.
          </p>
        </div>

        {/* Payment Summary & QR Body */}
        <div className="p-6 sm:p-7 space-y-5">
          {/* Fee Summary Bar */}
          <div className="bg-[#fdfbf7] border border-[#e6d5b8] rounded-2xl px-4 py-3.5 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Total Activation Fee
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                One-Time Website Handover &amp; Setup
              </p>
            </div>
            <p className="text-3xl font-extrabold text-[#0a192f] tabular-nums tracking-tight">
              ₹2,800
            </p>
          </div>

          {/* Scannable UPI QR Code + UPI ID */}
          <div className="flex flex-col items-center bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 text-center">
            <p className="text-xs font-bold text-[#0a192f] mb-3">
              Scan QR using PhonePe, Google Pay, or Paytm
            </p>

            <div className="w-44 h-44 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-center">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt="UPI QR code for paying ₹2,800 to girigowda54921@ybl"
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="text-xs text-slate-400 font-mono">Generating QR...</div>
              )}
            </div>

            <div className="mt-4 w-full flex flex-col sm:flex-row items-center justify-between gap-2 bg-white border border-slate-200 rounded-xl px-3.5 py-2.5">
              <div className="text-center sm:text-left min-w-0">
                <p className="text-[11px] font-semibold text-slate-500">UPI ID</p>
                <p className="text-sm font-mono font-bold text-[#0a192f] select-all truncate">
                  {UPI_ID}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyUpi}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0a192f] hover:bg-[#112240] text-[#f3e5ab] text-xs font-bold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                {copiedUpi ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#4ade80]" />
                    <span>Copied UPI ID</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy UPI ID</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Action Buttons: PhonePe/UPI + WhatsApp Screenshot */}
          <div className="space-y-2.5">
            <a
              href={UPI_PAYMENT_URI}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#5f259f] hover:bg-[#4a1c7c] text-white font-extrabold text-sm sm:text-base shadow-md transition-colors"
            >
              <Smartphone className="w-4 h-4 shrink-0" />
              <span>Pay ₹2,800 via PhonePe / UPI</span>
            </a>

            <a
              href={`https://wa.me/${SUPPORT_WA}?text=${encodeURIComponent(WHATSAPP_SCREENSHOT_MSG)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs sm:text-sm transition-colors"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>Share Payment Screenshot on WhatsApp</span>
            </a>
          </div>

          {/* Activation Key Unlock Box */}
          <form
            onSubmit={handleActivateSubmit}
            noValidate
            className="pt-4 border-t border-slate-200 space-y-3"
          >
            <div>
              <label
                htmlFor="website-activation-key"
                className="flex items-center gap-1.5 text-xs font-bold text-[#0a192f] mb-1.5"
              >
                <KeyRound className="w-3.5 h-3.5 text-[#b45309]" />
                <span>Enter Activation Key</span>
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="website-activation-key"
                  type="text"
                  value={activationKey}
                  onChange={(e) => {
                    setActivationKey(e.target.value.toUpperCase());
                    if (keyError) setKeyError('');
                  }}
                  placeholder="Enter Activation Key"
                  autoComplete="off"
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono font-bold text-[#0a192f] placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:border-[#0a192f] focus:ring-2 focus:ring-[#0a192f]/15"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0a192f] hover:bg-[#112240] text-[#f3e5ab] border border-[#d4af37] font-bold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Activate Website</span>
                </button>
              </div>
            </div>

            {keyError && (
              <p
                role="alert"
                className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2"
              >
                {keyError}
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
