import { useEffect, useRef, useState } from 'react';

export const btn = {
  primary:
    'inline-flex items-center justify-center gap-2 rounded-full bg-clay px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-clay-dark disabled:cursor-not-allowed disabled:opacity-50',
  dark: 'inline-flex items-center justify-center gap-2 rounded-full bg-forest px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-forest-dark disabled:cursor-not-allowed disabled:opacity-50',
  ghost:
    'inline-flex items-center justify-center gap-2 rounded-full border border-stone-300 bg-white px-5 py-2.5 text-xs font-bold text-stone-800 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-50',
  small:
    'inline-flex items-center justify-center gap-1 rounded-full bg-clay px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-clay-dark disabled:cursor-not-allowed disabled:bg-stone-300',
};

export const inputCls =
  'w-full rounded-xl border border-stone-300 bg-cream px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-clay focus:outline-none focus:ring-2 focus:ring-clay/20';

export const labelCls = 'mb-1 block text-[11px] font-bold uppercase tracking-wider text-stone-600';

export function Field({ label, hint, error, children, htmlFor }) {
  return (
    <div>
      {label && (
        <label htmlFor={htmlFor} className={labelCls}>
          {label}
        </label>
      )}
      {children}
      {error ? <p className="mt-1 text-xs font-medium text-red-700">{error}</p> : hint ? <p className="mt-1 text-xs text-stone-500">{hint}</p> : null}
    </div>
  );
}

export function Stars({ value = 0, size = 'text-sm', label = true, count }) {
  const full = Math.round(value);
  return (
    <span className="inline-flex items-center gap-1" aria-label={`Rated ${value} out of 5`}>
      <span className={`${size} leading-none tracking-tight text-amber-500`} aria-hidden="true">
        {'★'.repeat(full)}
        <span className="text-stone-300">{'★'.repeat(5 - full)}</span>
      </span>
      {label && (
        <span className="text-xs text-stone-500">
          {value ? value.toFixed(1) : 'No reviews'}
          {count ? ` (${count})` : ''}
        </span>
      )}
    </span>
  );
}

export function Badge({ children, tone = 'bg-stone-100 text-stone-700', className = '' }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${tone} ${className}`}>{children}</span>;
}

export function Spinner({ className = 'h-5 w-5' }) {
  return <span className={`inline-block animate-spin rounded-full border-2 border-current border-r-transparent ${className}`} role="status" aria-label="Loading" />;
}

const PLACEHOLDER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='%23EDE4D8'/%3E%3Ctext x='200' y='160' font-family='Georgia' font-size='22' fill='%239E3B1E' text-anchor='middle'%3EV-CraftHub%3C/text%3E%3C/svg%3E";

export function ProductImage({ src, alt, className }) {
  const [failed, setFailed] = useState(false);
  return <img src={failed || !src ? PLACEHOLDER : src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={className} />;
}

export function Modal({ open, onClose, title, children, wide = false }) {
  const ref = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && closeRef.current?.();
    document.addEventListener('keydown', onKey);
    // Focus the dialog once when it opens, unless a field inside already has focus (autoFocus).
    if (!ref.current?.contains(document.activeElement)) ref.current?.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`max-h-[92vh] w-full overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl outline-none sm:p-8 ${wide ? 'max-w-3xl' : 'max-w-md'}`}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 className="font-serif text-2xl font-bold text-stone-900">{title}</h2>
          {onClose && (
            <button onClick={onClose} aria-label="Close" className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-stone-100 text-sm hover:bg-stone-200">
              ✕
            </button>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}

export function EmptyState({ title, text, action }) {
  return (
    <div className="rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
      <p className="font-serif text-xl font-bold text-stone-900">{title}</p>
      {text && <p className="mx-auto mt-2 max-w-md text-sm text-stone-600">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function StockLabel({ stock }) {
  if (stock <= 0) return <Badge tone="bg-stone-800 text-white">Sold out</Badge>;
  if (stock <= 5) return <Badge tone="bg-red-100 text-red-800">Only {stock} left</Badge>;
  return <Badge tone="bg-emerald-100 text-emerald-800">In stock</Badge>;
}
