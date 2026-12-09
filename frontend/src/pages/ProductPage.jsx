import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { api } from '../lib/api.js';
import { formatDate, formatVND } from '../lib/format.js';
import ProductCard from '../components/ProductCard.jsx';
import { Badge, EmptyState, ProductImage, Spinner, Stars, StockLabel, btn, inputCls, labelCls } from '../components/ui.jsx';

function ReviewForm({ productId, onAdded }) {
  const { requireCustomer, toast } = useStore();
  const [rating, setRating] = useState(5);
  const [name, setName] = useState('');
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    const session = await requireCustomer('Verify your phone number so we can check whether you bought this item (verified purchase badge).');
    if (!session) return;
    setBusy(true);
    try {
      await api(`/products/${productId}/reviews`, { method: 'POST', token: session.token, body: { name, rating, comment } });
      toast('Thank you! Your review has been published.');
      setComment('');
      onAdded();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3 rounded-3xl border border-stone-200 bg-white p-5">
      <p className="font-serif text-lg font-bold">Write a review</p>
      <fieldset>
        <legend className={labelCls}>Your rating</legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              type="button"
              key={n}
              onClick={() => setRating(n)}
              aria-label={`${n} star${n > 1 ? 's' : ''}`}
              aria-pressed={rating === n}
              className={`text-2xl leading-none ${n <= rating ? 'text-amber-500' : 'text-stone-300'}`}
            >
              ★
            </button>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="rv-name" className={labelCls}>
          Your name
        </label>
        <input id="rv-name" required minLength={2} maxLength={60} value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
      </div>
      <div>
        <label htmlFor="rv-comment" className={labelCls}>
          Comment
        </label>
        <textarea id="rv-comment" required minLength={5} maxLength={500} rows={3} value={comment} onChange={(e) => setComment(e.target.value)} className={inputCls} />
      </div>
      {error && <p className="text-sm font-medium text-red-700">{error}</p>}
      <button type="submit" disabled={busy} className={btn.dark}>
        {busy && <Spinner className="h-4 w-4" />} Post review
      </button>
    </form>
  );
}

export default function ProductPage() {
  const { id } = useParams();
  const { addToCart, admin, toast } = useStore();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [state, setState] = useState('loading');
  const [qty, setQty] = useState(1);

  const load = useCallback(async () => {
    try {
      const data = await api(`/products/${encodeURIComponent(id)}`);
      setProduct(data);
      setState('ready');
      document.title = `${data.name} — V-CraftHub`;
    } catch (err) {
      setState(err.status === 404 ? 'missing' : 'error');
    }
  }, [id]);

  useEffect(() => {
    setState('loading');
    setQty(1);
    load();
    return () => {
      document.title = 'V-CraftHub — Vietnamese Handicrafts & OCOP Gifts';
    };
  }, [load]);

  if (state === 'loading')
    return (
      <div className="flex justify-center py-32 text-clay">
        <Spinner className="h-8 w-8" />
      </div>
    );
  if (state !== 'ready')
    return (
      <div className="mx-auto max-w-3xl px-6 py-16">
        <EmptyState
          title={state === 'missing' ? 'Product not found' : 'Could not load this product'}
          text={state === 'missing' ? 'It may have been removed from the catalogue.' : 'The server may be waking up. Please try again.'}
          action={
            <Link to="/shop" className={btn.dark}>
              Back to shop
            </Link>
          }
        />
      </div>
    );

  const soldOut = product.stock <= 0;
  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast('Link copied — share it with a friend!', 'info');
    } catch {
      toast(window.location.href, 'info');
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-14 px-4 py-8 sm:px-6">
      <nav className="text-xs text-stone-500" aria-label="Breadcrumb">
        <Link to="/shop" className="hover:underline">
          Shop
        </Link>{' '}
        /{' '}
        <Link to={`/shop?category=${encodeURIComponent(product.category)}`} className="hover:underline">
          {product.category}
        </Link>{' '}
        / <span className="text-stone-800">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <div className="overflow-hidden rounded-3xl bg-stone-100 shadow-sm">
          <ProductImage src={product.image} alt={product.name} className="aspect-square w-full object-cover" />
        </div>

        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            <Badge tone="bg-amber-400 text-stone-950">OCOP {product.ocop}★</Badge>
            <Badge>{product.category}</Badge>
            <StockLabel stock={product.stock} />
          </div>
          <h1 className="font-serif text-3xl font-bold leading-tight text-stone-900 md:text-4xl">{product.name}</h1>
          <a href="#reviews">
            <Stars value={product.rating} count={product.reviewCount} />
          </a>
          <p className="text-3xl font-extrabold text-clay">{formatVND(product.price)}</p>
          <p className="text-xs text-stone-500">Price before 8% VAT. Shipping calculated at checkout.</p>

          <dl className="grid grid-cols-2 gap-3 rounded-2xl bg-white p-4 text-sm">
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-wider text-stone-500">Craft village</dt>
              <dd className="font-semibold text-forest">📍 {product.village}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-wider text-stone-500">Artisan</dt>
              <dd className="font-semibold">{product.artisan}</dd>
            </div>
          </dl>

          <p className="leading-relaxed text-stone-700">{product.desc}</p>

          {!admin && (
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-full border border-stone-300 bg-white" role="group" aria-label="Quantity">
                <button className="px-4 py-2.5 text-lg" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity" disabled={soldOut}>
                  −
                </button>
                <span className="w-8 text-center font-bold">{qty}</span>
                <button className="px-4 py-2.5 text-lg" onClick={() => setQty((q) => Math.min(product.stock, 50, q + 1))} aria-label="Increase quantity" disabled={soldOut}>
                  +
                </button>
              </div>
              <button className={`${btn.primary} py-3.5`} disabled={soldOut} onClick={() => addToCart(product, qty)}>
                {soldOut ? 'Sold out' : 'Add to cart'}
              </button>
              <button
                className={`${btn.dark} py-3.5`}
                disabled={soldOut}
                onClick={() => {
                  addToCart(product, qty);
                  navigate('/checkout');
                }}
              >
                Buy now
              </button>
              <button onClick={share} className="text-xs font-semibold text-stone-600 underline">
                Share link
              </button>
            </div>
          )}

          <ul className="space-y-2 rounded-2xl border border-stone-200 bg-cream p-4 text-sm text-stone-700">
            <li>🛡️ 100% breakage insurance — free replacement if it arrives damaged.</li>
            <li>🧾 Companies can request a VAT e-invoice at checkout.</li>
            <li>↩️ Returns within 7 days for unused items. <Link to="/help/returns" className="underline">Details</Link></li>
          </ul>
        </div>
      </div>

      <section id="reviews" className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <h2 className="font-serif text-2xl font-bold">Customer reviews</h2>
          {product.reviews.length === 0 ? (
            <p className="text-sm text-stone-500">No reviews yet. Be the first to share your experience.</p>
          ) : (
            <ul className="space-y-3">
              {product.reviews.map((r) => (
                <li key={r.id} className="rounded-2xl border border-stone-200 bg-white p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Stars value={r.rating} label={false} />
                    <span className="text-sm font-bold">{r.name}</span>
                    {r.verified && <Badge tone="bg-emerald-100 text-emerald-800">✓ Verified purchase</Badge>}
                    <span className="text-xs text-stone-400">{formatDate(r.createdAt)}</span>
                  </div>
                  <p className="mt-2 text-sm text-stone-700">{r.comment}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
        {!admin && <ReviewForm productId={product.id} onAdded={load} />}
      </section>

      {product.related.length > 0 && (
        <section className="space-y-5">
          <h2 className="font-serif text-2xl font-bold">You may also like</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {product.related.map((p) => (
              <ProductCard key={p.id} product={p} compact />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
