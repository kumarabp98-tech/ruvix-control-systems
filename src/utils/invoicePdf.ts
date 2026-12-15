import { jsPDF } from 'jspdf';
import { ASSETS, BRANCHES } from '../data/translations';
import type { BillingBranch, BillingOrderType, GstMode } from '../data/erpStore';

export const WARRANTY_TERMS =
  '1-Year Assured Service Warranty on Controller Unit & 6-Month Warranty on Float Switches (Covers manufacturing defects only; physical/burn damage from external short-circuits excluded).';

export const WARRANTY_REGISTRATION_NOTE =
  'Please register your product serial number for warranty activation on our website (https://ruvix-control-systems-puce.vercel.app) or via WhatsApp: +91 9008201036 / +91 8884044448 / +91 6363394224.';

export const ONLINE_INVOICE_NOTE =
  'This is a computer-generated digital invoice for an online order; no physical signature is required.';

export const DEFAULT_MODEL = 'RUVIX Smart Automatic Water Level Controller (RUVIX-AUTO-01)';

export interface InvoicePdfInput {
  invoiceNumber: string;
  dateTime: string;
  gstMode: GstMode;
  gstin: string;
  orderType: BillingOrderType;
  branch: BillingBranch;
  customerName: string;
  customerMobile: string;
  customerAddress: string;
  productModel: string;
  serialNumber: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  cgst: number;
  sgst: number;
  grandTotal: number;
}

export function generateInvoiceNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const suffix = String(Math.floor(1000 + Math.random() * 9000));
  return `RVX-${y}${m}${d}-${suffix}`;
}

export function formatLiveDateTime(date: Date = new Date()): string {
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

export function formatInr(amount: number, showDecimals: boolean): string {
  return amount.toLocaleString('en-IN', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  });
}

export function numberToIndianWords(num: number): string {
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

export async function generateInvoicePdf(input: InvoicePdfInput): Promise<void> {
  const branchInfo = BRANCHES.find((b) => b.cityEn === input.branch) ?? BRANCHES[0];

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
  const docTitle = input.gstMode === 'with_gst' ? 'TAX INVOICE' : 'INVOICE / BILL OF SUPPLY';
  doc.text(docTitle, pageWidth - margin, y + 6, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(`Invoice No: ${input.invoiceNumber || '-'}`, pageWidth - margin, y + 12, {
    align: 'right',
  });
  doc.text(`Date & Time: ${input.dateTime || '-'}`, pageWidth - margin, y + 16.5, {
    align: 'right',
  });
  if (input.gstMode === 'with_gst' && input.gstin.trim()) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(10, 25, 47);
    doc.text(`GSTIN: ${input.gstin.trim().toUpperCase()}`, pageWidth - margin, y + 21.5, {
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
  doc.text('Head Office & Manufacturing: Mysuru, Karnataka  |  Email: ruvixcontrolsystems@gmail.com', margin, y);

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
  doc.text(input.customerName.trim() || 'Walk-in / Direct Customer', margin, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  doc.text(`Order Type: ${input.orderType}`, colMid, y);
  y += 5;

  doc.text(`Mobile: ${input.customerMobile.trim() || '-'}`, margin, y);
  doc.text(`Branch: ${input.branch} (${branchInfo.phoneIntl})`, colMid, y);
  y += 5;

  const addrLines = doc.splitTextToSize(
    `Address: ${input.customerAddress.trim() || '-'}`,
    contentWidth * 0.52
  );
  doc.text(addrLines, margin, y);

  if (input.serialNumber.trim()) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(10, 25, 47);
    doc.text(`Product Serial No: ${input.serialNumber.trim().toUpperCase()}`, colMid, y);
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
  const descText = `${input.productModel.trim() || DEFAULT_MODEL}${
    input.serialNumber.trim() ? `\nSerial Number: ${input.serialNumber.trim().toUpperCase()}` : ''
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
  doc.text(String(input.quantity), margin + 114, y + 6.5, { align: 'right' });
  doc.text(formatInr(input.unitPrice, input.gstMode === 'with_gst'), margin + 146, y + 6.5, {
    align: 'right',
  });
  doc.setFont('helvetica', 'bold');
  doc.text(formatInr(input.subtotal, input.gstMode === 'with_gst'), pageWidth - margin - 3, y + 6.5, {
    align: 'right',
  });

  y += rowHeight + 8;

  // Totals Block
  const totalsLeft = margin + contentWidth * 0.54;
  const totalsWidth = contentWidth * 0.46;

  if (input.gstMode === 'with_gst') {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);
    doc.text('Taxable Subtotal', totalsLeft, y);
    doc.text(`Rs. ${formatInr(input.subtotal, true)}`, pageWidth - margin - 3, y, {
      align: 'right',
    });
    y += 6;

    doc.text('CGST (9%)', totalsLeft, y);
    doc.text(`Rs. ${formatInr(input.cgst, true)}`, pageWidth - margin - 3, y, { align: 'right' });
    y += 6;

    doc.text('SGST (9%)', totalsLeft, y);
    doc.text(`Rs. ${formatInr(input.sgst, true)}`, pageWidth - margin - 3, y, { align: 'right' });
    y += 6.5;

    doc.setFillColor(10, 25, 47);
    doc.rect(totalsLeft - 3, y - 4.5, totalsWidth + 3, 10, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    doc.text('GRAND TOTAL (Incl. 18% GST)', totalsLeft, y + 2);
    doc.text(`Rs. ${formatInr(input.grandTotal, true)}`, pageWidth - margin - 3, y + 2, {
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
    doc.text(`Rs. ${formatInr(input.grandTotal, false)}`, pageWidth - margin - 3, y + 2, {
      align: 'right',
    });
    y += 12;
  }

  // Amount in Words
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  doc.text(`Amount in Words: ${numberToIndianWords(input.grandTotal)}`, margin, y);
  y += 12;

  // Service Terms & Warranty Registration Box
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const warrantyLines = doc.splitTextToSize(`Warranty Terms: ${WARRANTY_TERMS}`, contentWidth - 8);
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

  if (input.orderType === 'Offline Direct Sale') {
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

  const safeFilePart = (input.invoiceNumber || 'RUVIX-BILL').replace(/[^a-zA-Z0-9-_]/g, '');
  doc.save(`RUVIX-${safeFilePart}.pdf`);
}
