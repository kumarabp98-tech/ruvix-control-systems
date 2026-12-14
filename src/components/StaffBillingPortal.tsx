import { useEffect, useState, type FormEvent } from 'react';
import { jsPDF } from 'jspdf';
import {
  ArrowLeft,
  Clock,
  Download,
  Eye,
  EyeOff,
  FileText,
  Lock,
  LogOut,
  Minus,
  Plus,
  Printer,
  RefreshCw,
} from 'lucide-react';
import { ASSETS, BRANCHES, UNIT_PRICE } from '../data/translations';

interface StaffBillingPortalProps {
  onBackToSite: () => void;
}

type BillingOrderType = 'Online Order' | 'Offline Direct Sale';
type BillingBranch = 'Mysuru' | 'Hassan' | 'Bengaluru';
type GstMode = 'with_gst' | 'without_gst';

const WARRANTY_TERMS =
  '1-Year Assured Service Warranty on Controller Unit & 6-Month Warranty on Float Switches (Covers manufacturing defects only; physical/burn damage from external short-circuits excluded).';

const WARRANTY_REGISTRATION_NOTE =
  'Please register your product serial number for warranty activation on our website (https://ruvix-control-systems-puce.vercel.app) or via WhatsApp: +91 9008201036 / +91 8884044448 / +91 6363394224.';

const ONLINE_INVOICE_NOTE =
  'This is a computer-generated digital invoice for an online order; no physical signature is required.';

const DEFAULT_MODEL = 'RUVIX Smart Automatic Water Level Controller (RUVIX-AUTO-01)';

function generateInvoiceNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const suffix = String(Math.floor(1000 + Math.random() * 9000));
  return `RVX-${y}${m}${d}-${suffix}`;
}

function formatLiveDateTime(date: Date = new Date()): string {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = date.getFullYear();
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  if (hours === 0) hours = 12;
  const hh = String(hours).padStart(2, '0');
  return `${d}/${m}/${y}, ${hh}:${minutes} ${ampm}`;
}

function formatInr(amount: number, showDecimals: boolean): string {
  return amount.toLocaleString('en-IN', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  });
}

function numberToIndianWords(num: number): string {
  const rounded = Math.round(num);
  if (rounded === 0) return 'Zero Rupees Only';
  if (rounded < 0 || rounded > 999999999) return `Rupees ${rounded.toLocaleString('en-IN')} Only`;

  const ones = [
    '',
    'One',
    'Two',
    'Three',
    'Four',
    'Five',
    'Six',
    'Seven',
    'Eight',
    'Nine',
    'Ten',
    'Eleven',
    'Twelve',
    'Thirteen',
    'Fourteen',
    'Fifteen',
    'Sixteen',
    'Seventeen',
    'Eighteen',
    'Nineteen',
  ];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function twoDigits(n: number): string {
    if (n < 20) return ones[n];
    return `${tens[Math.floor(n / 10)]}${n % 10 ? ` ${ones[n % 10]}` : ''}`;
  }

  function threeDigits(n: number): string {
    const h = Math.floor(n / 100);
    const rem = n % 100;
    return `${h ? `${ones[h]} Hundred` : ''}${h && rem ? ' ' : ''}${rem ? twoDigits(rem) : ''}`;
  }

  const crore = Math.floor(rounded / 10000000);
  const lakh = Math.floor((rounded % 10000000) / 100000);
  const thousand = Math.floor((rounded % 100000) / 1000);
  const rest = rounded % 1000;

  const parts: string[] = [];
  if (crore) parts.push(`${twoDigits(crore)} Crore`);
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
  if (rest) parts.push(threeDigits(rest));

  return `Rupees ${parts.join(' ')} Only`;
}

async function loadCroppedLogoDataUrl(): Promise<string | null> {
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Logo load failed'));
      img.src = ASSETS.brandLogo;
    });

    // Tight crop around the uploaded 2336x1752 RUVIX logo artwork (bbox 1747x540 at 294,610)
    const sx = Math.round(img.naturalWidth * (280 / 2336));
    const sy = Math.round(img.naturalHeight * (595 / 1752));
    const sw = Math.round(img.naturalWidth * (1776 / 2336));
    const sh = Math.round(img.naturalHeight * (570 / 1752));

    const canvas = document.createElement('canvas');
    canvas.width = sw;
    canvas.height = sh;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, sw, sh);
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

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
      const s0 = ((w[i - 15] >>> 7) | (w[i - 15] << 25)) ^ ((w[i - 15] >>> 18) | (w[i - 15] << 14)) ^ (w[i - 15] >>> 3);
      const s1 = ((w[i - 2] >>> 17) | (w[i - 2] << 15)) ^ ((w[i - 2] >>> 19) | (w[i - 2] << 13)) ^ (w[i - 2] >>> 10);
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
  const [productModel, setProductModel] = useState(DEFAULT_MODEL);
  const [serialNumber, setSerialNumber] = useState('');
  const [quantityInput, setQuantityInput] = useState<string>('1');
  const [unitPriceInput, setUnitPriceInput] = useState<string>(String(UNIT_PRICE));
  const [isSavingPdf, setIsSavingPdf] = useState(false);

  // Keep invoice Date & Time live automatically unless staff manually edited it
  useEffect(() => {
    if (isDateTimeManual) return;
    const timer = window.setInterval(() => {
      setInvoiceDateTime(formatLiveDateTime());
    }, 15000);
    return () => window.clearInterval(timer);
  }, [isDateTimeManual]);

  const parsedQty = quantityInput.trim() === '' ? 0 : parseInt(quantityInput, 10);
  const safeQty = Number.isFinite(parsedQty) && parsedQty >= 0 ? parsedQty : 0;
  const parsedPrice = unitPriceInput.trim() === '' ? 0 : parseFloat(unitPriceInput);
  const safePrice = Number.isFinite(parsedPrice) && parsedPrice >= 0 ? parsedPrice : 0;
  const subtotal = safeQty * safePrice;
  const cgst = gstMode === 'with_gst' ? +(subtotal * 0.09).toFixed(2) : 0;
  const sgst = gstMode === 'with_gst' ? +(subtotal * 0.09).toFixed(2) : 0;
  const grandTotal = gstMode === 'with_gst' ? +(subtotal + cgst + sgst).toFixed(2) : subtotal;

  const branchInfo =
    BRANCHES.find((b) => b.cityEn === branch) ?? BRANCHES[0];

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
    if (!isDateTimeManual) {
      setInvoiceDateTime(formatLiveDateTime());
    }
    window.print();
  }

  async function handleSavePdf() {
    setIsSavingPdf(true);
    try {
      const effectiveDateTime = isDateTimeManual ? invoiceDateTime.trim() : formatLiveDateTime();
      if (!isDateTimeManual) {
        setInvoiceDateTime(effectiveDateTime);
      }

      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 14;
      const contentWidth = pageWidth - margin * 2;
      let y = 14;

      // Top gold accent bar
      doc.setFillColor(10, 25, 47);
      doc.rect(margin, y, contentWidth, 2.5, 'F');
      doc.setFillColor(212, 175, 55);
      doc.rect(margin, y + 2.5, contentWidth, 1.2, 'F');
      y += 9;

      // Logo + Company Header
      const logoDataUrl = await loadCroppedLogoDataUrl();
      if (logoDataUrl) {
        doc.addImage(logoDataUrl, 'PNG', margin, y, 56, 18);
      } else {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(16);
        doc.setTextColor(10, 25, 47);
        doc.text('RUVIX CONTROL SYSTEMS', margin, y + 8);
      }

      // Right side document type badge
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(10, 25, 47);
      const docTitle = gstMode === 'with_gst' ? 'TAX INVOICE' : 'INVOICE / BILL OF SUPPLY';
      doc.text(docTitle, pageWidth - margin, y + 6, { align: 'right' });

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(71, 85, 105);
      doc.text(`Invoice No: ${invoiceNumber || '-'}`, pageWidth - margin, y + 12, { align: 'right' });
      doc.text(`Date & Time: ${effectiveDateTime || '-'}`, pageWidth - margin, y + 16.5, {
        align: 'right',
      });
      if (gstMode === 'with_gst' && gstin.trim()) {
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(10, 25, 47);
        doc.text(`GSTIN: ${gstin.trim().toUpperCase()}`, pageWidth - margin, y + 21.5, {
          align: 'right',
        });
      }

      y += 22;
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.5);
      doc.setTextColor(100, 116, 139);
      doc.text('Precision in Every Drop, Trust in Every Control.', margin, y);
      y += 4.5;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text(
        'Branches: Mysuru (+91 6363394224)  |  Hassan (+91 9008201036)  |  Bengaluru (+91 8884044448)',
        margin,
        y
      );
      y += 4;
      doc.text('Email: ruvixcontrolsystems@gmail.com', margin, y);

      y += 5;
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.4);
      doc.line(margin, y, pageWidth - margin, y);
      y += 7;

      // Two-column Customer & Order Info
      const colMid = margin + contentWidth * 0.56;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(10, 25, 47);
      doc.text('BILLED TO:', margin, y);
      doc.text('ORDER & DISPATCH DETAILS:', colMid, y);
      y += 5.5;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text(customerName.trim() || 'Walk-in / Direct Customer', margin, y);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(51, 65, 85);
      doc.text(`Order Type: ${orderType}`, colMid, y);
      y += 5;

      doc.text(`Mobile: ${customerMobile.trim() || '-'}`, margin, y);
      doc.text(`Branch: ${branch} (${branchInfo.phoneIntl})`, colMid, y);
      y += 5;

      const addrLines = doc.splitTextToSize(
        `Address: ${customerAddress.trim() || '-'}`,
        contentWidth * 0.52
      );
      doc.text(addrLines, margin, y);

      if (serialNumber.trim()) {
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(10, 25, 47);
        doc.text(`Product Serial No: ${serialNumber.trim().toUpperCase()}`, colMid, y);
      }

      y += Math.max(addrLines.length * 4.5, 6) + 8;

      // Item Table Header
      doc.setFillColor(10, 25, 47);
      doc.rect(margin, y, contentWidth, 9, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(255, 255, 255);
      doc.text('#', margin + 3, y + 6);
      doc.text('PRODUCT DESCRIPTION & SERIAL', margin + 12, y + 6);
      doc.text('QTY', margin + 114, y + 6, { align: 'right' });
      doc.text('UNIT RATE (Rs.)', margin + 146, y + 6, { align: 'right' });
      doc.text('AMOUNT (Rs.)', pageWidth - margin - 3, y + 6, { align: 'right' });
      y += 9;

      // Item Row
      const descText = `${productModel.trim() || DEFAULT_MODEL}${
        serialNumber.trim() ? `\nSerial Number: ${serialNumber.trim().toUpperCase()}` : ''
      }`;
      const descLines = doc.splitTextToSize(descText, 96);
      const rowHeight = Math.max(descLines.length * 5 + 7, 16);

      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y, contentWidth, rowHeight, 'F');
      doc.setDrawColor(226, 232, 240);
      doc.rect(margin, y, contentWidth, rowHeight, 'S');

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(15, 23, 42);
      doc.text('1', margin + 3, y + 6.5);
      doc.text(descLines, margin + 12, y + 6.5);
      doc.text(String(safeQty), margin + 114, y + 6.5, { align: 'right' });
      doc.text(formatInr(safePrice, gstMode === 'with_gst'), margin + 146, y + 6.5, {
        align: 'right',
      });
      doc.setFont('helvetica', 'bold');
      doc.text(formatInr(subtotal, gstMode === 'with_gst'), pageWidth - margin - 3, y + 6.5, {
        align: 'right',
      });

      y += rowHeight + 8;

      // Totals Block
      const totalsLeft = margin + contentWidth * 0.54;
      const totalsWidth = contentWidth * 0.46;

      if (gstMode === 'with_gst') {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(51, 65, 85);
        doc.text('Taxable Subtotal', totalsLeft, y);
        doc.text(`Rs. ${formatInr(subtotal, true)}`, pageWidth - margin - 3, y, { align: 'right' });
        y += 6;

        doc.text('CGST (9%)', totalsLeft, y);
        doc.text(`Rs. ${formatInr(cgst, true)}`, pageWidth - margin - 3, y, { align: 'right' });
        y += 6;

        doc.text('SGST (9%)', totalsLeft, y);
        doc.text(`Rs. ${formatInr(sgst, true)}`, pageWidth - margin - 3, y, { align: 'right' });
        y += 6.5;

        doc.setFillColor(10, 25, 47);
        doc.rect(totalsLeft - 3, y - 4.5, totalsWidth + 3, 10, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(255, 255, 255);
        doc.text('GRAND TOTAL (Incl. 18% GST)', totalsLeft, y + 2);
        doc.text(`Rs. ${formatInr(grandTotal, true)}`, pageWidth - margin - 3, y + 2, {
          align: 'right',
        });
        y += 12;
      } else {
        doc.setFillColor(10, 25, 47);
        doc.rect(totalsLeft - 3, y - 4.5, totalsWidth + 3, 10, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(255, 255, 255);
        doc.text('NET PAYABLE AMOUNT', totalsLeft, y + 2);
        doc.text(`Rs. ${formatInr(grandTotal, false)}`, pageWidth - margin - 3, y + 2, {
          align: 'right',
        });
        y += 12;
      }

      // Amount in Words
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(51, 65, 85);
      doc.text(`Amount in Words: ${numberToIndianWords(grandTotal)}`, margin, y);
      y += 12;

      // Service Terms & Warranty Registration Box
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      const warrantyLines = doc.splitTextToSize(
        `Warranty Terms: ${WARRANTY_TERMS}`,
        contentWidth - 8
      );
      const registrationLines = doc.splitTextToSize(
        `Registration Note: ${WARRANTY_REGISTRATION_NOTE}`,
        contentWidth - 8
      );
      const lineStep = 4.2;
      const boxHeight =
        10.5 + warrantyLines.length * lineStep + 3 + registrationLines.length * lineStep + 4;

      doc.setFillColor(253, 251, 247);
      doc.setDrawColor(212, 175, 55);
      doc.setLineWidth(0.5);
      doc.roundedRect(margin, y, contentWidth, boxHeight, 2, 2, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(10, 25, 47);
      doc.text('SERVICE TERMS & WARRANTY REGISTRATION', margin + 4, y + 6.5);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(51, 65, 85);
      const warrantyTextY = y + 12;
      doc.text(warrantyLines, margin + 4, warrantyTextY);

      const regTextY = warrantyTextY + warrantyLines.length * lineStep + 2.5;
      doc.text(registrationLines, margin + 4, regTextY);

      y += boxHeight + 8;

      // Conditional Footer: Dual Signatures for Offline Direct Sale vs Digital Note for Online Order
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.4);
      doc.line(margin, y, pageWidth - margin, y);
      y += 6;

      if (orderType === 'Offline Direct Sale') {
        doc.setDrawColor(148, 163, 184);
        doc.setLineWidth(0.4);
        // Bottom Left: Customer Signature
        doc.line(margin, y + 14, margin + 55, y + 14);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(10, 25, 47);
        doc.text('Customer Signature', margin, y + 19);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(100, 116, 139);
        doc.text('Received in good condition', margin, y + 23.5);

        // Bottom Right: Authorized Signatory (RUVIX CONTROL SYSTEMS)
        doc.line(pageWidth - margin - 62, y + 14, pageWidth - margin, y + 14);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(10, 25, 47);
        doc.text('Authorized Signatory', pageWidth - margin, y + 19, { align: 'right' });
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(100, 116, 139);
        doc.text('(RUVIX CONTROL SYSTEMS)', pageWidth - margin, y + 23.5, { align: 'right' });

        y += 31;
      } else {
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8.5);
        doc.setTextColor(71, 85, 105);
        const onlineNoteLines = doc.splitTextToSize(ONLINE_INVOICE_NOTE, contentWidth);
        doc.text(onlineNoteLines, pageWidth / 2, y + 5, { align: 'center' });
        y += onlineNoteLines.length * 4.5 + 9;
      }

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text(
        'Thank you for choosing RUVIX Control Systems — Engineered in Karnataka.',
        pageWidth / 2,
        y,
        { align: 'center' }
      );

      const safeFilePart = (invoiceNumber || 'RUVIX-BILL').replace(/[^a-zA-Z0-9-_]/g, '');
      doc.save(`RUVIX-${safeFilePart}.pdf`);
    } finally {
      setIsSavingPdf(false);
    }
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
              <span>INTERNAL STAFF PORTAL</span>
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              Staff / Admin Login
            </h1>
            <p className="text-xs text-slate-300 mt-1.5">
              Sign in with authorized staff credentials to access internal billing &amp; invoicing.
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
              Sign In to Billing Dashboard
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

  // AUTHENTICATED BILLING DASHBOARD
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
                RUVIX Billing &amp; Invoice Dashboard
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
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: Billing Input Controls (Hidden in Print) */}
          <section className="no-print xl:col-span-5 bg-white border border-[#e6d5b8] rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-base font-extrabold text-[#0a192f]">Invoice Details</h2>
              <span className="text-xs font-mono text-slate-500">Internal Staff Only</span>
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

            {/* Invoice Number & Date */}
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
                    onClick={() => setInvoiceNumber(generateInvoiceNumber())}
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
                  Date &amp; Time {!isDateTimeManual && <span className="font-normal text-emerald-700">(Live)</span>}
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

            {/* Product Details */}
            <div>
              <label htmlFor="bill-model" className="block text-xs font-bold text-[#0a192f] mb-1">
                Product Model Name
              </label>
              <input
                id="bill-model"
                type="text"
                value={productModel}
                onChange={(e) => setProductModel(e.target.value)}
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

            {/* Print & Save PDF Action Buttons */}
            <div className="grid grid-cols-2 gap-3 pt-2">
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
                    Email: ruvixcontrolsystems@gmail.com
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
      </main>
    </div>
  );
}
