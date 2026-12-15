import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import {
  COMPANY_WA,
  CONTENT,
  ORDER_BRANCHES,
  SUPPORT_WA,
  type Language,
  type OrderBranchId,
} from '../data/translations';
import {
  DEFAULT_PRODUCT,
  formatProductLabel,
  type ErpProduct,
} from '../data/erpStore';

interface OrderAndWarrantySectionProps {
  lang: Language;
  prefilledReferralCode: string;
  products: ErpProduct[];
  selectedProductId: string;
  onSelectProduct: (id: string) => void;
}

interface RegisteredSerialRecord {
  serial: string;
  customerName: string;
  purchaseDate: string;
  registeredAt: string;
}

const REGISTERED_SERIALS_KEY = 'ruvix_registered_serials';
const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
const WEB3FORMS_ACCESS_KEY =
  import.meta.env?.VITE_WEB3FORMS_ACCESS_KEY || '65edeef7-5aca-4919-8939-2a68a0a7b997';

const BRANCH_CITY_PREFIXES: Record<OrderBranchId, string> = {
  mysuru: 'Mysuru, ',
  bengaluru: 'Bengaluru, ',
  hassan: 'Hassan, ',
  other: '',
};

const KNOWN_PREFIX_REGEX = /^(Mysuru|Bengaluru|Hassan),\s*/i;

function getRegisteredSerials(): Record<string, RegisteredSerialRecord> {
  try {
    const raw = localStorage.getItem(REGISTERED_SERIALS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, RegisteredSerialRecord>;
    }
    return {};
  } catch {
    return {};
  }
}

function saveRegisteredSerial(record: RegisteredSerialRecord) {
  try {
    const existing = getRegisteredSerials();
    existing[record.serial] = record;
    localStorage.setItem(REGISTERED_SERIALS_KEY, JSON.stringify(existing));
  } catch {
    // Ignore storage quota or private-browsing errors gracefully
  }
}

function submitToWeb3Forms(payload: Record<string, string>) {
  try {
    void fetch(WEB3FORMS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        access_key: WEB3FORMS_ACCESS_KEY,
        from_name: 'RUVIX Control Systems Website',
        ...payload,
      }),
      keepalive: true,
    }).catch(() => {
      // Silent background submission: never block customer WhatsApp flow
    });
  } catch {
    // Ignore network/environment errors silently
  }
}

export function OrderAndWarrantySection({
  lang,
  prefilledReferralCode,
  products,
  selectedProductId,
  onSelectProduct,
}: OrderAndWarrantySectionProps) {
  const to = CONTENT[lang].order;
  const tw = CONTENT[lang].warranty;

  const activeProduct =
    products.find((p) => p.id === selectedProductId) ?? products[0] ?? DEFAULT_PRODUCT;
  const activeProductLabel = formatProductLabel(activeProduct);

  // Order Form State (branch and address start completely empty)
  const [selectedBranchId, setSelectedBranchId] = useState<OrderBranchId | ''>('');
  const [branchDropdownOpen, setBranchDropdownOpen] = useState(false);
  const [branchMissingError, setBranchMissingError] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [ordName, setOrdName] = useState('');
  const [ordPhone, setOrdPhone] = useState('');
  const [ordAddress, setOrdAddress] = useState('');
  const [ordQty, setOrdQty] = useState(1);
  const [ordRefCode, setOrdRefCode] = useState('');
  const [ordError, setOrdError] = useState('');
  const [ordPayload, setOrdPayload] = useState<{
    message: string;
    waNumber: string;
    branchLabel: string;
    phoneIntl: string;
  } | null>(null);
  const [ordCopied, setOrdCopied] = useState(false);

  // Warranty Form State (always routes to Mysuru Head Office +91 6363394224)
  const [warName, setWarName] = useState('');
  const [warPhone, setWarPhone] = useState('');
  const [warSerial, setWarSerial] = useState('');
  const [warCityDate, setWarCityDate] = useState('');
  const [warError, setWarError] = useState('');
  const [warDuplicateError, setWarDuplicateError] = useState(false);
  const [warMessage, setWarMessage] = useState<string | null>(null);
  const [warCopied, setWarCopied] = useState(false);

  useEffect(() => {
    if (prefilledReferralCode) {
      setOrdRefCode(prefilledReferralCode);
    }
  }, [prefilledReferralCode]);

  // Close branch dropdown when clicking outside or pressing Escape
  useEffect(() => {
    if (!branchDropdownOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setBranchDropdownOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setBranchDropdownOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [branchDropdownOpen]);

  const selectedBranch = ORDER_BRANCHES.find((b) => b.id === selectedBranchId) ?? null;
  const totalAmount = (activeProduct.price * ordQty).toLocaleString('en-IN');

  function handleSelectBranch(branchId: OrderBranchId) {
    setSelectedBranchId(branchId);
    setBranchDropdownOpen(false);
    setBranchMissingError(false);
    setOrdError('');

    const nextPrefix = BRANCH_CITY_PREFIXES[branchId];
    setOrdAddress((prev) => {
      const remainder = prev.replace(KNOWN_PREFIX_REGEX, '').trimStart();
      if (branchId === 'other') {
        return remainder;
      }
      return `${nextPrefix}${remainder}`;
    });
  }

  function handleOrderSubmit(e: FormEvent) {
    e.preventDefault();
    if (!activeProduct.inStock) {
      setOrdError(
        lang === 'en'
          ? 'This product is currently Out of Stock. Please choose another available model or check back soon.'
          : 'ಈ ಉತ್ಪನ್ನ ಪ್ರಸ್ತುತ ಸ್ಟಾಕ್ ಇಲ್ಲ. ದಯವಿಟ್ಟು ಲಭ್ಯವಿರುವ ಮತ್ತೊಂದು ಮಾದರಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.'
      );
      return;
    }

    const cleanPhone = ordPhone.replace(/\D/g, '');
    const trimmedAddress = ordAddress.trim();

    if (!selectedBranch) {
      setBranchMissingError(true);
      setOrdError(to.validationErr);
      return;
    }

    if (!ordName.trim() || cleanPhone.length < 10 || !trimmedAddress) {
      setOrdError(to.validationErr);
      return;
    }

    setBranchMissingError(false);
    setOrdError('');
    const refText = ordRefCode.trim() || 'Direct (None)';
    const branchDisplay = lang === 'en' ? selectedBranch.labelEn : selectedBranch.labelKn;

    // Silent background email backup via Web3Forms
    submitToWeb3Forms({
      subject: `New RUVIX Order - ${selectedBranch.labelEn} - ${ordName.trim()}`,
      form_type: 'New Order',
      customer_name: ordName.trim(),
      mobile: cleanPhone,
      branch: `${selectedBranch.labelEn} (${selectedBranch.phoneIntl})`,
      delivery_address: trimmedAddress,
      product: activeProductLabel,
      quantity: String(ordQty),
      total_price: `₹${totalAmount} (All-Inclusive + Free Delivery)`,
      referral_id: refText,
    });

    const msg = `*NEW ORDER - RUVIX CONTROL SYSTEMS*\n----------------------------------\n*Nearest Branch:* ${selectedBranch.labelEn} (${selectedBranch.phoneIntl})\n*Product:* ${activeProductLabel}\n*Quantity:* ${ordQty}\n*Final Price:* ₹${totalAmount} (All-Inclusive + Free Delivery)\n*Customer Name:* ${ordName.trim()}\n*Mobile:* ${cleanPhone}\n*Address:* ${trimmedAddress}\n*Referral ID:* ${refText}\n----------------------------------\nPlease confirm my order!`;
    setOrdPayload({
      message: msg,
      waNumber: selectedBranch.waNumber,
      branchLabel: branchDisplay,
      phoneIntl: selectedBranch.phoneIntl,
    });
    setOrdCopied(false);
  }

  function handleWarrantySubmit(e: FormEvent) {
    e.preventDefault();
    const cleanPhone = warPhone.replace(/\D/g, '');
    const normalizedSerial = warSerial.trim().toUpperCase();

    if (!warName.trim() || cleanPhone.length < 10 || !normalizedSerial || !warCityDate.trim()) {
      setWarDuplicateError(false);
      setWarError(tw.validationErr);
      return;
    }

    // Check for duplicate Serial Number / Product ID in localStorage BEFORE submitting anywhere
    const registeredMap = getRegisteredSerials();
    if (Object.prototype.hasOwnProperty.call(registeredMap, normalizedSerial)) {
      setWarDuplicateError(true);
      setWarError(tw.duplicateSerialErr);
      return;
    }

    setWarDuplicateError(false);
    setWarError('');

    // Persist newly registered Serial Number to localStorage
    saveRegisteredSerial({
      serial: normalizedSerial,
      customerName: warName.trim(),
      purchaseDate: warCityDate.trim(),
      registeredAt: new Date().toISOString(),
    });

    // Silent background email backup via Web3Forms
    submitToWeb3Forms({
      subject: `1-Year Warranty Registration - ${normalizedSerial} - ${warName.trim()}`,
      form_type: '1-Year Warranty Registration',
      customer_name: warName.trim(),
      mobile: cleanPhone,
      branch: 'Mysuru Head Office (+91 6363394224)',
      serial_number: normalizedSerial,
      purchase_date: warCityDate.trim(),
      warranty_terms:
        '1-Year Warranty on Controller Unit & 6-Month Warranty on Float Switches (Manufacturing defects only)',
    });

    const msg = `*1-YEAR WARRANTY REGISTRATION - RUVIX*\n----------------------------------\n*Office:* Mysuru Head Office (+91 6363394224)\n*Buyer Name:* ${warName.trim()}\n*Mobile:* ${cleanPhone}\n*Serial Number:* ${normalizedSerial}\n*City & Purchase Date:* ${warCityDate.trim()}\n*Terms:* 1-Year Controller Unit / 6-Month Float Switches (Manufacturing defects only)\n----------------------------------\nPlease activate my Company Warranty!`;
    setWarMessage(msg);
    setWarCopied(false);
  }

  function copyText(text: string, onDone: (v: boolean) => void) {
    navigator.clipboard?.writeText(text).catch(() => {});
    onDone(true);
    setTimeout(() => onDone(false), 2000);
  }

  return (
    <section id="order-section" className="max-w-6xl mx-auto px-4 sm:px-6 pb-16 pt-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Direct Factory Dispatch Order Form */}
        <div className="bg-white border border-[#e6d5b8] rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col justify-between">
          <div>
            <p className="text-xs font-bold tracking-wide text-[#0284c7] mb-1">
              {to.kicker}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h3 className="text-xl sm:text-2xl font-extrabold text-[#0a192f]">
                {lang === 'en'
                  ? `Order RUVIX (${`₹${activeProduct.price.toLocaleString('en-IN')}`})`
                  : `ರುವಿಕ್ಸ್ ಆರ್ಡರ್ ಮಾಡಿ (₹${activeProduct.price.toLocaleString('en-IN')})`}
              </h3>
              {!activeProduct.inStock && (
                <span className="px-2.5 py-1 rounded-lg bg-red-100 border border-red-300 text-red-800 text-xs font-extrabold uppercase tracking-wide">
                  {lang === 'en' ? 'Out of Stock' : 'ಸ್ಟಾಕ್ ಇಲ್ಲ'}
                </span>
              )}
            </div>

            {!activeProduct.inStock && (
              <div
                role="status"
                className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-300 bg-red-50 px-3.5 py-3 text-xs font-semibold text-red-900"
              >
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  {lang === 'en'
                    ? `${activeProductLabel} is currently Out of Stock. WhatsApp ordering is temporarily disabled until stock resumes.`
                    : `${activeProductLabel} ಪ್ರಸ್ತುತ ಸ್ಟಾಕ್ ಇಲ್ಲ. ಸ್ಟಾಕ್ ಲಭ್ಯವಾಗುವವರೆಗೆ WhatsApp ಆರ್ಡರ್ ತಾತ್ಕಾಲಿಕವಾಗಿ ನಿಲ್ಲಿಸಲಾಗಿದೆ.`}
                </p>
              </div>
            )}

            {!ordPayload ? (
              <form onSubmit={handleOrderSubmit} className="space-y-4" noValidate>
                {/* Product Selector when multiple products exist in ERP */}
                {products.length > 1 && (
                  <div>
                    <label htmlFor="ord-product-select" className="block text-xs font-bold text-[#0a192f] mb-1.5">
                      {lang === 'en' ? 'Select Product Model *' : 'ಉತ್ಪನ್ನದ ಮಾದರಿ ಆಯ್ಕೆಮಾಡಿ *'}
                    </label>
                    <select
                      id="ord-product-select"
                      value={activeProduct.id}
                      onChange={(e) => {
                        onSelectProduct(e.target.value);
                        setOrdError('');
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-[#fdfbf7] text-sm font-semibold text-[#0a192f] focus:outline-none focus:border-[#0a192f]"
                    >
                      {products.map((prod) => (
                        <option key={prod.id} value={prod.id}>
                          {formatProductLabel(prod)} — ₹{prod.price.toLocaleString('en-IN')}
                          {!prod.inStock ? ' (Out of Stock)' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                {/* One-Click Branch Dropdown Selector (unselected by default) */}
                <div ref={dropdownRef} className="relative">
                  <label
                    id="branch-dropdown-label"
                    className="block text-xs font-bold text-[#0a192f] mb-1.5"
                  >
                    {to.branchLabel}
                  </label>

                  <button
                    type="button"
                    aria-haspopup="listbox"
                    aria-expanded={branchDropdownOpen}
                    aria-labelledby="branch-dropdown-label"
                    onClick={() => setBranchDropdownOpen((open) => !open)}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer focus:outline-none focus:ring-2 ${
                      branchMissingError
                        ? 'border-red-500 bg-red-50/40 focus:border-red-600 focus:ring-red-500/20'
                        : selectedBranch
                          ? 'border-[#0a192f] bg-[#fdfbf7] focus:ring-[#0a192f]/15'
                          : 'border-slate-300 bg-white hover:border-[#0a192f]/60 focus:border-[#0a192f] focus:ring-[#0a192f]/15'
                    }`}
                  >
                    {selectedBranch ? (
                      <span className="flex items-center gap-2 min-w-0">
                        <MapPin className="w-4 h-4 text-[#b45309] shrink-0" />
                        <span className="text-sm font-bold text-[#0a192f] truncate">
                          {lang === 'en' ? selectedBranch.labelEn : selectedBranch.labelKn}
                        </span>
                        <span className="text-xs font-mono text-slate-500 tabular-nums shrink-0">
                          ({selectedBranch.phoneIntl})
                        </span>
                      </span>
                    ) : (
                      <span className="text-sm text-slate-400">
                        {to.branchPlaceholder}
                      </span>
                    )}
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-150 ${
                        branchDropdownOpen ? 'rotate-180 text-[#0a192f]' : ''
                      }`}
                    />
                  </button>

                  {branchDropdownOpen && (
                    <div
                      role="listbox"
                      aria-labelledby="branch-dropdown-label"
                      className="absolute left-0 right-0 mt-1.5 z-30 bg-white border border-[#e6d5b8] rounded-xl shadow-lg overflow-hidden divide-y divide-slate-100"
                    >
                      {ORDER_BRANCHES.map((branch) => {
                        const isSelected = selectedBranchId === branch.id;
                        return (
                          <button
                            key={branch.id}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => handleSelectBranch(branch.id)}
                            className={`w-full px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[#0a192f] text-white'
                                : 'bg-white text-[#0a192f] hover:bg-[#fdfbf7]'
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-bold truncate">
                                {lang === 'en' ? branch.labelEn : branch.labelKn}
                              </p>
                              <p
                                className={`text-xs mt-0.5 ${
                                  isSelected ? 'text-[#f3e5ab]' : 'text-slate-500'
                                }`}
                              >
                                {lang === 'en' ? branch.deskEn : branch.deskKn}
                              </p>
                            </div>
                            <span
                              className={`text-xs font-mono font-semibold tabular-nums shrink-0 ${
                                isSelected ? 'text-[#d4af37]' : 'text-slate-600'
                              }`}
                            >
                              {branch.phoneIntl}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {selectedBranch && (
                    <p className="text-xs text-[#059669] font-semibold mt-1.5 tabular-nums">
                      {to.branchRoutingNote}{' '}
                      {lang === 'en' ? selectedBranch.deskEn : selectedBranch.deskKn} (
                      {selectedBranch.phoneIntl})
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="ord-name" className="block text-xs font-bold text-[#0a192f] mb-1.5">
                    {to.nameLabel}
                  </label>
                  <input
                    id="ord-name"
                    type="text"
                    value={ordName}
                    onChange={(e) => setOrdName(e.target.value)}
                    placeholder={to.namePlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0a192f] focus:ring-2 focus:ring-[#0a192f]/15"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="ord-phone" className="block text-xs font-bold text-[#0a192f] mb-1.5">
                      {to.phoneLabel}
                    </label>
                    <input
                      id="ord-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={ordPhone}
                      onChange={(e) => setOrdPhone(e.target.value.replace(/[^\d]/g, ''))}
                      placeholder={to.phonePlaceholder}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0a192f] focus:ring-2 focus:ring-[#0a192f]/15"
                    />
                  </div>

                  <div>
                    <span className="block text-xs font-bold text-[#0a192f] mb-1.5">
                      {to.qtyLabel}
                    </span>
                    <div className="flex items-center justify-between border border-slate-300 rounded-xl px-2 py-1.5 bg-[#fdfbf7]">
                      <button
                        type="button"
                        onClick={() => setOrdQty((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-[#0a192f] hover:bg-slate-200 transition-colors cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="font-mono font-bold text-sm text-[#0a192f] tabular-nums">
                        {ordQty}
                      </span>
                      <button
                        type="button"
                        onClick={() => setOrdQty((q) => Math.min(20, q + 1))}
                        aria-label="Increase quantity"
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-[#0a192f] hover:bg-slate-200 transition-colors cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="ord-address" className="block text-xs font-bold text-[#0a192f] mb-1.5">
                    {to.addressLabel}
                  </label>
                  <textarea
                    id="ord-address"
                    rows={2}
                    value={ordAddress}
                    onChange={(e) => setOrdAddress(e.target.value)}
                    placeholder={to.addressPlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0a192f] focus:ring-2 focus:ring-[#0a192f]/15"
                  />
                </div>

                <div>
                  <label htmlFor="ord-ref" className="block text-xs font-bold text-[#0a192f] mb-1.5">
                    {to.refLabel}
                  </label>
                  <input
                    id="ord-ref"
                    type="text"
                    value={ordRefCode}
                    onChange={(e) => setOrdRefCode(e.target.value.toUpperCase())}
                    placeholder={to.refPlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0a192f] focus:ring-2 focus:ring-[#0a192f]/15"
                  />
                </div>

                <div className="flex items-center justify-between pt-2 pb-1 border-t border-slate-200">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">{to.totalLabel}</p>
                    <p className="text-xs font-semibold text-[#059669]">{to.freeDelivery}</p>
                  </div>
                  <p className="text-2xl font-extrabold text-[#0a192f] tabular-nums">
                    ₹{totalAmount}
                  </p>
                </div>

                {ordError && (
                  <p
                    role="alert"
                    className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
                  >
                    {ordError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={!activeProduct.inStock}
                  className={`w-full py-3.5 px-5 rounded-xl font-bold text-sm sm:text-base shadow-sm transition-colors ${
                    activeProduct.inStock
                      ? 'bg-[#059669] hover:bg-[#047857] text-white cursor-pointer'
                      : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {activeProduct.inStock
                    ? to.submitBtn
                    : lang === 'en'
                      ? 'Out of Stock — Ordering Disabled'
                      : 'ಸ್ಟಾಕ್ ಇಲ್ಲ — ಆರ್ಡರ್ ತಾತ್ಕಾಲಿಕವಾಗಿ ನಿಲ್ಲಿಸಲಾಗಿದೆ'}
                </button>
              </form>
            ) : (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 space-y-4">
                <div>
                  <h4 className="text-base font-bold text-emerald-950">{to.readyTitle}</h4>
                  <p className="text-xs text-emerald-800 mt-1">
                    {to.readySubPrefix}{' '}
                    <strong className="font-bold">
                      {ordPayload.branchLabel} ({ordPayload.phoneIntl})
                    </strong>
                    :
                  </p>
                </div>
                <pre className="bg-white border border-emerald-200 rounded-xl p-3.5 text-xs font-mono text-slate-800 whitespace-pre-wrap leading-relaxed">
                  {ordPayload.message}
                </pre>
                <div className="flex flex-wrap gap-2.5">
                  <a
                    href={`https://wa.me/${ordPayload.waNumber}?text=${encodeURIComponent(ordPayload.message)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-sm transition-colors whitespace-nowrap"
                  >
                    <ExternalLink className="w-4 h-4" />
                    {to.sendWaBtn}
                  </a>
                  <button
                    type="button"
                    onClick={() => copyText(ordPayload.message, setOrdCopied)}
                    className="inline-flex items-center gap-1.5 py-3 px-4 rounded-xl bg-white border border-emerald-300 text-emerald-900 hover:bg-emerald-100 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {ordCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {ordCopied ? to.copiedMsg : to.copyMsgBtn}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setOrdPayload(null)}
                  className="text-xs font-semibold text-slate-600 hover:text-[#0a192f] underline underline-offset-4 cursor-pointer"
                >
                  {to.editBtn}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 1-Year Product Warranty Registration Form (Strictly Mysuru Head Office +91 6363394224) */}
        <div
          id="warranty"
          className="bg-white border border-[#e6d5b8] rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col justify-between"
        >
          <div>
            <p className="text-xs font-bold tracking-wide text-[#059669] mb-1">
              {tw.kicker}
            </p>
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#0a192f] mb-4 flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-[#d4af37] shrink-0" />
              <span>{tw.title}</span>
            </h3>

            {/* Clear Warranty Coverage Note */}
            <div className="mb-5 bg-[#fdfbf7] border border-[#e6d5b8] rounded-xl p-3.5 text-xs leading-relaxed">
              <p className="font-bold text-[#0a192f]">{tw.coverageNote}</p>
            </div>

            {!warMessage ? (
              <form onSubmit={handleWarrantySubmit} className="space-y-4" noValidate>
                <div>
                  <label htmlFor="war-name" className="block text-xs font-bold text-[#0a192f] mb-1.5">
                    {tw.nameLabel}
                  </label>
                  <input
                    id="war-name"
                    type="text"
                    value={warName}
                    onChange={(e) => setWarName(e.target.value)}
                    placeholder={tw.namePlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0a192f] focus:ring-2 focus:ring-[#0a192f]/15"
                  />
                </div>

                <div>
                  <label htmlFor="war-phone" className="block text-xs font-bold text-[#0a192f] mb-1.5">
                    {tw.phoneLabel}
                  </label>
                  <input
                    id="war-phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={warPhone}
                    onChange={(e) => setWarPhone(e.target.value.replace(/[^\d]/g, ''))}
                    placeholder={tw.phonePlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0a192f] focus:ring-2 focus:ring-[#0a192f]/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="war-serial"
                    className={`block text-xs font-bold mb-1.5 ${
                      warDuplicateError ? 'text-red-700' : 'text-[#0a192f]'
                    }`}
                  >
                    {tw.serialLabel}
                  </label>
                  <input
                    id="war-serial"
                    type="text"
                    aria-invalid={warDuplicateError}
                    value={warSerial}
                    onChange={(e) => {
                      setWarSerial(e.target.value.toUpperCase());
                      if (warDuplicateError) {
                        setWarDuplicateError(false);
                        setWarError('');
                      }
                    }}
                    placeholder={tw.serialPlaceholder}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                      warDuplicateError
                        ? 'border-red-500 bg-red-50/50 focus:border-red-600 focus:ring-red-500/20'
                        : 'border-slate-300 focus:border-[#0a192f] focus:ring-[#0a192f]/15'
                    }`}
                  />
                </div>

                <div>
                  <label
                    htmlFor="war-city-date"
                    className="block text-xs font-bold text-[#0a192f] mb-1.5"
                  >
                    {tw.cityDateLabel}
                  </label>
                  <input
                    id="war-city-date"
                    type="text"
                    value={warCityDate}
                    onChange={(e) => setWarCityDate(e.target.value)}
                    placeholder={tw.cityDatePlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0a192f] focus:ring-2 focus:ring-[#0a192f]/15"
                  />
                </div>

                {warError && (
                  <div
                    role="alert"
                    className={`flex items-start gap-2.5 text-xs font-semibold rounded-xl px-3.5 py-3 border ${
                      warDuplicateError
                        ? 'text-red-900 bg-red-50 border-red-400'
                        : 'text-red-700 bg-red-50 border-red-200'
                    }`}
                  >
                    <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">{warError}</p>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3.5 px-5 rounded-xl bg-[#0a192f] hover:bg-[#112240] text-[#f3e5ab] border border-[#d4af37] font-bold text-sm sm:text-base transition-colors cursor-pointer"
                >
                  {tw.submitBtn}
                </button>
              </form>
            ) : (
              <div className="bg-[#fdfbf7] border border-[#d4af37] rounded-2xl p-5 space-y-4">
                <div>
                  <h4 className="text-base font-bold text-[#0a192f]">{tw.readyTitle}</h4>
                  <p className="text-xs text-slate-600 mt-1">{tw.readySub}</p>
                </div>
                <pre className="bg-white border border-[#e6d5b8] rounded-xl p-3.5 text-xs font-mono text-slate-800 whitespace-pre-wrap leading-relaxed">
                  {warMessage}
                </pre>
                <div className="flex flex-wrap gap-2.5">
                  <a
                    href={`https://wa.me/${COMPANY_WA}?text=${encodeURIComponent(warMessage)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#0a192f] hover:bg-[#112240] text-[#f3e5ab] border border-[#d4af37] font-bold text-sm transition-colors whitespace-nowrap"
                  >
                    <ExternalLink className="w-4 h-4" />
                    {tw.sendWaBtn}
                  </a>
                  <button
                    type="button"
                    onClick={() => copyText(warMessage, setWarCopied)}
                    className="inline-flex items-center gap-1.5 py-3 px-4 rounded-xl bg-white border border-[#e6d5b8] text-[#0a192f] hover:bg-amber-50 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {warCopied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                    {warCopied ? tw.copiedMsg : tw.copyMsgBtn}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setWarMessage(null)}
                  className="text-xs font-semibold text-slate-600 hover:text-[#0a192f] underline underline-offset-4 cursor-pointer"
                >
                  {tw.editBtn}
                </button>
              </div>
            )}
          </div>

          <div className="mt-5 pt-4 border-t border-slate-200 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
            <MessageCircle className="w-3.5 h-3.5 text-[#059669] shrink-0" />
            <span className="font-semibold text-[#0a192f]">{tw.helpLabel}</span>
            <span className="inline-flex flex-wrap items-center gap-x-1.5 font-mono tabular-nums">
              <a
                href={`https://wa.me/${SUPPORT_WA}?text=${encodeURIComponent(
                  'Hello RUVIX Control Systems! I need help with my 1-Year Product Warranty.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#059669] hover:underline underline-offset-2"
              >
                +91 8884044448
              </a>
              <span className="text-slate-400">/</span>
              <a
                href={`https://wa.me/${COMPANY_WA}?text=${encodeURIComponent(
                  'Hello RUVIX Control Systems! I need help with my 1-Year Product Warranty.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#059669] hover:underline underline-offset-2"
              >
                +91 6363394224
              </a>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
