import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import QRCode from 'qrcode';
import { useStore } from '../context/StoreContext.jsx';
import { api } from '../lib/api.js';
import { formatDate } from '../lib/format.js';
import { journeyFor, verifyUrl } from '../lib/craft.js';
import { EmptyState, Spinner, btn } from '../components/ui.jsx';

function CertificateCard({ cert }) {
  const [qr, setQr] = useState('');
  useEffect(() => {
    QRCode.toDataURL(verifyUrl(cert.serial), { width: 180, margin: 1, color: { dark: '#1B4D3E', light: '#FFFFFF' } }).then(setQr);
  }, [cert.serial]);
  const steps = journeyFor(cert.category);
  return (
    <article className="cert-card relative overflow-hidden rounded-3xl border-4 border-double border-[#B8892F] bg-[#FBF7EF] p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#B8892F]/40 pb-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-clay">V-CraftHub · Craft Passport</p>
          <h2 className="font-serif text-2xl font-bold text-stone-900">Certificate of Authenticity</h2>
          <p className="font-script text-lg text-forest">Chứng nhận hàng thủ công chính hiệu</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500">Serial</p>
          <p className="font-mono text-lg font-bold tracking-wider">{cert.serial}</p>
          <p className="text-xs text-stone-500">Piece {cert.unitNo} of {cert.unitsInLine}</p>
        </div>
      </div>
      <div className="mt-5 grid gap-6 sm:grid-cols-[1fr_auto]">
        <div className="space-y-3 text-sm">
          <p className="font-serif text-xl font-bold leading-snug">{cert.productName}</p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
            <dt className="text-stone-500">Craft village</dt>
            <dd className="font-semibold">{cert.village}</dd>
            <dt className="text-stone-500">Artisan</dt>
            <dd className="font-semibold">{cert.artisan}</dd>
            <dt className="text-stone-500">OCOP rating</dt>
            <dd className="font-semibold text-amber-600">{'★'.repeat(cert.ocop)} <span className="text-stone-700">{cert.ocop}-star</span></dd>
            <dt className="text-stone-500">Issued</dt>
            <dd className="font-semibold">{formatDate(cert.issuedAt)}</dd>
          </dl>
          <ol className="flex flex-wrap gap-1.5 pt-2">
            {steps.map(([title], i) => (
              <li key={title} className="rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-stone-600 ring-1 ring-stone-200">
                {i + 1}. {title}
              </li>
            ))}
          </ol>
        </div>
        <div className="text-center">
          {qr ? <img src={qr} alt={`QR code to verify ${cert.serial}`} className="mx-auto h-36 w-36 rounded-xl border bg-white p-1" /> : <Spinner />}
          <p className="mt-1 text-[10px] font-semibold text-stone-500">Scan to verify</p>
        </div>
      </div>
      <p className="mt-5 border-t border-[#B8892F]/40 pt-3 text-[10px] leading-relaxed text-stone-500">
        This piece was hand-made in a Vietnamese craft village and sold by V-CraftHub. Check this serial at {window.location.host}/verify. A copy or a serial that shows “void” is not genuine.
      </p>
    </article>
  );
}

export default function CertificatesPage() {
  const { code } = useParams();
  const { customer, admin, openSignIn } = useStore();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const token = admin?.token || customer?.token;

  useEffect(() => {
    if (!token) return;
    api(`/orders/${encodeURIComponent(code)}`, { token })
      .then(setOrder)
      .catch((err) => setError(err.message));
  }, [code, token]);

  if (!token)
    return (
      <div className="mx-auto max-w-2xl px-6 py-16">
        <EmptyState title="Sign in to see these certificates" action={<button className={btn.primary} onClick={openSignIn}>Sign in with phone</button>} />
      </div>
    );
  if (error) return <div className="mx-auto max-w-2xl px-6 py-16"><EmptyState title="Certificates not available" text={error} /></div>;
  if (!order)
    return (
      <div className="flex justify-center py-32 text-clay">
        <Spinner className="h-8 w-8" />
      </div>
    );

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to={`/orders/${order.orderCode}`} className="text-sm font-semibold text-stone-600 hover:underline">
            ← Back to order
          </Link>
          <h1 className="font-serif text-3xl font-bold">Craft Passport · {order.orderCode}</h1>
          <p className="text-sm text-stone-500">{order.certificates.length} numbered certificate{order.certificates.length === 1 ? '' : 's'}, one per piece. They are also printed and placed in the box.</p>
        </div>
        <button onClick={() => window.print()} className={btn.dark}>
          Print / Save as PDF
        </button>
      </div>
      <div className="print-area space-y-6">
        {order.certificates.map((c) => (
          <CertificateCard key={c.serial} cert={c} />
        ))}
      </div>
    </div>
  );
}
