import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { formatVND } from '../lib/format.js';
import { ProductImage, btn } from './ui.jsx';

export default function CartDrawer() {
  const { isCartOpen, setCartOpen, cartLines, setCartQty, cartSubtotal, config } = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isCartOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setCartOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isCartOpen, setCartOpen]);

  if (!isCartOpen) return null;
  const vat = Math.round(cartSubtotal * config.vatRate);

  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end bg-black/50" onMouseDown={(e) => e.target === e.currentTarget && setCartOpen(false)}>
      <aside className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl" role="dialog" aria-modal="true" aria-label="Shopping cart">
        <div className="flex items-center justify-between border-b px-6 py-5">
          <h2 className="font-serif text-xl font-bold text-forest">Your cart</h2>
          <button onClick={() => setCartOpen(false)} aria-label="Close cart" className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-100">
            ✕
          </button>
        </div>

        {cartLines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <p className="text-sm text-stone-500">Your cart is empty.</p>
            <button
              className={btn.dark}
              onClick={() => {
                setCartOpen(false);
                navigate('/shop');
              }}
            >
              Browse the collection
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 space-y-3 overflow-y-auto px-6 py-4">
              {cartLines.map(({ id, qty, product, lineTotal }) => (
                <li key={id} className="flex items-center gap-3 rounded-2xl border border-stone-200/70 bg-cream p-3">
                  <ProductImage src={product.image} alt="" className="h-16 w-16 flex-none rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <Link to={`/product/${id}`} onClick={() => setCartOpen(false)} className="line-clamp-2 text-xs font-bold text-stone-900 hover:underline">
                      {product.name}
                    </Link>
                    <p className="mt-0.5 text-xs font-bold text-clay">{formatVND(lineTotal)}</p>
                    {qty >= product.stock && <p className="text-[10px] text-red-700">Max available: {product.stock}</p>}
                  </div>
                  <div className="flex items-center gap-1 rounded-xl border border-stone-200 bg-white px-1 text-sm font-bold">
                    <button onClick={() => setCartQty(id, qty - 1)} className="px-2 py-1 text-stone-500 hover:text-black" aria-label={`Decrease ${product.name}`}>
                      −
                    </button>
                    <span className="w-5 text-center" aria-live="polite">
                      {qty}
                    </span>
                    <button
                      onClick={() => setCartQty(id, Math.min(qty + 1, product.stock, 50))}
                      disabled={qty >= product.stock}
                      className="px-2 py-1 text-stone-500 hover:text-black disabled:opacity-30"
                      aria-label={`Increase ${product.name}`}
                    >
                      +
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="space-y-3 border-t px-6 py-5 text-sm">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal</span>
                <span>{formatVND(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>VAT ({Math.round(config.vatRate * 100)}%)</span>
                <span>{formatVND(vat)}</span>
              </div>
              <div className="flex justify-between border-t pt-2 font-bold">
                <span>Estimated total</span>
                <span className="text-clay">{formatVND(cartSubtotal + vat)}</span>
              </div>
              <p className="text-[11px] text-stone-500">Shipping is calculated at checkout.</p>
              <button
                className={`${btn.primary} w-full py-3.5`}
                onClick={() => {
                  setCartOpen(false);
                  navigate('/checkout');
                }}
              >
                Checkout →
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
