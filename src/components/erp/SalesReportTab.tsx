import { useMemo, useState } from 'react';
import {
  Calendar,
  Download,
  FileSpreadsheet,
  FileText,
  IndianRupee,
  Package,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  exportInvoicesToCsv,
  type SalesInvoiceRecord,
} from '../../data/erpStore';
import { formatInr, generateInvoicePdf } from '../../utils/invoicePdf';

interface SalesReportTabProps {
  invoices: SalesInvoiceRecord[];
  onDeleteInvoice: (invoiceId: string) => void;
  onGoToBilling: () => void;
}

type GstFilter = 'all' | 'with_gst' | 'without_gst';

export function SalesReportTab({
  invoices,
  onDeleteInvoice,
  onGoToBilling,
}: SalesReportTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [gstFilter, setGstFilter] = useState<GstFilter>('all');
  const [reprintingId, setReprintingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredInvoices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (gstFilter !== 'all' && inv.gstMode !== gstFilter) return false;
      if (dateFilter && inv.isoDate !== dateFilter) return false;
      if (!q) return true;
      const haystack = [
        inv.invoiceNumber,
        inv.customerName,
        inv.customerMobile,
        inv.branch,
        inv.orderType,
        inv.productModel,
        inv.serialNumber,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [invoices, searchQuery, dateFilter, gstFilter]);

  const summary = useMemo(() => {
    const totalInvoices = filteredInvoices.length;
    const totalUnits = filteredInvoices.reduce((acc, inv) => acc + (inv.quantity || 0), 0);
    const totalRevenue = filteredInvoices.reduce((acc, inv) => acc + (inv.totalAmount || 0), 0);
    return { totalInvoices, totalUnits, totalRevenue };
  }, [filteredInvoices]);

  const hasActiveFilters = Boolean(searchQuery.trim() || dateFilter || gstFilter !== 'all');

  async function handleReprintPdf(inv: SalesInvoiceRecord) {
    setReprintingId(inv.id);
    try {
      await generateInvoicePdf({
        invoiceNumber: inv.invoiceNumber,
        dateTime: inv.dateTime,
        gstMode: inv.gstMode,
        gstin: inv.gstin,
        orderType: inv.orderType,
        branch: inv.branch,
        customerName: inv.customerName,
        customerMobile: inv.customerMobile,
        customerAddress: inv.customerAddress,
        productModel: inv.productModel,
        serialNumber: inv.serialNumber,
        quantity: inv.quantity,
        unitPrice: inv.unitPrice,
        subtotal: inv.subtotal,
        cgst: inv.cgst,
        sgst: inv.sgst,
        grandTotal: inv.totalAmount,
      });
    } finally {
      setReprintingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* 3 Executive Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#e6d5b8] rounded-2xl p-5 shadow-sm flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Total Invoices
            </p>
            <p className="text-3xl font-extrabold text-[#0a192f] tabular-nums mt-1.5">
              {summary.totalInvoices.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {hasActiveFilters ? `Filtered from ${invoices.length} total` : 'All recorded bills'}
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#0a192f] text-[#d4af37] flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-[#e6d5b8] rounded-2xl p-5 shadow-sm flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Total Units Sold
            </p>
            <p className="text-3xl font-extrabold text-[#0a192f] tabular-nums mt-1.5">
              {summary.totalUnits.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-slate-500 mt-1">Combined product quantity</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#0a192f] text-[#38bdf8] flex items-center justify-center shrink-0">
            <Package className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#0a192f] text-white border-2 border-[#d4af37]/80 rounded-2xl p-5 shadow-sm flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-[#f3e5ab]">
              Total Revenue (₹)
            </p>
            <p className="text-3xl font-extrabold text-white tabular-nums mt-1.5">
              ₹{formatInr(summary.totalRevenue, true)}
            </p>
            <p className="text-xs text-slate-300 mt-1">Net billed value across invoices</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#d4af37]/15 border border-[#d4af37]/50 text-[#d4af37] flex items-center justify-center shrink-0">
            <IndianRupee className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filters & Export Toolbar */}
      <div className="bg-white border border-[#e6d5b8] rounded-2xl p-4 sm:p-5 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 flex-1">
            {/* Search */}
            <div className="sm:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search invoice, customer, phone, product..."
                aria-label="Search invoices"
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0a192f]"
              />
            </div>

            {/* Date Filter */}
            <div className="sm:col-span-3 relative">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                aria-label="Filter by date"
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm font-mono text-slate-900 focus:outline-none focus:border-[#0a192f]"
              />
            </div>

            {/* GST Type Filter */}
            <div className="sm:col-span-4 flex items-center gap-2">
              <select
                value={gstFilter}
                onChange={(e) => setGstFilter(e.target.value as GstFilter)}
                aria-label="Filter by GST type"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white text-slate-900 focus:outline-none focus:border-[#0a192f]"
              >
                <option value="all">All Bill Types (GST &amp; Non-GST)</option>
                <option value="with_gst">With GST Only (18%)</option>
                <option value="without_gst">Without GST Only</option>
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setDateFilter('');
                    setGstFilter('all');
                  }}
                  title="Clear filters"
                  aria-label="Clear filters"
                  className="p-2 rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-100 cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* One-Click Export to CSV / Excel */}
          <button
            type="button"
            disabled={filteredInvoices.length === 0}
            onClick={() => exportInvoicesToCsv(filteredInvoices)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] disabled:opacity-50 text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export to CSV / Excel</span>
          </button>
        </div>

        {/* Invoices Table */}
        <div className="mt-5 overflow-x-auto border border-slate-200 rounded-xl">
          {filteredInvoices.length === 0 ? (
            <div className="py-12 px-4 text-center">
              <FileText className="w-9 h-9 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-bold text-[#0a192f]">
                {invoices.length === 0
                  ? 'No invoices recorded yet'
                  : 'No invoices match your search or filters'}
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                {invoices.length === 0
                  ? 'Generate or Save PDF on any bill in Tab 1 and it will automatically appear here in your Sales Report.'
                  : 'Try clearing your search text, date filter, or GST filter to see all saved bills.'}
              </p>
              {invoices.length === 0 && (
                <button
                  type="button"
                  onClick={onGoToBilling}
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0a192f] hover:bg-[#112240] text-[#f3e5ab] border border-[#d4af37] text-xs font-bold cursor-pointer"
                >
                  <span>Go to Generate Bill</span>
                </button>
              )}
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[920px]">
              <thead>
                <tr className="bg-[#0a192f] text-white text-xs">
                  <th className="py-3 px-3.5 font-bold">Invoice No &amp; Date</th>
                  <th className="py-3 px-3.5 font-bold">Customer &amp; Phone</th>
                  <th className="py-3 px-3.5 font-bold">Branch &amp; Mode</th>
                  <th className="py-3 px-3.5 font-bold">Product &amp; Qty</th>
                  <th className="py-3 px-3.5 font-bold">GST Type</th>
                  <th className="py-3 px-3.5 font-bold text-right">Total (₹)</th>
                  <th className="py-3 px-3.5 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {filteredInvoices.map((inv) => {
                  const isConfirming = confirmDeleteId === inv.id;
                  return (
                    <tr key={inv.id} className="hover:bg-[#fdfbf7] transition-colors">
                      <td className="py-3 px-3.5 align-top">
                        <p className="font-mono font-bold text-[#0a192f] tabular-nums">
                          {inv.invoiceNumber}
                        </p>
                        <p className="text-[11px] font-mono text-slate-500 mt-0.5 tabular-nums">
                          {inv.dateTime}
                        </p>
                      </td>

                      <td className="py-3 px-3.5 align-top">
                        <p className="font-bold text-slate-900">
                          {inv.customerName.trim() || 'Walk-in / Direct Customer'}
                        </p>
                        <p className="text-[11px] font-mono text-slate-500 mt-0.5 tabular-nums">
                          {inv.customerMobile.trim() || '—'}
                        </p>
                      </td>

                      <td className="py-3 px-3.5 align-top">
                        <p className="font-semibold text-slate-800">{inv.branch}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">{inv.orderType}</p>
                      </td>

                      <td className="py-3 px-3.5 align-top max-w-[240px]">
                        <p className="font-semibold text-slate-800 leading-snug">
                          {inv.productModel}
                        </p>
                        <p className="text-[11px] font-mono text-slate-500 mt-0.5 tabular-nums">
                          Qty: {inv.quantity} × ₹{formatInr(inv.unitPrice, false)}
                          {inv.serialNumber ? ` · SN: ${inv.serialNumber}` : ''}
                        </p>
                      </td>

                      <td className="py-3 px-3.5 align-top whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-bold ${
                            inv.gstMode === 'with_gst'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-slate-100 text-slate-700 border border-slate-200'
                          }`}
                        >
                          {inv.gstMode === 'with_gst' ? 'With GST (18%)' : 'Without GST'}
                        </span>
                      </td>

                      <td className="py-3 px-3.5 align-top text-right font-mono font-extrabold text-[#0a192f] tabular-nums whitespace-nowrap">
                        ₹{formatInr(inv.totalAmount, inv.gstMode === 'with_gst')}
                      </td>

                      <td className="py-3 px-3.5 align-top text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            disabled={reprintingId === inv.id}
                            onClick={() => handleReprintPdf(inv)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0a192f] hover:bg-[#112240] disabled:opacity-60 text-[#f3e5ab] text-xs font-bold transition-colors cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>{reprintingId === inv.id ? '...' : 'Re-print PDF'}</span>
                          </button>

                          {isConfirming ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteInvoice(inv.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="px-2 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(inv.id)}
                              title="Delete entry"
                              aria-label={`Delete invoice ${inv.invoiceNumber}`}
                              className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-red-700 hover:border-red-300 hover:bg-red-50 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
