import { useCallback, useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useStore } from '../../context/StoreContext.jsx';
import { formatVND } from '../../lib/format.js';
import { Badge, Field, Modal, ProductImage, Spinner, StockLabel, btn, inputCls } from '../../components/ui.jsx';

const EMPTY = { id: '', name: '', category: 'Traditional Ceramics', village: '', artisan: '', ocop: 5, price: 1000000, stock: 20, image: '', desc: '', featured: 99 };

function ProductForm({ initial, isNew, onSave, onCancel, categories }) {
  const [f, setF] = useState(initial);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onSave({ ...f, price: Number(f.price), stock: Number(f.stock), ocop: Number(f.ocop), featured: Number(f.featured), id: isNew ? f.id || undefined : undefined });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      {isNew && (
        <Field label="Product code (optional)" htmlFor="pf-id" hint="Leave empty to generate one">
          <input id="pf-id" value={f.id} onChange={set('id')} className={inputCls} placeholder="e.g. SP40" />
        </Field>
      )}
      <div className={isNew ? '' : 'sm:col-span-2'}>
        <Field label="Product name *" htmlFor="pf-name">
          <input id="pf-name" required minLength={3} value={f.name} onChange={set('name')} className={inputCls} />
        </Field>
      </div>
      <Field label="Category *" htmlFor="pf-cat">
        <select id="pf-cat" value={f.category} onChange={set('category')} className={inputCls}>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </Field>
      <Field label="OCOP rating" htmlFor="pf-ocop">
        <select id="pf-ocop" value={f.ocop} onChange={set('ocop')} className={inputCls}>
          {[5, 4, 3].map((n) => (
            <option key={n} value={n}>
              {n} stars
            </option>
          ))}
        </select>
      </Field>
      <Field label="Craft village *" htmlFor="pf-village">
        <input id="pf-village" required value={f.village} onChange={set('village')} className={inputCls} placeholder="Bat Trang, Hanoi" />
      </Field>
      <Field label="Artisan / cooperative *" htmlFor="pf-artisan">
        <input id="pf-artisan" required value={f.artisan} onChange={set('artisan')} className={inputCls} />
      </Field>
      <Field label="Price (VND, before VAT) *" htmlFor="pf-price">
        <input id="pf-price" type="number" required min={10000} step={1000} value={f.price} onChange={set('price')} className={inputCls} />
      </Field>
      <Field label="Stock *" htmlFor="pf-stock">
        <input id="pf-stock" type="number" required min={0} value={f.stock} onChange={set('stock')} className={inputCls} />
      </Field>
      <div className="sm:col-span-2">
        <Field label="Image link (https) *" htmlFor="pf-image">
          <input id="pf-image" type="url" required value={f.image} onChange={set('image')} className={inputCls} placeholder="https://…" />
        </Field>
        {f.image && <ProductImage src={f.image} alt="Preview" className="mt-2 h-32 w-32 rounded-xl object-cover" />}
      </div>
      <div className="sm:col-span-2">
        <Field label="Description" htmlFor="pf-desc">
          <textarea id="pf-desc" rows={3} maxLength={1000} value={f.desc || ''} onChange={set('desc')} className={inputCls} />
        </Field>
      </div>
      <Field label="Display order" htmlFor="pf-featured" hint="Smaller numbers appear first">
        <input id="pf-featured" type="number" min={1} max={999} value={f.featured} onChange={set('featured')} className={inputCls} />
      </Field>
      {error && (
        <p className="text-sm font-medium text-red-700 sm:col-span-2" role="alert">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2 sm:col-span-2">
        <button type="button" onClick={onCancel} className={btn.ghost}>
          Cancel
        </button>
        <button type="submit" disabled={busy} className={btn.dark}>
          {busy && <Spinner className="h-4 w-4" />} {isNew ? 'Add product' : 'Save changes'}
        </button>
      </div>
    </form>
  );
}

export default function AdminProducts() {
  const { adminApi } = useOutletContext();
  const { config, loadProducts, toast } = useStore();
  const [items, setItems] = useState(null);
  const [query, setQuery] = useState('');
  const [view, setView] = useState('active'); // active | archived | low
  const [editing, setEditing] = useState(null); // { product, isNew }

  const load = useCallback(() => adminApi('/products/admin/all').then(setItems).catch((e) => toast(e.message, 'error')), [adminApi, toast]);
  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(() => {
    if (!items) return [];
    const q = query.toLowerCase();
    return items
      .filter((p) => (view === 'archived' ? !p.active : p.active))
      .filter((p) => view !== 'low' || p.stock <= 5)
      .filter((p) => !q || `${p.id} ${p.name} ${p.village}`.toLowerCase().includes(q));
  }, [items, query, view]);

  const save = async (data) => {
    if (editing.isNew) {
      await adminApi('/products', { method: 'POST', body: data });
      toast(`Added "${data.name}".`);
    } else {
      await adminApi(`/products/${editing.product.id}`, { method: 'PUT', body: data });
      toast(`Saved "${data.name}".`);
    }
    setEditing(null);
    await load();
    loadProducts();
  };

  const toggleArchive = async (p) => {
    if (p.active && !window.confirm(`Archive "${p.name}"? It will be hidden from the shop but kept in past orders.`)) return;
    try {
      await adminApi(p.active ? `/products/${p.id}` : `/products/${p.id}/restore`, { method: p.active ? 'DELETE' : 'POST' });
      toast(p.active ? 'Product archived.' : 'Product restored to the shop.', 'info');
      await load();
      loadProducts();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const counts = items ? { active: items.filter((p) => p.active).length, archived: items.filter((p) => !p.active).length, low: items.filter((p) => p.active && p.stock <= 5).length } : {};

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-bold">Products & stock</h1>
          <p className="text-sm text-stone-500">Add, edit, archive products and keep stock levels up to date.</p>
        </div>
        <button className={btn.primary} onClick={() => setEditing({ product: EMPTY, isNew: true })}>
          + Add product
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {[
          ['active', 'On sale'],
          ['low', 'Low stock'],
          ['archived', 'Archived'],
        ].map(([k, label]) => (
          <button key={k} onClick={() => setView(k)} aria-pressed={view === k} className={`rounded-full px-4 py-2 text-xs font-bold ${view === k ? 'bg-stone-900 text-white' : 'bg-white text-stone-700'}`}>
            {label} {items ? `(${counts[k]})` : ''}
          </button>
        ))}
        <label htmlFor="ap-search" className="sr-only">
          Search products
        </label>
        <input id="ap-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search code, name, village…" className={`${inputCls} ml-auto max-w-xs bg-white`} />
      </div>

      {!items ? (
        <div className="flex justify-center py-20 text-clay">
          <Spinner className="h-8 w-8" />
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-stone-200 bg-white">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b bg-stone-50 text-left text-[11px] uppercase tracking-wider text-stone-500">
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3 text-right">Price</th>
                <th className="px-4 py-3 text-right">Stock</th>
                <th className="px-4 py-3">Rating</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((p) => (
                <tr key={p.id} className="border-b border-stone-100">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <ProductImage src={p.image} alt="" className="h-12 w-12 flex-none rounded-lg object-cover" />
                      <div className="min-w-0">
                        <p className="line-clamp-1 font-semibold">{p.name}</p>
                        <p className="text-xs text-stone-500">
                          {p.id} · {p.village}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs">{p.category}</td>
                  <td className="px-4 py-3 text-right font-semibold">{formatVND(p.price)}</td>
                  <td className="px-4 py-3 text-right">
                    <span className="mr-2 font-semibold">{p.stock}</span>
                    {p.active && <StockLabel stock={p.stock} />}
                  </td>
                  <td className="px-4 py-3 text-xs">{p.reviewCount ? `★ ${p.rating} (${p.reviewCount})` : '—'}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      {!p.active && <Badge>Archived</Badge>}
                      <button onClick={() => setEditing({ product: { ...EMPTY, ...p }, isNew: false })} className="rounded-lg bg-stone-100 px-3 py-1.5 text-xs font-bold hover:bg-stone-200">
                        Edit
                      </button>
                      <button onClick={() => toggleArchive(p)} className={`rounded-lg px-3 py-1.5 text-xs font-bold ${p.active ? 'bg-red-50 text-red-700 hover:bg-red-100' : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'}`}>
                        {p.active ? 'Archive' : 'Restore'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {visible.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-stone-500">
                    No products in this view.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.isNew ? 'Add a new product' : `Edit ${editing?.product.name}`} wide>
        {editing && <ProductForm initial={editing.product} isNew={editing.isNew} onSave={save} onCancel={() => setEditing(null)} categories={config.categories} />}
      </Modal>
    </div>
  );
}
