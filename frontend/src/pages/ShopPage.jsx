import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { EmptyState, Spinner, btn, inputCls } from '../components/ui.jsx';

const SORTS = {
  featured: { label: 'Featured', fn: (a, b) => a.featured - b.featured },
  priceAsc: { label: 'Price: low to high', fn: (a, b) => a.price - b.price },
  priceDesc: { label: 'Price: high to low', fn: (a, b) => b.price - a.price },
  rating: { label: 'Top rated', fn: (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount },
  newest: { label: 'Newest', fn: (a, b) => new Date(b.createdAt) - new Date(a.createdAt) },
};

const PRICE_RANGES = {
  all: { label: 'Any price', min: 0, max: Infinity },
  u1: { label: 'Under 1M ₫', min: 0, max: 1000000 },
  m13: { label: '1M – 3M ₫', min: 1000000, max: 3000000 },
  o3: { label: 'Over 3M ₫', min: 3000000, max: Infinity },
};

const normalize = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase();

export default function ShopPage() {
  const { products, productsState, config } = useStore();
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || 'all';
  const q = params.get('q') || '';
  const sort = SORTS[params.get('sort')] ? params.get('sort') : 'featured';
  const price = PRICE_RANGES[params.get('price')] ? params.get('price') : 'all';
  const inStockOnly = params.get('stock') === '1';

  const update = (key, value, fallback) => {
    const next = new URLSearchParams(params);
    if (value === fallback || value === '' || value === false) next.delete(key);
    else next.set(key, value === true ? '1' : value);
    setParams(next, { replace: true });
  };

  const list = useMemo(() => {
    const query = normalize(q);
    const range = PRICE_RANGES[price];
    return products
      .filter((p) => category === 'all' || p.category === category)
      .filter((p) => !query || [p.name, p.village, p.artisan, p.category, p.tag].some((f) => normalize(f).includes(query)))
      .filter((p) => p.price >= range.min && p.price < range.max)
      .filter((p) => !inStockOnly || p.stock > 0)
      .sort(SORTS[sort].fn);
  }, [products, category, q, sort, price, inStockOnly]);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6">
      <div>
        <h1 className="font-serif text-4xl font-bold text-stone-900">The collection</h1>
        <p className="mt-1 text-sm text-stone-600">Handmade in Vietnam’s craft villages. Every product shows where it comes from.</p>
      </div>

      <div className="space-y-4 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Category">
          {['all', ...config.categories].map((cat) => (
            <button
              key={cat}
              onClick={() => update('category', cat, 'all')}
              aria-pressed={category === cat}
              className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${category === cat ? 'bg-clay text-white' : 'bg-cream text-stone-700 hover:bg-stone-200'}`}
            >
              {cat === 'all' ? 'All' : cat}
            </button>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="shop-q" className="sr-only">
              Search
            </label>
            <input id="shop-q" value={q} onChange={(e) => update('q', e.target.value, '')} placeholder="Search name, village, artisan…" className={inputCls} />
          </div>
          <div>
            <label htmlFor="shop-price" className="sr-only">
              Price range
            </label>
            <select id="shop-price" value={price} onChange={(e) => update('price', e.target.value, 'all')} className={inputCls}>
              {Object.entries(PRICE_RANGES).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="shop-sort" className="sr-only">
              Sort by
            </label>
            <select id="shop-sort" value={sort} onChange={(e) => update('sort', e.target.value, 'featured')} className={inputCls}>
              {Object.entries(SORTS).map(([k, v]) => (
                <option key={k} value={k}>
                  Sort: {v.label}
                </option>
              ))}
            </select>
          </div>
          <label className="flex items-center gap-2 rounded-xl border border-stone-300 bg-cream px-3.5 py-2.5 text-sm font-medium text-stone-800">
            <input type="checkbox" checked={inStockOnly} onChange={(e) => update('stock', e.target.checked, false)} className="h-4 w-4 accent-clay" />
            In stock only
          </label>
        </div>
      </div>

      <p className="text-sm text-stone-600" aria-live="polite">
        {productsState === 'ready' ? `${list.length} product${list.length === 1 ? '' : 's'}` : ''}
      </p>

      {productsState === 'loading' && products.length === 0 ? (
        <div className="flex justify-center py-20 text-clay">
          <Spinner className="h-8 w-8" />
        </div>
      ) : list.length === 0 ? (
        <EmptyState
          title="No products match"
          text="Try another keyword or clear the filters."
          action={
            <button className={btn.dark} onClick={() => setParams({}, { replace: true })}>
              Clear filters
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
