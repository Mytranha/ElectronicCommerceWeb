import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import QRCode from 'qrcode';
import { useStore } from '../context/StoreContext.jsx';
import { api } from '../lib/api.js';
import { ORDER_STATUS_META, PAYMENT_STATUS_META, formatDateTime, formatVND } from '../lib/format.js';
import OrderTimeline from '../components/OrderTimeline.jsx';
import OrderTotals from '../components/OrderTotals.jsx';
import GiftCard from '../components/GiftCard.jsx';
import { Badge, EmptyState, Spinner, btn, inputCls } from '../components/ui.jsx';

export function splitGiftMessage(text) {
  const lines = String(text || '').split('\n');
  return lines.length > 1 ? { headline: lines[0], message: lines.slice(1).join('\n') } : { headline: '', message: lines[0] };
}

const CLAIM_META = {
  REQUESTED: { label: 'Claim under review', tone: 'bg-amber-100 text-amber-900' },
  APPROVED: { label: 'Claim approved – replacement on the way', tone: 'bg-emerald-100 text-emerald-900' },
  REJECTED: { label: 'Claim declined', tone: 'bg-stone-200 text-stone-700' },
};

function ClaimPanel({ order, windowDays, onSubmit, busy }) {
  const [note, setNote] = useState('');
  const [open, setOpen] = useState(false);
  if (order.status !== 'DELIVERED') return null;
  if (order.claimStatus) {
    const meta = CLAIM_META[order.claimStatus];
    return (
      <div className="space-y-2 rounded-3xl border border-stone-200 bg-white p-6 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-xl font-bold">🛡️ Breakage insurance</h2>
          <Badge tone={meta.tone}>{meta.label}</Badge>
        </div>
        <p><span className="text-stone-500">Your report:</span> {order.claimNote}</p>
        {order.claimResolution && <p className="rounded-xl bg-cream p-3"><span className="text-stone-500">V-CraftHub:</span> {order.claimResolution}</p>}
      </div>
    );
  }
  const delivered = order.history.find((h) => h.status === 'DELIVERED');
  const daysLeft = delivered ? windowDays - Math.floor((Date.now() - new Date(delivered.at).getTime()) / 86400000) : windowDays;
  if (daysLeft <= 0) return null;
  return (
    <div className="space-y-3 rounded-3xl border border-stone-200 bg-white p-6 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-serif text-xl font-bold">🛡️ Breakage insurance</h2>
        <span className="text-xs text-stone-500">{daysLeft} day{daysLeft === 1 ? '' : 's'} left to report damage</span>
      </div>
      {!open ? (
        <p className="text-stone-700">
          Anything arrived cracked or broken?{' '}
          <button onClick={() => setOpen(true)} className="font-bold text-clay underline">
            Report it here
          </button>{' '}
          and we send a free replacement.
        </p>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit(note);
          }}
          className="space-y-2"
        >
          <label htmlFor="claim-note" className="block text-xs font-bold uppercase tracking-wider text-stone-600">
            What is damaged?
          </label>
          <textarea id="claim-note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} className={inputCls} placeholder="e.g. The vase has a crack along the rim; the box corner was crushed." />
          <button disabled={busy || note.trim().length < 10} className={btn.primary}>
            Send claim
          </button>
        </form>
      )}
    </div>
  );
}

function PassportPanel({ order }) {
  const [expanded, setExpanded] = useState(false);
  const certs = order.certificates || [];
  if (!certs.length) return null;
  const groups = [...certs.reduce((m, c) => m.set(c.productId, [...(m.get(c.productId) || []), c]), new Map())];
  const voided = order.status === 'CANCELLED';
  return (
    <div className="space-y-3 rounded-3xl border border-stone-200 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-serif text-xl font-bold">🪪 Craft Passport</h2>
          <p className="text-xs text-stone-500">One numbered certificate of authenticity per piece. Anyone can scan it to check it is genuine.</p>
        </div>
        {!voided && (
          <Link to={`/orders/${order.orderCode}/certificates`} className={btn.dark}>
            View & print certificates
          </Link>
        )}
      </div>
      <ul className="space-y-2 text-sm">
        {groups.map(([productId, list]) => (
          <li key={productId} className="rounded-xl bg-cream px-3 py-2.5">
            <p className="font-semibold">
              {list[0].productName} <span className="font-normal text-stone-500">· {list.length} piece{list.length > 1 ? 's' : ''}</span>
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {(expanded ? list : list.slice(0, 4)).map((c) =>
                voided ? (
                  <span key={c.serial} className="whitespace-nowrap rounded-md bg-white px-2 py-0.5 font-mono text-[11px] text-stone-400 line-through">
                    {c.serial}
                  </span>
                ) : (
                  <Link key={c.serial} to={`/verify/${c.serial}`} className="whitespace-nowrap rounded-md bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-forest ring-1 ring-stone-200 hover:underline">
                    {c.serial}
                  </Link>
                )
              )}
              {!expanded && list.length > 4 && (
                <button onClick={() => setExpanded(true)} className="text-[11px] font-semibold text-stone-600 underline">
                  +{list.length - 4} more
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PaymentPanel({ order, bank, onNotify, busy }) {
  const [qr, setQr] = useState('');
  useEffect(() => {
    // Simulated VietQR payload: bank, account, amount and the order code as transfer content.
    const payload = `VCH-DEMO|${bank?.bankName}|${bank?.accountNumber}|${order.totalAmount}|${order.orderCode}`;
    QRCode.toDataURL(payload, { width: 220, margin: 1, color: { dark: '#1B4D3E', light: '#FFFFFF' } }).then(setQr);
  }, [order, bank]);

  if (order.paymentMethod !== 'BANK_QR') {
    return (
      <div className="rounded-3xl border border-stone-200 bg-white p-6">
        <h2 className="font-serif text-xl font-bold">Payment</h2>
        <p className="mt-2 text-sm text-stone-700">
          💵 Cash on delivery: please prepare <strong>{formatVND(order.totalAmount)}</strong> for the courier.
        </p>
      </div>
    );
  }
  return (
    <div className="space-y-4 rounded-3xl border border-stone-200 bg-white p-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-serif text-xl font-bold">Bank transfer (VietQR)</h2>
        <Badge tone={PAYMENT_STATUS_META[order.paymentStatus].tone}>{PAYMENT_STATUS_META[order.paymentStatus].label}</Badge>
      </div>
      {order.paymentStatus === 'UNPAID' && order.status !== 'CANCELLED' ? (
        <div className="grid items-center gap-5 sm:grid-cols-[auto_1fr]">
          {qr ? <img src={qr} alt={`Payment QR code for order ${order.orderCode}`} className="mx-auto h-48 w-48 rounded-2xl border" /> : <Spinner />}
          <dl className="space-y-1.5 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-stone-500">Bank</dt><dd className="font-semibold">{bank?.bankName}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-stone-500">Account</dt><dd className="font-mono font-semibold">{bank?.accountNumber}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-stone-500">Name</dt><dd className="font-semibold">{bank?.accountName}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-stone-500">Amount</dt><dd className="font-bold text-clay">{formatVND(order.totalAmount)}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-stone-500">Transfer content</dt><dd className="font-mono font-bold">{order.orderCode}</dd></div>
            <button onClick={onNotify} disabled={busy} className={`${btn.dark} mt-3 w-full`}>
              {busy && <Spinner className="h-4 w-4" />} I have transferred
            </button>
            <p className="text-[11px] text-stone-500">Demo account — do not send real money.</p>
          </dl>
        </div>
      ) : order.paymentStatus === 'AWAITING_CONFIRMATION' ? (
        <p className="text-sm text-stone-700">Thanks! The store is verifying your transfer. The status updates here once it is confirmed.</p>
      ) : (
        <p className="text-sm text-stone-700">{order.paymentStatus === 'PAID' ? '✓ Payment received. Thank you!' : 'This payment has been refunded.'}</p>
      )}
    </div>
  );
}

export default function OrderDetailPage() {
  const { code } = useParams();
  const location = useLocation();
  const { customer, admin, requireCustomer, saveCustomer, config, toast, loadProducts } = useStore();
  const [order, setOrder] = useState(null);
  const [state, setState] = useState('loading');
  const [busy, setBusy] = useState(false);
  const token = admin?.token || customer?.token;

  const load = useCallback(async () => {
    if (!token) return setState('locked');
    try {
      setOrder(await api(`/orders/${encodeURIComponent(code)}`, { token }));
      setState('ready');
    } catch (err) {
      if (err.status === 401 && !admin) {
        saveCustomer(null);
        setState('locked');
      } else setState(err.status === 404 ? 'missing' : 'error');
    }
  }, [code, token, admin, saveCustomer]);

  useEffect(() => {
    load();
  }, [load]);

  const act = async (path, success, body) => {
    setBusy(true);
    try {
      const updated = await api(path, { method: 'POST', token, body });
      setOrder((prev) => ({ ...updated, certificates: updated.certificates || prev.certificates }));
      toast(success);
      loadProducts();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  if (state === 'locked')
    return (
      <div className="mx-auto max-w-2xl px-6 py-16">
        <EmptyState
          title="Sign in to view this order"
          text="Orders are private. Sign in with the phone number used for this order."
          action={
            <button className={btn.primary} onClick={() => requireCustomer()}>
              Sign in with phone
            </button>
          }
        />
      </div>
    );
  if (state === 'loading')
    return (
      <div className="flex justify-center py-32 text-clay">
        <Spinner className="h-8 w-8" />
      </div>
    );
  if (state !== 'ready')
    return (
      <div className="mx-auto max-w-2xl px-6 py-16">
        <EmptyState
          title={state === 'missing' ? 'Order not found' : 'Could not load this order'}
          text={state === 'missing' ? 'This order does not exist or belongs to another phone number.' : 'Please try again.'}
          action={
            <Link to="/orders" className={btn.dark}>
              My orders
            </Link>
          }
        />
      </div>
    );

  const canCancel = !admin && ['PENDING', 'CONFIRMED'].includes(order.status);
  const shipping = config.shippingOptions.find((o) => o.id === order.shippingMethod);
  const wrap = (config.giftWraps || []).find((w) => w.id === order.giftWrap);
  const card = order.giftMessage ? splitGiftMessage(order.giftMessage) : null;

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6">
      {location.state?.justPlaced && (
        <div className="rounded-3xl bg-forest p-6 text-white" role="status">
          <p className="font-serif text-2xl font-bold">🎉 Thank you, your order is placed!</p>
          <p className="mt-1 text-sm text-stone-200">
            Order code <strong>{order.orderCode}</strong>. We’ll send delivery updates to {order.phone}.
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link to={admin ? '/admin/orders' : '/orders'} className="text-xs font-semibold text-stone-500 hover:underline">
            ← {admin ? 'All orders' : 'My orders'}
          </Link>
          <h1 className="font-serif text-3xl font-bold">Order {order.orderCode}</h1>
          <p className="text-sm text-stone-500">Placed {formatDateTime(order.createdAt)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to={`/orders/${order.orderCode}/invoice`} className={btn.ghost}>
            🧾 {order.taxCode ? 'VAT e-invoice' : 'Receipt'}
          </Link>
          {canCancel && (
            <button
              className={`${btn.ghost} border-red-300 text-red-700 hover:bg-red-50`}
              disabled={busy}
              onClick={() => window.confirm('Cancel this order? Reserved items will be released.') && act(`/orders/${order.orderCode}/cancel`, 'Order cancelled.')}
            >
              Cancel order
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4 rounded-3xl border border-stone-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-xl font-bold">Delivery progress</h2>
          <Badge tone={ORDER_STATUS_META[order.status].tone}>{ORDER_STATUS_META[order.status].label}</Badge>
        </div>
        <OrderTimeline order={order} />
        {order.trackingNote && <p className="rounded-xl bg-sky-50 p-3 text-sm text-sky-950">📦 {order.trackingNote}</p>}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <PaymentPanel order={order} bank={config.bankAccount} busy={busy} onNotify={() => act(`/orders/${order.orderCode}/payment/notify`, 'Thanks! We will confirm your transfer shortly.')} />

        <div className="space-y-2 rounded-3xl border border-stone-200 bg-white p-6 text-sm">
          <h2 className="font-serif text-xl font-bold">Delivery details</h2>
          <p><span className="text-stone-500">Recipient:</span> <strong>{order.customerName}</strong></p>
          <p><span className="text-stone-500">Phone:</span> {order.phone}</p>
          <p><span className="text-stone-500">Address:</span> {order.address}</p>
          <p><span className="text-stone-500">Shipping:</span> {shipping?.label || order.shippingMethod}</p>
          {order.note && <p><span className="text-stone-500">Note:</span> {order.note}</p>}
          {order.taxCode && (
            <p><span className="text-stone-500">Company:</span> {order.companyName} · Tax code {order.taxCode}</p>
          )}
        </div>
      </div>

      <ClaimPanel order={order} windowDays={config.claimWindowDays || 7} busy={busy} onSubmit={(note) => act(`/orders/${order.orderCode}/claim`, 'Claim sent. We will reply within 24 hours.', { note })} />

      <PassportPanel order={order} />

      {(card || (wrap && wrap.id !== 'none')) && (
        <div className="grid gap-6 rounded-3xl border border-stone-200 bg-white p-6 md:grid-cols-2">
          <div className="space-y-2 text-sm">
            <h2 className="font-serif text-xl font-bold">🎁 Gift presentation</h2>
            {wrap && <p><span className="text-stone-500">Wrapping:</span> <strong>{wrap.label}</strong> — {wrap.description}</p>}
            {card ? <p className="text-stone-600">Our calligrapher hand-writes this card and places it on top of the gift.</p> : <p className="text-stone-500">No card.</p>}
          </div>
          {card && <GiftCard headline={card.headline} message={card.message} from={order.giftFrom} />}
        </div>
      )}

      <div className="rounded-3xl border border-stone-200 bg-white p-6">
        <h2 className="mb-3 font-serif text-xl font-bold">Items</h2>
        <ul className="divide-y text-sm">
          {order.items.map((it) => (
            <li key={it.id} className="flex justify-between gap-3 py-2">
              <Link to={`/product/${it.id}`} className="hover:underline">
                {it.name} <span className="text-stone-500">× {it.qty}</span>
              </Link>
              <span className="font-semibold">{formatVND(it.price * it.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 border-t pt-3">
          <OrderTotals
            subtotal={order.subtotal}
            discountRate={order.discountRate}
            discountAmount={order.discountAmount}
            giftWrapFee={order.giftWrapFee}
            giftWrapLabel={wrap?.label}
            vatAmount={order.vatAmount}
            shippingFee={order.shippingFee}
            totalAmount={order.totalAmount}
          />
        </div>
      </div>
    </div>
  );
}
