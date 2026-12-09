import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router-dom';
import { useStore } from '../../context/StoreContext.jsx';
import { ORDER_FLOW, ORDER_STATUS_META, PAYMENT_STATUS_META, formatDateTime, formatVND } from '../../lib/format.js';
import { Badge, Spinner, inputCls } from '../../components/ui.jsx';

const NEXT_ACTION = {
  PENDING: ['CONFIRMED', 'Confirm order'],
  CONFIRMED: ['PACKED', 'Mark packed'],
  PACKED: ['SHIPPING', 'Hand to courier'],
  SHIPPING: ['DELIVERED', 'Mark delivered'],
};

export default function AdminOrders() {
  const { adminApi } = useOutletContext();
  const { toast, loadProducts } = useStore();
  const [params, setParams] = useSearchParams();
  const status = params.get('status') || '';
  const claims = params.get('claims') === 'open';
  const [search, setSearch] = useState('');
  const [orders, setOrders] = useState(null);
  const [busyCode, setBusyCode] = useState('');

  const load = useCallback(() => {
    const qs = new URLSearchParams();
    if (status) qs.set('status', status);
    if (claims) qs.set('claims', 'open');
    if (search.trim()) qs.set('search', search.trim());
    return adminApi(`/orders?${qs}`)
      .then(setOrders)
      .catch((e) => toast(e.message, 'error'));
  }, [adminApi, status, claims, search, toast]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const run = async (code, path, body, message) => {
    setBusyCode(code);
    try {
      const updated = await adminApi(path, { method: 'PATCH', body });
      setOrders((list) => list.map((o) => (o.orderCode === code ? updated : o)));
      toast(message);
      if (body.status === 'CANCELLED') loadProducts();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusyCode('');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-3xl font-bold">Orders & payments</h1>
        <p className="text-sm text-stone-500">Move each order through the fulfilment steps. Customers see every update on their order page.</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {['', ...ORDER_FLOW, 'CANCELLED'].map((s) => (
          <button
            key={s || 'all'}
            onClick={() => setParams(s ? { status: s } : {}, { replace: true })}
            aria-pressed={!claims && status === s}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${!claims && status === s ? 'bg-stone-900 text-white' : 'bg-white text-stone-700'}`}
          >
            {s ? ORDER_STATUS_META[s].short : 'All'}
          </button>
        ))}
        <button
          onClick={() => setParams({ claims: 'open' }, { replace: true })}
          aria-pressed={claims}
          className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${claims ? 'bg-red-700 text-white' : 'bg-red-50 text-red-800'}`}
        >
          🛡️ Open claims
        </button>
        <label htmlFor="ao-search" className="sr-only">
          Search orders
        </label>
        <input id="ao-search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Order code, name or phone…" className={`${inputCls} ml-auto max-w-xs bg-white`} />
      </div>

      {!orders ? (
        <div className="flex justify-center py-20 text-clay">
          <Spinner className="h-8 w-8" />
        </div>
      ) : orders.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-stone-300 bg-white p-10 text-center text-sm text-stone-500">No orders found.</p>
      ) : (
        <ul className="space-y-3">
          {orders.map((o) => {
            const next = NEXT_ACTION[o.status];
            const busy = busyCode === o.orderCode;
            return (
              <li key={o.orderCode} className="rounded-3xl border border-stone-200 bg-white p-5 text-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link to={`/orders/${o.orderCode}`} className="font-bold text-forest hover:underline">
                        {o.orderCode}
                      </Link>
                      <Badge tone={ORDER_STATUS_META[o.status].tone}>{ORDER_STATUS_META[o.status].label}</Badge>
                      <Badge tone={PAYMENT_STATUS_META[o.paymentStatus].tone}>
                        {o.paymentMethod === 'BANK_QR' ? 'VietQR' : 'COD'} · {PAYMENT_STATUS_META[o.paymentStatus].label}
                      </Badge>
                      {o.taxCode && <Badge tone="bg-purple-100 text-purple-900">B2B · {o.taxCode}</Badge>}
                      {o.discountAmount > 0 && <Badge tone="bg-emerald-100 text-emerald-900">−{Math.round(o.discountRate * 100)}% volume</Badge>}
                      {(o.giftMessage || o.giftWrap !== 'none') && <Badge tone="bg-rose-100 text-rose-900">🎁 Gift{o.giftMessage ? ' + card' : ''}</Badge>}
                      {o.claimStatus && (
                        <Badge tone={o.claimStatus === 'REQUESTED' ? 'bg-red-100 text-red-900' : 'bg-stone-100 text-stone-700'}>🛡️ Claim {o.claimStatus.toLowerCase()}</Badge>
                      )}
                    </div>
                    <p>
                      <strong>{o.customerName}</strong> · {o.phone} · <span className="text-stone-500">{formatDateTime(o.createdAt)}</span>
                    </p>
                    <p className="text-stone-600">{o.address}</p>
                    <p className="text-stone-600">{o.items.map((it) => `${it.name} × ${it.qty}`).join(', ')}</p>
                    {o.note && <p className="text-xs italic text-stone-500">Customer note: {o.note}</p>}
                    {o.giftMessage && (
                      <p className="text-xs text-rose-900">
                        🖋️ Card to write: “{o.giftMessage.split(/\r?\n/).join(' — ')}”{o.giftFrom ? ` — signed ${o.giftFrom}` : ''}
                      </p>
                    )}
                  </div>
                  <p className="text-lg font-bold text-clay">{formatVND(o.totalAmount)}</p>
                </div>

                {o.claimStatus === 'REQUESTED' && (
                  <div className="mt-3 space-y-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-xs text-red-950">
                    <p>
                      <strong>Breakage claim:</strong> {o.claimNote}
                    </p>
                    <div className="flex gap-2">
                      <button
                        disabled={busy}
                        onClick={() => run(o.orderCode, `/orders/${o.orderCode}/claim`, { decision: 'APPROVED' }, `${o.orderCode}: replacement approved`)}
                        className="rounded-xl bg-forest px-3 py-1.5 font-bold text-white disabled:opacity-50"
                      >
                        Approve – send replacement
                      </button>
                      <button
                        disabled={busy}
                        onClick={() => run(o.orderCode, `/orders/${o.orderCode}/claim`, { decision: 'REJECTED' }, `${o.orderCode}: claim rejected`)}
                        className="rounded-xl bg-white px-3 py-1.5 font-bold text-red-800 ring-1 ring-red-200 disabled:opacity-50"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-3">
                  {busy && <Spinner className="h-4 w-4 text-clay" />}
                  {next && (
                    <button
                      disabled={busy}
                      onClick={() => run(o.orderCode, `/orders/${o.orderCode}/status`, { status: next[0] }, `${o.orderCode}: ${ORDER_STATUS_META[next[0]].label}`)}
                      className="rounded-xl bg-forest px-3.5 py-2 text-xs font-bold text-white hover:bg-forest-dark disabled:opacity-50"
                    >
                      {next[1]} →
                    </button>
                  )}
                  {o.paymentMethod === 'BANK_QR' && ['UNPAID', 'AWAITING_CONFIRMATION'].includes(o.paymentStatus) && o.status !== 'CANCELLED' && (
                    <button
                      disabled={busy}
                      onClick={() => run(o.orderCode, `/orders/${o.orderCode}/payment`, { paymentStatus: 'PAID' }, `${o.orderCode}: payment confirmed`)}
                      className="rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-stone-950 hover:bg-amber-400 disabled:opacity-50"
                    >
                      Confirm payment received
                    </button>
                  )}
                  {!['DELIVERED', 'CANCELLED'].includes(o.status) && (
                    <button
                      disabled={busy}
                      onClick={() => window.confirm(`Cancel order ${o.orderCode}? Stock will be returned.`) && run(o.orderCode, `/orders/${o.orderCode}/status`, { status: 'CANCELLED' }, `${o.orderCode} cancelled`)}
                      className="rounded-xl bg-red-50 px-3.5 py-2 text-xs font-bold text-red-700 hover:bg-red-100 disabled:opacity-50"
                    >
                      Cancel
                    </button>
                  )}
                  <Link to={`/orders/${o.orderCode}/invoice`} className="ml-auto text-xs font-semibold text-stone-600 underline">
                    {o.taxCode ? 'VAT invoice' : 'Receipt'}
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
