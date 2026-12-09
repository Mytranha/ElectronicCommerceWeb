import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { formatVND } from '../lib/format.js';
import { ProductImage, Stars, btn } from './ui.jsx';

export default function ProductCard({ product, compact = false }) {
  const { addToCart, admin } = useStore();
  const soldOut = product.stock <= 0;
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-stone-200/80 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <Link to={`/product/${product.id}`} className="block">
        <div className={`relative overflow-hidden bg-stone-100 ${compact ? 'h-48' : 'h-60'}`}>
          <ProductImage src={product.image} alt={product.name} className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${soldOut ? 'opacity-60 grayscale' : ''}`} />
          <span className="absolute left-3 top-3 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-extrabold text-stone-950">OCOP {product.ocop}★</span>
          {soldOut && <span className="absolute right-3 top-3 rounded-full bg-stone-900 px-2.5 py-0.5 text-[10px] font-bold text-white">Sold out</span>}
          {!soldOut && product.stock <= 5 && (
            <span className="absolute right-3 top-3 rounded-full bg-red-700 px-2.5 py-0.5 text-[10px] font-bold text-white">Only {product.stock} left</span>
          )}
        </div>
        <div className="space-y-1 p-4">
          <p className="text-[11px] font-semibold text-forest">📍 {product.village}</p>
          <h3 className="line-clamp-2 min-h-[2.5rem] font-serif text-sm font-bold text-stone-900">{product.name}</h3>
          <Stars value={product.rating} count={product.reviewCount} size="text-xs" />
        </div>
      </Link>
      <div className="mt-auto flex items-center justify-between border-t border-stone-100 px-4 pb-4 pt-3">
        <span className="text-sm font-bold text-clay">{formatVND(product.price)}</span>
        {!admin && (
          <button onClick={() => addToCart(product)} disabled={soldOut} className={btn.small} aria-label={`Add ${product.name} to cart`}>
            {soldOut ? 'Sold out' : '+ Add'}
          </button>
        )}
      </div>
    </article>
  );
}
