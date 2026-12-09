import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../lib/api.js';
import { formatDate } from '../lib/format.js';
import { journeyFor } from '../lib/craft.js';
import { ProductImage, Spinner, btn, inputCls } from '../components/ui.jsx';

const DEMO_SERIAL = 'VC-CE26-CHUDAU';

// Public page: anyone holding a V-CraftHub piece can check its Craft Passport serial.
export default function VerifyPage() {
  const { serial } = useParams();
  const navigate = useNavigate();
  const [input, setInput] = useState(serial || '');
  const [state, setState] = useState(serial ? 'loading' : 'idle');
  const [data, setData] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    setInput(serial || '');
    if (!serial) {
      setState('idle');
      return;
    }
    setState('loading');
    api(`/certificates/${encodeURIComponent(serial)}`)
      .then((d) => {
        setData(d);
        setState(d.status === 'VALID' ? 'valid' : 'void');
      })
      .catch((err) => {
        setMessage(err.message);
        setState(err.status === 404 ? 'unknown' : 'error');
      });
  }, [serial]);

  const submit = (e) => {
    e.preventDefault();
    const s = input.trim().toUpperCase();
    if (s) navigate(`/verify/${s}`);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6">
      <div className="space-y-3 rounded-3xl bg-gradient-to-r from-forest to-[#0F2E25] p-8 text-white shadow-xl md:p-10">
        <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider">Anti-counterfeit · Craft Passport</span>
        <h1 className="font-serif text-3xl font-bold md:text-4xl">Is this piece genuine?</h1>
        <p className="max-w-2xl text-sm text-stone-200">
          Fake “Bat Trang” ceramics and machine-made “Van Phuc” silk are common. Every piece sold by V-CraftHub carries a numbered certificate. Scan its QR code or type the serial below to see who made it and where.
        </p>
        <form onSubmit={submit} className="flex max-w-xl flex-col gap-2 pt-2 sm:flex-row">
          <label htmlFor="verify-serial" className="sr-only">
            Certificate serial
          </label>
          <input id="verify-serial" value={input} onChange={(e) => setInput(e.target.value)} placeholder="e.g. VC-CE26-7K2M9Q" className={`${inputCls} bg-white font-mono uppercase`} />
          <button className="rounded-full bg-amber-400 px-6 py-3 text-xs font-bold uppercase tracking-wider text-stone-950 hover:bg-amber-300">Verify</button>
        </form>
        {state === 'idle' && (
          <p className="text-xs text-stone-300">
            No certificate at hand?{' '}
            <Link to={`/verify/${DEMO_SERIAL}`} className="font-bold text-white underline">
              Try a sample: {DEMO_SERIAL}
            </Link>
          </p>
        )}
      </div>

      {state === 'loading' && (
        <div className="flex justify-center py-10 text-clay">
          <Spinner className="h-8 w-8" />
        </div>
      )}

      {(state === 'unknown' || state === 'error') && (
        <div className="rounded-3xl border-2 border-red-300 bg-red-50 p-6 text-red-950" role="alert">
          <p className="font-serif text-2xl font-bold">✗ Not found in our registry</p>
          <p className="mt-1 text-sm">{state === 'unknown' ? 'This serial was never issued by V-CraftHub. The piece may be a copy, or the serial was mistyped.' : message}</p>
          <p className="mt-2 text-xs">Please check the letters again, or contact us with a photo of the certificate.</p>
        </div>
      )}

      {(state === 'valid' || state === 'void') && data && (
        <div className="space-y-6">
          <div className={`rounded-3xl border-2 p-6 ${state === 'valid' ? 'border-emerald-300 bg-emerald-50 text-emerald-950' : 'border-amber-300 bg-amber-50 text-amber-950'}`} role="status">
            <p className="font-serif text-2xl font-bold">{state === 'valid' ? '✓ Genuine V-CraftHub piece' : '⚠ Certificate void'}</p>
            <p className="mt-1 text-sm">
              {state === 'valid'
                ? `Serial ${data.serial} was issued on ${formatDate(data.issuedAt)} for piece ${data.unitNo} of ${data.unitsInLine}${data.ownerHint ? `, sold to ${data.ownerHint}` : ''}${data.deliveredAt ? ` and delivered on ${formatDate(data.deliveredAt)}` : ''}.`
                : `Serial ${data.serial} belonged to an order that was cancelled. A piece showing this serial was not sold by V-CraftHub.`}
            </p>
          </div>

          <div className="grid gap-6 rounded-3xl border border-stone-200 bg-white p-6 md:grid-cols-[220px_1fr]">
            <ProductImage src={data.product.image} alt={data.product.name} className="aspect-square w-full rounded-2xl object-cover" />
            <div className="space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-clay">{data.product.category}</p>
              <h2 className="font-serif text-2xl font-bold">{data.product.name}</h2>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                <dt className="text-stone-500">Craft village</dt>
                <dd className="font-semibold">📍 {data.product.village}</dd>
                <dt className="text-stone-500">Artisan</dt>
                <dd className="font-semibold">{data.product.artisan}</dd>
                <dt className="text-stone-500">OCOP</dt>
                <dd className="font-semibold text-amber-600">{'★'.repeat(data.product.ocop)}</dd>
              </dl>
              {data.product.desc && <p className="text-sm text-stone-600">{data.product.desc}</p>}
              <Link to={`/product/${data.product.id}`} className={btn.ghost}>
                See this product
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-stone-200 bg-white p-6">
            <h3 className="font-serif text-xl font-bold">How this piece was made</h3>
            <ol className="mt-4 grid gap-3 sm:grid-cols-5">
              {journeyFor(data.product.category).map(([title, text], i) => (
                <li key={title} className="rounded-2xl bg-cream p-3 text-xs">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-forest text-xs font-bold text-white">{i + 1}</span>
                  <p className="mt-2 font-bold text-stone-900">{title}</p>
                  <p className="mt-1 text-stone-600">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}
