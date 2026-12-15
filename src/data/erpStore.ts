import { useEffect, useState } from 'react';
import { UNIT_PRICE } from './translations';

export type BillingOrderType = 'Online Order' | 'Offline Direct Sale';
export type BillingBranch = 'Mysuru' | 'Hassan' | 'Bengaluru';
export type GstMode = 'with_gst' | 'without_gst';

export interface ErpProduct {
  id: string;
  name: string;
  modelCode: string;
  price: number;
  description: string;
  inStock: boolean;
  isDefault?: boolean;
}

export interface SalesInvoiceRecord {
  id: string;
  invoiceNumber: string;
  dateTime: string;
  isoDate: string;
  customerName: string;
  customerMobile: string;
  customerAddress: string;
  orderType: BillingOrderType;
  branch: BillingBranch;
  productModel: string;
  serialNumber: string;
  quantity: number;
  unitPrice: number;
  gstMode: GstMode;
  gstin: string;
  subtotal: number;
  cgst: number;
  sgst: number;
  totalAmount: number;
  createdAt: string;
}

const PRODUCTS_STORAGE_KEY = 'ruvix_erp_products_v1';
const INVOICES_STORAGE_KEY = 'ruvix_erp_invoices_v1';
const ERP_UPDATE_EVENT = 'ruvix-erp-store-updated';

export const DEFAULT_PRODUCT: ErpProduct = {
  id: 'ruvix-auto-01',
  name: 'RUVIX Smart Automatic Water Level Controller',
  modelCode: 'RUVIX-AUTO-01',
  price: UNIT_PRICE,
  description:
    'Complete Sump + Overhead Tank automation up to 1.5 HP Single-Phase pumps with 12V Low-Voltage Safe Sensors and Heavy Industrial Material build.',
  inStock: true,
  isDefault: true,
};

export function formatProductLabel(product: Pick<ErpProduct, 'name' | 'modelCode'>): string {
  const code = product.modelCode.trim();
  return code ? `${product.name.trim()} (${code})` : product.name.trim();
}

function notifyStoreUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(ERP_UPDATE_EVENT));
  }
}

export function loadErpProducts(): ErpProduct[] {
  try {
    const raw = localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (!raw) return [DEFAULT_PRODUCT];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return [DEFAULT_PRODUCT];
    }
    return parsed.filter(
      (item): item is ErpProduct =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.price === 'number' &&
        Number.isFinite(item.price)
    );
  } catch {
    return [DEFAULT_PRODUCT];
  }
}

export function saveErpProducts(products: ErpProduct[]): void {
  try {
    localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
  notifyStoreUpdated();
}

export function loadErpInvoices(): SalesInvoiceRecord[] {
  try {
    const raw = localStorage.getItem(INVOICES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SalesInvoiceRecord =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.invoiceNumber === 'string' &&
        typeof item.totalAmount === 'number'
    );
  } catch {
    return [];
  }
}

export function saveErpInvoices(invoices: SalesInvoiceRecord[]): void {
  try {
    localStorage.setItem(INVOICES_STORAGE_KEY, JSON.stringify(invoices));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
  notifyStoreUpdated();
}

export function upsertErpInvoice(record: SalesInvoiceRecord): SalesInvoiceRecord[] {
  const current = loadErpInvoices();
  const normalizedNo = record.invoiceNumber.trim().toUpperCase();
  const existingIdx = current.findIndex(
    (inv) => inv.invoiceNumber.trim().toUpperCase() === normalizedNo
  );

  let next: SalesInvoiceRecord[];
  if (existingIdx >= 0) {
    next = [...current];
    next[existingIdx] = { ...record, id: current[existingIdx].id };
  } else {
    next = [record, ...current];
  }
  saveErpInvoices(next);
  return next;
}

export function deleteErpInvoice(invoiceId: string): SalesInvoiceRecord[] {
  const next = loadErpInvoices().filter((inv) => inv.id !== invoiceId);
  saveErpInvoices(next);
  return next;
}

export function extractIsoDateFromDisplay(dateTime: string): string {
  // Matches DD/MM/YYYY at the start of e.g. "14/12/2026, 03:52 PM"
  const match = dateTime.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (match) {
    return `${match[3]}-${match[2]}-${match[1]}`;
  }
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function useErpProducts(): [ErpProduct[], (next: ErpProduct[]) => void] {
  const [products, setProductsState] = useState<ErpProduct[]>(() => loadErpProducts());

  useEffect(() => {
    function sync() {
      setProductsState(loadErpProducts());
    }
    window.addEventListener(ERP_UPDATE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(ERP_UPDATE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  function updateProducts(next: ErpProduct[]) {
    setProductsState(next);
    saveErpProducts(next);
  }

  return [products, updateProducts];
}

export function useErpInvoices(): [SalesInvoiceRecord[], (next: SalesInvoiceRecord[]) => void] {
  const [invoices, setInvoicesState] = useState<SalesInvoiceRecord[]>(() => loadErpInvoices());

  useEffect(() => {
    function sync() {
      setInvoicesState(loadErpInvoices());
    }
    window.addEventListener(ERP_UPDATE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(ERP_UPDATE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  function updateInvoices(next: SalesInvoiceRecord[]) {
    setInvoicesState(next);
    saveErpInvoices(next);
  }

  return [invoices, updateInvoices];
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportInvoicesToCsv(invoices: SalesInvoiceRecord[]): void {
  const headers = [
    'Invoice No',
    'Date & Time',
    'Customer Name',
    'Phone',
    'Address',
    'Branch',
    'Order Mode',
    'Product',
    'Serial No',
    'Qty',
    'Unit Price (INR)',
    'GST Type',
    'Subtotal (INR)',
    'CGST 9% (INR)',
    'SGST 9% (INR)',
    'Total Amount (INR)',
  ];

  const rows = invoices.map((inv) => [
    inv.invoiceNumber,
    inv.dateTime,
    inv.customerName || 'Walk-in / Direct Customer',
    inv.customerMobile || '-',
    inv.customerAddress || '-',
    inv.branch,
    inv.orderType,
    inv.productModel,
    inv.serialNumber || '-',
    inv.quantity,
    inv.unitPrice.toFixed(2),
    inv.gstMode === 'with_gst' ? 'With GST (18%)' : 'Without GST',
    inv.subtotal.toFixed(2),
    inv.cgst.toFixed(2),
    inv.sgst.toFixed(2),
    inv.totalAmount.toFixed(2),
  ]);

  const csvBody = [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n');

  const blob = new Blob([`\uFEFF${csvBody}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const today = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `RUVIX-Sales-Report-${today}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
