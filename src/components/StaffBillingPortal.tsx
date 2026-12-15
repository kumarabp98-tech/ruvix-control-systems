import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  EyeOff,
  FileText,
  Lock,
  LogOut,
  Minus,
  Package,
  Plus,
  Printer,
  RefreshCw,
} from 'lucide-react';
import { ASSETS, BRANCHES } from '../data/translations';
import {
  deleteErpInvoice,
  extractIsoDateFromDisplay,
  formatProductLabel,
  upsertErpInvoice,
  useErpInvoices,
  useErpProducts,
  type BillingBranch,
  type BillingOrderType,
  type GstMode,
  type SalesInvoiceRecord,
} from '../data/erpStore';
import {
  DEFAULT_MODEL,
  ONLINE_INVOICE_NOTE,
  WARRANTY_REGISTRATION_NOTE,
  WARRANTY_TERMS,
  formatInr,
  formatLiveDateTime,
  generateInvoiceNumber,
  generateInvoicePdf,
  numberToIndianWords,
} from '../utils/invoicePdf';
import { SalesReportTab } from './erp/SalesReportTab';
import { ManageProductsTab } from './erp/ManageProductsTab';

interface StaffBillingPortalProps {
  onBackToSite: () => void;
}

type ErpTab = 'bill' | 'reports' | 'products';

const STAFF_SESSION_KEY = 'ruvix_staff_session';
const EXPECTED_USER_HASH =
  '151dbebdce15cb0b29815b155c1d0bf0d384a7f7b411630a6d876ecaad08bce6';
const EXPECTED_PASS_HASH =
  '1d7bbe5d36083b6df77d2c9251738ad333950e5067c97c9183e60bd1a7bfcefc';

// Pure synchronous UTF-8 SHA-256 (works on HTTP/HTTPS/iframes with zero network calls)
function sha256Hex(message: string): string {
  const bytes = new TextEncoder().encode(message);
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];
  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const w = new Uint32Array(64);
  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 =
        ((w[i - 15] >>> 7) | (w[i - 15] << 25)) ^
        ((w[i - 15] >>> 18) | (w[i - 15] << 14)) ^
        (w[i - 15] >>> 3);
      const s1 =
        ((w[i - 2] >>> 17) | (w[i - 2] << 15)) ^
        ((w[i - 2] >>> 19) | (w[i - 2] << 13)) ^
        (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i++) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((n) => n.toString(16).padStart(8, '0'))
    .join('');
}

function readSavedStaffSession(): string | null {
  try {
    return sessionStorage.getItem(STAFF_SESSION_KEY);
  } catch {
    return null;
  }
}

export function StaffBillingPortal({ onBackToSite }: StaffBillingPortalProps) {
  // Pure client-side session persisted in sessionStorage so staff stay signed in while billing
  const [staffUser, setStaffUser] = useState<string | null>(() => readSavedStaffSession());
  const [activeTab, setActiveTab] = useState<ErpTab>('bill');

  // Shared ERP products & invoices (synced via localStorage + custom event)
  const [products, setProducts] = useErpProducts();
  const [invoices, setInvoices] = useErpInvoices();

  // Login form state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Billing dashboard state
  const [gstMode, setGstMode] = useState<GstMode>('with_gst');
  const [gstin, setGstin] = useState('29XXXXX0000X1Z5');
  const [orderType, setOrderType] = useState<BillingOrderType>('Online Order');
  const [branch, setBranch] = useState<BillingBranch>('Mysuru');
  const [invoiceNumber, setInvoiceNumber] = useState<string>(() => generateInvoiceNumber());
  const [invoiceDateTime, setInvoiceDateTime] = useState<string>(() => formatLiveDateTime());
  const [isDateTimeManual, setIsDateTimeManual] = useState<boolean>(false);
  const [customerName, setCustomerName] = useState('');
  const [customerMobile, setCustomerMobile] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');

  const [selectedProductId, setSelectedProductId] = useState<string>(
    () => products[0]?.id ?? 'custom'
  );
  const [productModel, setProductModel] = useState<string>(() =>
    products[0] ? formatProductLabel(products[0]) : DEFAULT_MODEL
  );
  const [serialNumber, setSerialNumber] = useState('');
  const [quantityInput, setQuantityInput] = useState<string>('1');
  const [unitPriceInput, setUnitPriceInput] = useState<string>(() =>
    String(products[0]?.price ?? 5605)
  );
  const [isSavingPdf, setIsSavingPdf] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string>('');

  // Keep invoice Date & Time live automatically unless staff manually edited it
  useEffect(() => {
    if (isDateTimeManual) return;
    const timer = window.setInterval(() => {
      setInvoiceDateTime(formatLiveDateTime());
    }, 15000);
    return () => window.clearInterval(timer);
  }, [isDateTimeManual]);

  // Keep selected billing product synced whenever staff edits price/details in Tab 3
  useEffect(() => {
    if (selectedProductId === 'custom') return;
    const match = products.find((p) => p.id === selectedProductId);
    if (match) {
      setProductModel(formatProductLabel(match));
      setUnitPriceInput(String(match.price));
    } else if (products.length > 0) {
      setSelectedProductId(products[0].id);
      setProductModel(formatProductLabel(products[0]));
      setUnitPriceInput(String(products[0].price));
    }
  }, [products, selectedProductId]);

  const parsedQty = quantityInput.trim() === '' ? 0 : parseInt(quantityInput, 10);
  const safeQty = Number.isFinite(parsedQty) && parsedQty >= 0 ? parsedQty : 0;
  const parsedPrice = unitPriceInput.trim() === '' ? 0 : parseFloat(unitPriceInput);
  const safePrice = Number.isFinite(parsedPrice) && parsedPrice >= 0 ? parsedPrice : 0;
  const subtotal = safeQty * safePrice;
  const cgst = gstMode === 'with_gst' ? +(subtotal * 0.09).toFixed(2) : 0;
  const sgst = gstMode === 'with_gst' ? +(subtotal * 0.09).toFixed(2) : 0;
  const grandTotal = gstMode === 'with_gst' ? +(subtotal + cgst + sgst).toFixed(2) : subtotal;

  const branchInfo = BRANCHES.find((b) => b.cityEn === branch) ?? BRANCHES[0];

  function handleSelectBillingProduct(productId: string) {
    setSelectedProductId(productId);
    if (productId === 'custom') return;
    const found = products.find((p) => p.id === productId);
    if (found) {
      setProductModel(formatProductLabel(found));
      setUnitPriceInput(String(found.price));
    }
  }

  function recordCurrentBillToReport(effectiveDateTime: string) {
    const invNo = invoiceNumber.trim() || generateInvoiceNumber();
    if (!invoiceNumber.trim()) {
      setInvoiceNumber(invNo);
    }

    const record: SalesInvoiceRecord = {
      id: `inv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      invoiceNumber: invNo,
      dateTime: effectiveDateTime,
      isoDate: extractIsoDateFromDisplay(effectiveDateTime),
      customerName: customerName.trim() || 'Walk-in / Direct Customer',
      customerMobile: customerMobile.trim(),
      customerAddress: customerAddress.trim(),
      orderType,
      branch,
      productModel: productModel.trim() || DEFAULT_MODEL,
      serialNumber: serialNumber.trim().toUpperCase(),
      quantity: safeQty,
      unitPrice: safePrice,
      gstMode,
      gstin: gstin.trim().toUpperCase(),
      subtotal,
      cgst,
      sgst,
      totalAmount: grandTotal,
      createdAt: new Date().toISOString(),
    };

    const nextInvoices = upsertErpInvoice(record);
    setInvoices(nextInvoices);
    setSavedNotice(`Invoice ${invNo} saved to Sales Report.`);
  }

  function handleStartNewBill() {
    setInvoiceNumber(generateInvoiceNumber());
    setInvoiceDateTime(formatLiveDateTime());
    setIsDateTimeManual(false);
    setCustomerName('');
    setCustomerMobile('');
    setCustomerAddress('');
    setSerialNumber('');
    setQuantityInput('1');
    setSavedNotice('');
  }

  function handleLoginSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmedUser = username.trim();
    if (!trimmedUser || !password) {
      setLoginError('Please enter both Username and Password.');
      return;
    }

    const userValid = sha256Hex(`ruvix_u_v1:${trimmedUser}`) === EXPECTED_USER_HASH;
    const passValid = sha256Hex(`ruvix_p_v1:${password}`) === EXPECTED_PASS_HASH;

    if (!userValid || !passValid) {
      setLoginError('Invalid username or password. Please check your credentials and try again.');
      return;
    }

    try {
      sessionStorage.setItem(STAFF_SESSION_KEY, trimmedUser);
    } catch {
      // Ignore storage errors in restricted private browsing modes
    }
    setStaffUser(trimmedUser);
    setPassword('');
    setLoginError('');
  }

  function handleLogout() {
    try {
      sessionStorage.removeItem(STAFF_SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
    setStaffUser(null);
    setUsername('');
    setPassword('');
    setLoginError('');
  }

  function handlePrint() {
    const effectiveDateTime = isDateTimeManual ? invoiceDateTime.trim() : formatLiveDateTime();
    if (!isDateTimeManual) {
      setInvoiceDateTime(effectiveDateTime);
    }
    recordCurrentBillToReport(effectiveDateTime);
    window.print();
  }

  async function handleSavePdf() {
    setIsSavingPdf(true);
    try {
      const effectiveDateTime = isDateTimeManual ? invoiceDateTime.trim() : formatLiveDateTime();
      if (!isDateTimeManual) {
        setInvoiceDateTime(effectiveDateTime);
      }

      recordCurrentBillToReport(effectiveDateTime);

      await generateInvoicePdf({
        invoiceNumber,
        dateTime: effectiveDateTime,
        gstMode,
        gstin,
        orderType,
        branch,
        customerName,
        customerMobile,
        customerAddress,
        productModel,
        serialNumber,
        quantity: safeQty,
        unitPrice: safePrice,
        subtotal,
        cgst,
        sgst,
        grandTotal,
      });
    } finally {
      setIsSavingPdf(false);
    }
  }

  function handleDeleteInvoice(invoiceId: string) {
    const next = deleteErpInvoice(invoiceId);
    setInvoices(next);
  }

  // LOGIN GATE
  if (!staffUser) {
    return (
      <div className="min-h-screen bg-[#0a192f] text-white flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-[#112240] border-2 border-[#d4af37]/70 rounded-3xl p-7 sm:p-8 shadow-2xl">
          <div className="flex flex-col items-center text-center mb-6">
            <div className="inline-flex items-center bg-white rounded-2xl px-4 py-2.5 shadow-sm border border-[#d4af37]/60 mb-5">
              <span className="block overflow-hidden aspect-[3.25/1] h-10">
                <img
                  src={ASSETS.brandLogo}
                  alt="RUVIX CONTROL SYSTEMS"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center scale-[1.24]"
                />
              </span>
            </div>
            <div className="inline-flex items-center gap-2 text-[#d4af37] text-xs font-bold tracking-wide mb-1">
              <Lock className="w-3.5 h-3.5" />
              <span>INTERNAL STAFF ERP PORTAL</span>
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              Staff / Admin Login
            </h1>
            <p className="text-xs text-slate-300 mt-1.5">
              Sign in with authorized staff credentials to access billing, sales reports &amp; product stock.
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="staff-username" className="block text-xs font-bold text-[#f3e5ab] mb-1.5">
                Username
              </label>
              <input
                id="staff-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (loginError) setLoginError('');
                }}
                placeholder="Enter staff username"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0a192f] border border-slate-600 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#d4af37] focus:ring-2 focus:ring-[#d4af37]/25"
              />
            </div>

            <div>
              <label htmlFor="staff-password" className="block text-xs font-bold text-[#f3e5ab] mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="staff-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (loginError) setLoginError('');
                  }}
                  placeholder="Enter staff password"
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-[#0a192f] border border-slate-600 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#d4af37] focus:ring-2 focus:ring-[#d4af37]/25"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {loginError && (
              <p
                role="alert"
                className="text-xs font-semibold text-red-200 bg-red-950/70 border border-red-500/60 rounded-xl px-3.5 py-2.5"
              >
                {loginError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 px-5 rounded-xl bg-[#d4af37] hover:bg-[#c59f2c] text-[#0a192f] font-extrabold text-sm transition-colors cursor-pointer"
            >
              Sign In to Staff ERP Dashboard
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-700/70 text-center">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-[#d4af37] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Public Website</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // AUTHENTICATED 3-TAB MINI ERP DASHBOARD
  return (
    <div className="min-h-screen bg-[#f4f1ea] text-[#1e293b] flex flex-col">
      {/* Top Staff Header Bar (Hidden when Printing) */}
      <header className="no-print sticky top-0 z-40 bg-[#0a192f] text-white border-b border-[#d4af37]/40 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-[#d4af37] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Public Site</span>
            </button>
            <div className="h-5 w-px bg-slate-700" aria-hidden="true" />
            <div className="flex items-center gap-2 min-w-0">
              <FileText className="w-4 h-4 text-[#d4af37] shrink-0" />
              <span className="font-bold text-sm sm:text-base text-white truncate">
                RUVIX Staff ERP &amp; Billing Dashboard
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-xs font-mono text-[#f3e5ab]">
              {staffUser}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-red-600/90 hover:bg-red-700 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* 3 Clean ERP Navigation Tabs */}
        <div className="bg-[#112240] border-t border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-2 overflow-x-auto py-2">
            <button
              type="button"
              onClick={() => setActiveTab('bill')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'bill'
                  ? 'bg-[#d4af37] text-[#0a192f] shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span>1. Generate Bill</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('reports')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'reports'
                  ? 'bg-[#d4af37] text-[#0a192f] shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <BarChart3 className="w-4 h-4 shrink-0" />
              <span>2. Sales Report</span>
              <span
                className={`ml-0.5 px-1.5 py-0.5 rounded-md font-mono text-[11px] tabular-nums ${
                  activeTab === 'reports'
                    ? 'bg-[#0a192f] text-[#f3e5ab]'
                    : 'bg-slate-800 text-slate-300'
                }`}
              >
                {invoices.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('products')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'products'
                  ? 'bg-[#d4af37] text-[#0a192f] shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <Package className="w-4 h-4 shrink-0" />
              <span>3. Manage Products</span>
              <span
                className={`ml-0.5 px-1.5 py-0.5 rounded-md font-mono text-[11px] tabular-nums ${
                  activeTab === 'products'
                    ? 'bg-[#0a192f] text-[#f3e5ab]'
                    : 'bg-slate-800 text-slate-300'
                }`}
              >
                {products.length}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'bill' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* LEFT COLUMN: Billing Input Controls (Hidden in Print) */}
            <section className="no-print xl:col-span-5 bg-white border border-[#e6d5b8] rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <h2 className="text-base font-extrabold text-[#0a192f]">Invoice Details</h2>
                <button
                  type="button"
                  onClick={handleStartNewBill}
                  className="text-xs font-bold text-[#0284c7] hover:text-[#0a192f] cursor-pointer"
                >
                  + New Bill
                </button>
              </div>

              {/* GST Option Toggle (2 Options) */}
              <div>
                <span className="block text-xs font-bold text-[#0a192f] mb-2">
                  Billing Type (GST Option)
                </span>
                <div className="grid grid-cols-2 gap-2 p-1 bg-[#fdfbf7] border border-[#e6d5b8] rounded-xl">
                  <button
                    type="button"
                    onClick={() => setGstMode('with_gst')}
                    className={`py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      gstMode === 'with_gst'
                        ? 'bg-[#0a192f] text-[#f3e5ab] shadow-sm'
                        : 'text-slate-600 hover:text-[#0a192f]'
                    }`}
                  >
                    With GST Bill (18%)
                  </button>
                  <button
                    type="button"
                    onClick={() => setGstMode('without_gst')}
                    className={`py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      gstMode === 'without_gst'
                        ? 'bg-[#0a192f] text-[#f3e5ab] shadow-sm'
                        : 'text-slate-600 hover:text-[#0a192f]'
                    }`}
                  >
                    Without GST Bill
                  </button>
                </div>
              </div>

              {/* Editable GSTIN Field */}
              <div>
                <label htmlFor="bill-gstin" className="block text-xs font-bold text-[#0a192f] mb-1">
                  Company GSTIN {gstMode === 'without_gst' && '(Hidden on Non-GST Bill)'}
                </label>
                <input
                  id="bill-gstin"
                  type="text"
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value.toUpperCase())}
                  placeholder="e.g. 29XXXXX0000X1Z5"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono text-slate-900 focus:outline-none focus:border-[#0a192f]"
                />
              </div>

              {/* Order Type & Branch */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="bill-order-type" className="block text-xs font-bold text-[#0a192f] mb-1">
                    Order Type
                  </label>
                  <select
                    id="bill-order-type"
                    value={orderType}
                    onChange={(e) => setOrderType(e.target.value as BillingOrderType)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white text-slate-900 focus:outline-none focus:border-[#0a192f]"
                  >
                    <option value="Online Order">Online Order</option>
                    <option value="Offline Direct Sale">Offline Direct Sale</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="bill-branch" className="block text-xs font-bold text-[#0a192f] mb-1">
                    Branch
                  </label>
                  <select
                    id="bill-branch"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value as BillingBranch)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white text-slate-900 focus:outline-none focus:border-[#0a192f]"
                  >
                    <option value="Mysuru">Mysuru (+91 6363394224)</option>
                    <option value="Hassan">Hassan (+91 9008201036)</option>
                    <option value="Bengaluru">Bengaluru (+91 8884044448)</option>
                  </select>
                </div>
              </div>

              {/* Invoice Number & Live Date & Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="bill-inv-no" className="block text-xs font-bold text-[#0a192f] mb-1">
                    Invoice Number
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      id="bill-inv-no"
                      type="text"
                      value={invoiceNumber}
                      onChange={(e) => setInvoiceNumber(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono text-slate-900 focus:outline-none focus:border-[#0a192f]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setInvoiceNumber(generateInvoiceNumber());
                        setSavedNotice('');
                      }}
                      title="Generate new invoice number"
                      aria-label="Generate new invoice number"
                      className="px-2.5 rounded-xl border border-slate-300 bg-[#fdfbf7] hover:bg-slate-100 text-slate-700 cursor-pointer shrink-0"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="bill-date" className="block text-xs font-bold text-[#0a192f] mb-1">
                    Date &amp; Time{' '}
                    {!isDateTimeManual && (
                      <span className="font-normal text-emerald-700">(Live)</span>
                    )}
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      id="bill-date"
                      type="text"
                      value={invoiceDateTime}
                      onChange={(e) => {
                        setInvoiceDateTime(e.target.value);
                        setIsDateTimeManual(true);
                      }}
                      placeholder="DD/MM/YYYY, hh:mm AM/PM"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm font-mono text-slate-900 focus:outline-none focus:border-[#0a192f]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setInvoiceDateTime(formatLiveDateTime());
                        setIsDateTimeManual(false);
                      }}
                      title="Reset to current live date & time"
                      aria-label="Reset to current live date & time"
                      className="px-2.5 rounded-xl border border-slate-300 bg-[#fdfbf7] hover:bg-slate-100 text-slate-700 cursor-pointer shrink-0"
                    >
                      <Clock className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Customer Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="bill-cust-name" className="block text-xs font-bold text-[#0a192f] mb-1">
                    Customer Name
                  </label>
                  <input
                    id="bill-cust-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Manjunath S."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#0a192f]"
                  />
                </div>

                <div>
                  <label htmlFor="bill-cust-mobile" className="block text-xs font-bold text-[#0a192f] mb-1">
                    Mobile Number
                  </label>
                  <input
                    id="bill-cust-mobile"
                    type="tel"
                    inputMode="numeric"
                    maxLength={15}
                    value={customerMobile}
                    onChange={(e) => setCustomerMobile(e.target.value.replace(/[^\d+\s-]/g, ''))}
                    placeholder="e.g. 9876543210"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono text-slate-900 focus:outline-none focus:border-[#0a192f]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="bill-cust-address" className="block text-xs font-bold text-[#0a192f] mb-1">
                  Customer Address
                </label>
                <textarea
                  id="bill-cust-address"
                  rows={2}
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  placeholder="House No, Street, Area, City, Pincode"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#0a192f]"
                />
              </div>

              {/* Dynamic Product Dropdown Synced from Manage Products */}
              <div>
                <label htmlFor="bill-product-select" className="block text-xs font-bold text-[#0a192f] mb-1">
                  Select Product (Synced from Manage Products)
                </label>
                <select
                  id="bill-product-select"
                  value={selectedProductId}
                  onChange={(e) => handleSelectBillingProduct(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-[#fdfbf7] font-semibold text-[#0a192f] focus:outline-none focus:border-[#0a192f]"
                >
                  {products.map((prod) => (
                    <option key={prod.id} value={prod.id}>
                      {formatProductLabel(prod)} — ₹{prod.price.toLocaleString('en-IN')}
                      {!prod.inStock ? ' [Out of Stock]' : ''}
                    </option>
                  ))}
                  <option value="custom">Custom / Manual Entry...</option>
                </select>
              </div>

              {/* Editable Product Model Name */}
              <div>
                <label htmlFor="bill-model" className="block text-xs font-bold text-[#0a192f] mb-1">
                  Product Model Name (Shown on Bill)
                </label>
                <input
                  id="bill-model"
                  type="text"
                  value={productModel}
                  onChange={(e) => {
                    setProductModel(e.target.value);
                    setSelectedProductId('custom');
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#0a192f]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label htmlFor="bill-serial" className="block text-xs font-bold text-[#0a192f] mb-1">
                    Serial Number
                  </label>
                  <input
                    id="bill-serial"
                    type="text"
                    value={serialNumber}
                    onChange={(e) => setSerialNumber(e.target.value.toUpperCase())}
                    placeholder="e.g. RVX20035"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono text-slate-900 focus:outline-none focus:border-[#0a192f]"
                  />
                </div>

                <div>
                  <label htmlFor="bill-qty" className="block text-xs font-bold text-[#0a192f] mb-1">
                    Quantity
                  </label>
                  <div className="flex items-stretch">
                    <button
                      type="button"
                      onClick={() => setQuantityInput(String(Math.max(0, safeQty - 1)))}
                      disabled={safeQty <= 0}
                      aria-label="Decrease quantity"
                      className="w-8 flex items-center justify-center rounded-l-xl border border-r-0 border-slate-300 bg-[#fdfbf7] hover:bg-slate-100 disabled:opacity-40 text-slate-700 cursor-pointer shrink-0"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <input
                      id="bill-qty"
                      type="text"
                      inputMode="numeric"
                      value={quantityInput}
                      onChange={(e) => {
                        const cleaned = e.target.value.replace(/[^\d]/g, '').slice(0, 4);
                        setQuantityInput(cleaned);
                      }}
                      placeholder="0"
                      className="w-full min-w-0 px-2 py-2 border border-slate-300 text-sm text-center font-mono text-slate-900 focus:outline-none focus:border-[#0a192f] focus:z-10"
                    />
                    <button
                      type="button"
                      onClick={() => setQuantityInput(String(Math.min(9999, safeQty + 1)))}
                      aria-label="Increase quantity"
                      className="w-8 flex items-center justify-center rounded-r-xl border border-l-0 border-slate-300 bg-[#fdfbf7] hover:bg-slate-100 text-slate-700 cursor-pointer shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="bill-price" className="block text-xs font-bold text-[#0a192f] mb-1">
                    Unit Price (₹)
                  </label>
                  <input
                    id="bill-price"
                    type="text"
                    inputMode="decimal"
                    value={unitPriceInput}
                    onChange={(e) => {
                      const cleaned = e.target.value.replace(/[^\d.]/g, '');
                      const parts = cleaned.split('.');
                      const normalized =
                        parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : cleaned;
                      setUnitPriceInput(normalized);
                    }}
                    placeholder="0"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono text-slate-900 focus:outline-none focus:border-[#0a192f]"
                  />
                </div>
              </div>

              {savedNotice && (
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{savedNotice}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('reports')}
                    className="text-emerald-800 underline underline-offset-2 font-bold cursor-pointer"
                  >
                    View Report
                  </button>
                </div>
              )}

              {/* Print & Save PDF Action Buttons (Both auto-save to Sales Report) */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#0a192f] hover:bg-[#112240] text-[#f3e5ab] border border-[#d4af37] font-bold text-sm transition-colors cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Take Print</span>
                </button>

                <button
                  type="button"
                  disabled={isSavingPdf}
                  onClick={handleSavePdf}
                  className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#059669] hover:bg-[#047857] disabled:opacity-60 text-white font-bold text-sm transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>{isSavingPdf ? 'Saving...' : 'Save PDF'}</span>
                </button>
              </div>
              <p className="text-[11px] text-slate-500 text-center">
                Clicking <strong>Take Print</strong> or <strong>Save PDF</strong> automatically logs this invoice into your Sales Report.
              </p>
            </section>

            {/* RIGHT COLUMN: Live Printable A4 Invoice Preview */}
            <section className="xl:col-span-7">
              <div
                id="ruvix-invoice-sheet"
                className="bg-white border border-slate-300 rounded-2xl shadow-md p-6 sm:p-9 text-slate-900"
              >
                {/* Top Navy + Gold Brand Strip */}
                <div className="h-2 bg-[#0a192f] rounded-t-sm" />
                <div className="h-1 bg-[#d4af37] mb-6" />

                {/* Company Header */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200">
                  <div>
                    <div className="inline-flex items-center mb-2">
                      <span className="block overflow-hidden aspect-[3.25/1] h-12 sm:h-14">
                        <img
                          src={ASSETS.brandLogo}
                          alt="RUVIX CONTROL SYSTEMS"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-center scale-[1.24]"
                        />
                      </span>
                    </div>
                    <p className="text-xs italic text-slate-600">
                      Precision in Every Drop, Trust in Every Control.
                    </p>
                    <p className="text-[11px] text-slate-600 mt-1.5 tabular-nums">
                      Mysuru: +91 6363394224 · Hassan: +91 9008201036 · Bengaluru: +91 8884044448
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Head Office &amp; Manufacturing: Mysuru, Karnataka · Email: ruvixcontrolsystems@gmail.com
                    </p>
                  </div>

                  <div className="sm:text-right shrink-0">
                    <h2 className="text-lg sm:text-xl font-extrabold text-[#0a192f] tracking-tight">
                      {gstMode === 'with_gst' ? 'TAX INVOICE' : 'INVOICE / BILL OF SUPPLY'}
                    </h2>
                    <p className="text-xs font-mono text-slate-700 mt-1.5 tabular-nums">
                      <span className="font-semibold text-slate-500">Invoice No:</span>{' '}
                      {invoiceNumber || '—'}
                    </p>
                    <p className="text-xs font-mono text-slate-700 mt-0.5 tabular-nums">
                      <span className="font-semibold text-slate-500">Date &amp; Time:</span>{' '}
                      {invoiceDateTime.trim() || '—'}
                    </p>
                    {gstMode === 'with_gst' && (
                      <p className="text-xs font-mono font-bold text-[#0a192f] mt-1 tabular-nums">
                        GSTIN: {gstin.trim() || '—'}
                      </p>
                    )}
                  </div>
                </div>

                {/* Customer & Dispatch Metadata */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 py-5 border-b border-slate-200 text-xs sm:text-sm">
                  <div>
                    <p className="text-[11px] font-bold tracking-wide text-slate-500 uppercase mb-1">
                      Billed To
                    </p>
                    <p className="font-extrabold text-[#0a192f] text-sm sm:text-base">
                      {customerName.trim() || 'Walk-in / Direct Customer'}
                    </p>
                    <p className="text-slate-700 font-mono text-xs mt-1 tabular-nums">
                      Mobile: {customerMobile.trim() || '—'}
                    </p>
                    <p className="text-slate-600 text-xs mt-1 whitespace-pre-line leading-relaxed">
                      {customerAddress.trim() || '—'}
                    </p>
                  </div>

                  <div className="sm:text-right space-y-1 text-xs">
                    <p className="text-[11px] font-bold tracking-wide text-slate-500 uppercase mb-1">
                      Order &amp; Branch Info
                    </p>
                    <p className="text-slate-700">
                      <span className="font-semibold text-slate-500">Order Type:</span>{' '}
                      <span className="font-bold text-[#0a192f]">{orderType}</span>
                    </p>
                    <p className="text-slate-700 tabular-nums">
                      <span className="font-semibold text-slate-500">Branch:</span>{' '}
                      <span className="font-bold text-[#0a192f]">
                        {branch} ({branchInfo.phoneIntl})
                      </span>
                    </p>
                    {serialNumber.trim() && (
                      <p className="text-slate-700 font-mono">
                        <span className="font-semibold text-slate-500">Serial No:</span>{' '}
                        <span className="font-bold text-[#0a192f]">{serialNumber.trim()}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Line Items Table */}
                <div className="py-5">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className="bg-[#0a192f] text-white">
                          <th className="py-2.5 px-3 font-bold w-10">#</th>
                          <th className="py-2.5 px-3 font-bold">Product Description</th>
                          <th className="py-2.5 px-3 font-bold text-right w-16">Qty</th>
                          <th className="py-2.5 px-3 font-bold text-right w-28">Rate (₹)</th>
                          <th className="py-2.5 px-3 font-bold text-right w-28">Amount (₹)</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b border-slate-200 bg-slate-50/70">
                          <td className="py-3.5 px-3 font-mono text-slate-600 align-top">1</td>
                          <td className="py-3.5 px-3 align-top">
                            <p className="font-bold text-[#0a192f]">
                              {productModel.trim() || DEFAULT_MODEL}
                            </p>
                            {serialNumber.trim() && (
                              <p className="text-xs font-mono text-slate-600 mt-1">
                                Serial No: {serialNumber.trim()}
                              </p>
                            )}
                          </td>
                          <td className="py-3.5 px-3 text-right font-mono tabular-nums align-top">
                            {safeQty}
                          </td>
                          <td className="py-3.5 px-3 text-right font-mono tabular-nums align-top">
                            ₹{formatInr(safePrice, gstMode === 'with_gst')}
                          </td>
                          <td className="py-3.5 px-3 text-right font-mono font-bold text-[#0a192f] tabular-nums align-top">
                            ₹{formatInr(subtotal, gstMode === 'with_gst')}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Totals Summary */}
                  <div className="mt-5 flex justify-end">
                    <div className="w-full sm:w-80 space-y-2 text-xs sm:text-sm">
                      {gstMode === 'with_gst' ? (
                        <>
                          <div className="flex items-center justify-between text-slate-600">
                            <span>Taxable Subtotal</span>
                            <span className="font-mono tabular-nums">
                              ₹{formatInr(subtotal, true)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-slate-600">
                            <span>CGST (9%)</span>
                            <span className="font-mono tabular-nums">
                              ₹{formatInr(cgst, true)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-slate-600">
                            <span>SGST (9%)</span>
                            <span className="font-mono tabular-nums">
                              ₹{formatInr(sgst, true)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between bg-[#0a192f] text-white px-3.5 py-2.5 rounded-lg font-extrabold text-sm">
                            <span>Grand Total (Incl. 18% GST)</span>
                            <span className="font-mono tabular-nums">
                              ₹{formatInr(grandTotal, true)}
                            </span>
                          </div>
                        </>
                      ) : (
                        <div className="flex items-center justify-between bg-[#0a192f] text-white px-3.5 py-2.5 rounded-lg font-extrabold text-sm">
                          <span>Net Payable Amount</span>
                          <span className="font-mono tabular-nums">
                            ₹{formatInr(grandTotal, false)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <p className="text-xs font-semibold text-slate-600 mt-4">
                    Amount in Words:{' '}
                    <span className="text-[#0a192f]">{numberToIndianWords(grandTotal)}</span>
                  </p>
                </div>

                {/* Service Terms & Warranty Registration */}
                <div className="mt-4 bg-[#fdfbf7] border border-[#d4af37] rounded-xl p-4 space-y-2">
                  <p className="text-[11px] font-bold tracking-wide text-[#0a192f] uppercase">
                    Service Terms &amp; Warranty Registration
                  </p>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    <span className="font-bold text-[#0a192f]">Warranty Terms:</span>{' '}
                    {WARRANTY_TERMS}
                  </p>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    <span className="font-bold text-[#0a192f]">Registration Note:</span>{' '}
                    {WARRANTY_REGISTRATION_NOTE}
                  </p>
                </div>

                {/* Conditional Signatures / Digital Invoice Footer */}
                <div className="mt-6 pt-5 border-t border-slate-200">
                  {orderType === 'Offline Direct Sale' ? (
                    <div className="grid grid-cols-2 gap-6 items-end pt-6">
                      <div>
                        <div className="w-40 max-w-full border-b border-slate-400 mb-1.5" />
                        <p className="text-xs font-bold text-[#0a192f]">Customer Signature</p>
                        <p className="text-[11px] text-slate-500">Received in good condition</p>
                      </div>
                      <div className="text-right">
                        <div className="w-48 max-w-full border-b border-slate-400 mb-1.5 ml-auto" />
                        <p className="text-xs font-bold text-[#0a192f]">Authorized Signatory</p>
                        <p className="text-[11px] text-slate-500">(RUVIX CONTROL SYSTEMS)</p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs italic text-slate-600 text-center py-2">
                      {ONLINE_INVOICE_NOTE}
                    </p>
                  )}

                  <p className="text-[11px] text-slate-500 text-center mt-5">
                    Thank you for choosing RUVIX Control Systems — Engineered in Karnataka.
                  </p>
                </div>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'reports' && (
          <SalesReportTab
            invoices={invoices}
            onDeleteInvoice={handleDeleteInvoice}
            onGoToBilling={() => setActiveTab('bill')}
          />
        )}

        {activeTab === 'products' && (
          <ManageProductsTab products={products} onChangeProducts={setProducts} />
        )}
      </main>
    </div>
  );
}
