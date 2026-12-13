import { useEffect, useState, type FormEvent } from 'react';
import { Check, Copy, ExternalLink, MapPin, Minus, Plus, ShieldCheck } from 'lucide-react';
import {
  COMPANY_WA,
  CONTENT,
  ORDER_BRANCHES,
  UNIT_PRICE,
  type Language,
  type OrderBranchId,
} from '../data/translations';

interface OrderAndWarrantySectionProps {
  lang: Language;
  prefilledReferralCode: string;
}

const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
const WEB3FORMS_ACCESS_KEY =
  import.meta.env.VITE_WEB3FORMS_ACCESS_KEY || '65edeef7-5aca-4919-8939-2a68a0a7b997';

const BRANCH_CITY_PREFIXES: Record<OrderBranchId, string> = {
  mysuru: 'Mysuru, ',
  bengaluru: 'Bengaluru, ',
  hassan: 'Hassan, ',
  other: '',
};

const KNOWN_PREFIX_REGEX = /^(Mysuru|Bengaluru|Hassan),\s*/i;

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
}: OrderAndWarrantySectionProps) {
  const to = CONTENT[lang].order;
  const tw = CONTENT[lang].warranty;

  // Order Form State (defaults cleanly to Mysuru Branch with auto-filled city prefix)
  const [selectedBranchId, setSelectedBranchId] = useState<OrderBranchId>('mysuru');
  const [ordName, setOrdName] = useState('');
  const [ordPhone, setOrdPhone] = useState('');
  const [ordAddress, setOrdAddress] = useState('Mysuru, ');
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
  const [warMessage, setWarMessage] = useState<string | null>(null);
  const [warCopied, setWarCopied] = useState(false);

  useEffect(() => {
    if (prefilledReferralCode) {
      setOrdRefCode(prefilledReferralCode);
    }
  }, [prefilledReferralCode]);

  const selectedBranch =
    ORDER_BRANCHES.find((b) => b.id === selectedBranchId) ?? ORDER_BRANCHES[0];
  const totalAmount = (UNIT_PRICE * ordQty).toLocaleString('en-IN');

  function handleSelectBranch(branchId: OrderBranchId) {
    setSelectedBranchId(branchId);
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
    const cleanPhone = ordPhone.replace(/\D/g, '');
    const trimmedAddress = ordAddress.trim();
    if (!ordName.trim() || cleanPhone.length < 10 || !trimmedAddress) {
      setOrdError(to.validationErr);
      return;
    }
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
      quantity: String(ordQty),
      total_price: `₹${totalAmount} (All-Inclusive + Free Delivery)`,
      referral_id: refText,
    });

    const msg = `*NEW ORDER - RUVIX CONTROL SYSTEMS*\n----------------------------------\n*Nearest Branch:* ${selectedBranch.labelEn} (${selectedBranch.phoneIntl})\n*Product:* RUVIX Smart Water Controller (Complete Set)\n*Quantity:* ${ordQty}\n*Final Price:* ₹${totalAmount} (All-Inclusive + Free Delivery)\n*Customer Name:* ${ordName.trim()}\n*Mobile:* ${cleanPhone}\n*Address:* ${trimmedAddress}\n*Referral ID:* ${refText}\n----------------------------------\nPlease confirm my order!`;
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
    if (!warName.trim() || cleanPhone.length < 10 || !warSerial.trim() || !warCityDate.trim()) {
      setWarError(tw.validationErr);
      return;
    }
    setWarError('');
    const formattedSerial = warSerial.trim().toUpperCase();

    // Silent background email backup via Web3Forms
    submitToWeb3Forms({
      subject: `1-Year Warranty Registration - ${formattedSerial} - ${warName.trim()}`,
      form_type: '1-Year Warranty Registration',
      customer_name: warName.trim(),
      mobile: cleanPhone,
      branch: 'Mysuru Head Office (+91 6363394224)',
      serial_number: formattedSerial,
      purchase_date: warCityDate.trim(),
      warranty_terms:
        '1-Year Warranty on Controller Unit & 6-Month Warranty on Float Switches (Manufacturing defects only)',
    });

    const msg = `*1-YEAR WARRANTY REGISTRATION - RUVIX*\n----------------------------------\n*Office:* Mysuru Head Office (+91 6363394224)\n*Buyer Name:* ${warName.trim()}\n*Mobile:* ${cleanPhone}\n*Serial Number:* ${formattedSerial}\n*City & Purchase Date:* ${warCityDate.trim()}\n*Terms:* 1-Year Controller Unit / 6-Month Float Switches (Manufacturing defects only)\n----------------------------------\nPlease activate my Company Warranty!`;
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
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#0a192f] mb-5">
              {to.title}
            </h3>

            {!ordPayload ? (
              <form onSubmit={handleOrderSubmit} className="space-y-4" noValidate>
                {/* Required 4-Branch Selector */}
                <div>
                  <span className="block text-xs font-bold text-[#0a192f] mb-2">
                    {to.branchLabel}
                  </span>
                  <div
                    className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                    role="radiogroup"
                    aria-label={to.branchLabel}
                  >
                    {ORDER_BRANCHES.map((branch) => {
                      const active = selectedBranchId === branch.id;
                      return (
                        <button
                          key={branch.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => handleSelectBranch(branch.id)}
                          className={`text-left px-3.5 py-2.5 rounded-xl border transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a192f] ${
                            active
                              ? 'bg-[#0a192f] border-[#d4af37] text-white shadow-sm'
                              : 'bg-[#fdfbf7] border-slate-300 text-[#0a192f] hover:border-[#d4af37]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs sm:text-sm font-bold leading-snug">
                              {lang === 'en' ? branch.labelEn : branch.labelKn}
                            </span>
                            <MapPin
                              className={`w-3.5 h-3.5 shrink-0 ${
                                active ? 'text-[#d4af37]' : 'text-slate-400'
                              }`}
                            />
                          </div>
                          <p
                            className={`text-[11px] font-mono mt-0.5 tabular-nums ${
                              active ? 'text-[#f3e5ab]' : 'text-slate-500'
                            }`}
                          >
                            {branch.phoneIntl}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                  {selectedBranch && (
                    <p className="text-xs text-[#059669] font-semibold mt-2 tabular-nums">
                      {to.branchRoutingNote}{' '}
                      {lang === 'en' ? selectedBranch.deskEn : selectedBranch.deskKn} ({selectedBranch.phoneIntl})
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
                  <p role="alert" className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {ordError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-3.5 px-5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-sm sm:text-base shadow-sm transition-colors cursor-pointer"
                >
                  {to.submitBtn}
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
        <div id="warranty" className="bg-white border border-[#e6d5b8] rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col justify-between">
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
              <p className="text-slate-600 mt-1 tabular-nums">{tw.routingNote}</p>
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
                  <label htmlFor="war-serial" className="block text-xs font-bold text-[#0a192f] mb-1.5">
                    {tw.serialLabel}
                  </label>
                  <input
                    id="war-serial"
                    type="text"
                    value={warSerial}
                    onChange={(e) => setWarSerial(e.target.value.toUpperCase())}
                    placeholder={tw.serialPlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0a192f] focus:ring-2 focus:ring-[#0a192f]/15"
                  />
                </div>

                <div>
                  <label htmlFor="war-city-date" className="block text-xs font-bold text-[#0a192f] mb-1.5">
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
                  <p role="alert" className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {warError}
                  </p>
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
        </div>
      </div>
    </section>
  );
}
