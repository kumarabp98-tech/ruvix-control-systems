import { useState, type FormEvent } from 'react';
import {
  Check,
  Package,
  PlusCircle,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_PRODUCT,
  type ErpProduct,
} from '../../data/erpStore';

interface ManageProductsTabProps {
  products: ErpProduct[];
  onChangeProducts: (next: ErpProduct[]) => void;
}

export function ManageProductsTab({
  products,
  onChangeProducts,
}: ManageProductsTabProps) {
  // Add New Product Form State
  const [newName, setNewName] = useState('');
  const [newModelCode, setNewModelCode] = useState('');
  const [newPriceInput, setNewPriceInput] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newInStock, setNewInStock] = useState(true);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // Inline Price Edit draft map + saved feedback
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});
  const [savedPriceId, setSavedPriceId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  function handleAddProduct(e: FormEvent) {
    e.preventDefault();
    const trimmedName = newName.trim();
    const trimmedCode = newModelCode.trim().toUpperCase();
    const parsedPrice = parseFloat(newPriceInput);

    if (!trimmedName || !trimmedCode || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setFormError('Please enter Product Name, Model Code, and a valid Price in ₹.');
      setFormSuccess('');
      return;
    }

    const nextProduct: ErpProduct = {
      id: `prod-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: trimmedName,
      modelCode: trimmedCode,
      price: Math.round(parsedPrice),
      description:
        newDesc.trim() ||
        'Heavy industrial-grade RUVIX water automation unit engineered in Karnataka.',
      inStock: newInStock,
    };

    onChangeProducts([...products, nextProduct]);
    setNewName('');
    setNewModelCode('');
    setNewPriceInput('');
    setNewDesc('');
    setNewInStock(true);
    setFormError('');
    setFormSuccess(`Added "${trimmedName} (${trimmedCode})" — now live in Billing & Storefront.`);
    window.setTimeout(() => setFormSuccess(''), 4000);
  }

  function handleSavePrice(product: ErpProduct) {
    const raw = priceDrafts[product.id];
    if (raw === undefined) return;
    const parsed = raw.trim() === '' ? 0 : parseFloat(raw);
    if (!Number.isFinite(parsed) || parsed < 0) return;

    const updated = products.map((p) =>
      p.id === product.id ? { ...p, price: Math.round(parsed) } : p
    );
    onChangeProducts(updated);
    setPriceDrafts((prev) => {
      const next = { ...prev };
      delete next[product.id];
      return next;
    });
    setSavedPriceId(product.id);
    window.setTimeout(() => {
      setSavedPriceId((curr) => (curr === product.id ? null : curr));
    }, 2000);
  }

  function handleToggleStock(productId: string) {
    const updated = products.map((p) =>
      p.id === productId ? { ...p, inStock: !p.inStock } : p
    );
    onChangeProducts(updated);
  }

  function handleDeleteProduct(productId: string) {
    const updated = products.filter((p) => p.id !== productId);
    onChangeProducts(updated);
    setConfirmDeleteId(null);
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Left: Add New Product Card */}
      <section className="xl:col-span-5 bg-white border border-[#e6d5b8] rounded-2xl p-5 sm:p-6 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3 mb-5">
          <PlusCircle className="w-4 h-4 text-[#059669]" />
          <h2 className="text-base font-extrabold text-[#0a192f]">Add a New Product</h2>
        </div>

        <form onSubmit={handleAddProduct} className="space-y-4" noValidate>
          <div>
            <label htmlFor="erp-prod-name" className="block text-xs font-bold text-[#0a192f] mb-1">
              Product Name *
            </label>
            <input
              id="erp-prod-name"
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. RUVIX 3-Phase Industrial Water Controller"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#0a192f]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="erp-prod-code" className="block text-xs font-bold text-[#0a192f] mb-1">
                Model Code *
              </label>
              <input
                id="erp-prod-code"
                type="text"
                value={newModelCode}
                onChange={(e) => setNewModelCode(e.target.value.toUpperCase())}
                placeholder="e.g. RUVIX-3P-02"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono text-slate-900 focus:outline-none focus:border-[#0a192f]"
              />
            </div>

            <div>
              <label htmlFor="erp-prod-price" className="block text-xs font-bold text-[#0a192f] mb-1">
                Price (₹) *
              </label>
              <input
                id="erp-prod-price"
                type="text"
                inputMode="numeric"
                value={newPriceInput}
                onChange={(e) => setNewPriceInput(e.target.value.replace(/[^\d]/g, '').slice(0, 7))}
                placeholder="e.g. 6490"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono text-slate-900 focus:outline-none focus:border-[#0a192f]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="erp-prod-desc" className="block text-xs font-bold text-[#0a192f] mb-1">
              Short Description
            </label>
            <textarea
              id="erp-prod-desc"
              rows={2}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Key pump support, voltage safety, or kit highlights..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#0a192f]"
            />
          </div>

          <div className="flex items-center justify-between bg-[#fdfbf7] border border-[#e6d5b8] rounded-xl px-3.5 py-2.5">
            <div>
              <p className="text-xs font-bold text-[#0a192f]">Initial Stock Status</p>
              <p className="text-[11px] text-slate-500">
                {newInStock ? 'Available to order on storefront' : 'Marked Out of Stock'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={newInStock}
              onClick={() => setNewInStock((v) => !v)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                newInStock ? 'bg-[#059669]' : 'bg-slate-400'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  newInStock ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {formError && (
            <p
              role="alert"
              className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2"
            >
              {formError}
            </p>
          )}

          {formSuccess && (
            <p className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
              {formSuccess}
            </p>
          )}

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#0a192f] hover:bg-[#112240] text-[#f3e5ab] border border-[#d4af37] font-bold text-sm transition-colors cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Product to Catalog</span>
          </button>
        </form>
      </section>

      {/* Right: Live Product Catalog & Stock Manager */}
      <section className="xl:col-span-7 bg-white border border-[#e6d5b8] rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-base font-extrabold text-[#0a192f]">
              Product Catalog &amp; Stock Control ({products.length})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Changes sync immediately with Tab 1 Billing and the public customer storefront.
            </p>
          </div>
          {products.length === 0 && (
            <button
              type="button"
              onClick={() => onChangeProducts([DEFAULT_PRODUCT])}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0a192f] text-[#f3e5ab] text-xs font-bold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restore Default Controller</span>
            </button>
          )}
        </div>

        {products.length === 0 ? (
          <div className="py-10 text-center">
            <Package className="w-9 h-9 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700">No products in catalog</p>
            <p className="text-xs text-slate-500 mt-1">
              Add a product on the left or click Restore Default Controller.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {products.map((product) => {
              const draftValue =
                priceDrafts[product.id] !== undefined
                  ? priceDrafts[product.id]
                  : String(product.price);
              const isDirty =
                priceDrafts[product.id] !== undefined &&
                Number(priceDrafts[product.id] || 0) !== product.price;
              const isSaved = savedPriceId === product.id;
              const isConfirming = confirmDeleteId === product.id;

              return (
                <div
                  key={product.id}
                  className={`rounded-2xl border p-4 transition-colors ${
                    product.inStock
                      ? 'bg-[#fdfbf7] border-[#e6d5b8]'
                      : 'bg-red-50/40 border-red-200'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm sm:text-base font-extrabold text-[#0a192f]">
                          {product.name}
                        </h3>
                        <span className="font-mono text-xs font-bold text-[#b45309] bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                          {product.modelCode}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {product.description}
                      </p>
                    </div>

                    {/* One-Click In Stock / Out of Stock Toggle */}
                    <div className="flex items-center gap-2.5 shrink-0">
                      <span
                        className={`text-xs font-extrabold whitespace-nowrap ${
                          product.inStock ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {product.inStock ? 'In Stock' : 'Out of Stock'}
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={product.inStock}
                        aria-label={`Toggle stock for ${product.name}`}
                        onClick={() => handleToggleStock(product.id)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
                          product.inStock ? 'bg-[#059669]' : 'bg-red-600'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            product.inStock ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Inline Price Edit + Save Price + Delete */}
                  <div className="mt-3.5 pt-3 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <label
                        htmlFor={`price-edit-${product.id}`}
                        className="text-xs font-bold text-slate-600"
                      >
                        Price (₹):
                      </label>
                      <input
                        id={`price-edit-${product.id}`}
                        type="text"
                        inputMode="numeric"
                        value={draftValue}
                        onChange={(e) => {
                          const cleaned = e.target.value.replace(/[^\d]/g, '').slice(0, 7);
                          setPriceDrafts((prev) => ({ ...prev, [product.id]: cleaned }));
                        }}
                        className="w-28 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-sm font-mono font-bold text-[#0a192f] tabular-nums focus:outline-none focus:border-[#0a192f]"
                      />
                      <button
                        type="button"
                        onClick={() => handleSavePrice(product)}
                        disabled={!isDirty && !isSaved}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                          isSaved
                            ? 'bg-emerald-600 text-white'
                            : isDirty
                              ? 'bg-[#0a192f] hover:bg-[#112240] text-[#f3e5ab]'
                              : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        {isSaved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                        <span>{isSaved ? 'Saved' : 'Save Price'}</span>
                      </button>
                    </div>

                    <div>
                      {isConfirming ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(product.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(product.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-red-700 hover:border-red-300 hover:bg-red-50 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
