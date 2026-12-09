import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { api } from '../lib/api.js';
import { ORDER_STATUS_META, PAYMENT_STATUS_META, formatDateTime, formatVND } from '../lib/format.js';
import { Badge, EmptyState, Spinner, btn } from '../components/ui.jsx';

export default function OrdersPage() {
  const { customer, requireCustomer, saveCustomer, admin } = useStore();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!customer) return;
    setError('');
    try {
      setOrders(await api('/orders/mine', { token: customer.token }));
    } catch (err) {
      if (err.status === 401) saveCustomer(null);
      else setError(err.message);
    }
  }, [customer, saveCustomer]);

  useEffect(() => {
    load();
  }, [load]);

  if (admin) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16">
        <EmptyState
          title="Admin mode"
          text="Customer orders are managed from the dashboard."
          action={
            <Link to="/admin/orders" className={btn.dark}>
              Open order management
            </Link>
          }
        />
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16">
        <EmptyState
          title="Track your orders"
          text="Verify the phone number you used at checkout. We will send a one-time code so only you can see your orders."
          action={
            <button className={btn.primary} onClick={() => requireCustomer('Enter the phone number you used when ordering.')}>
              Verify my phone number
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-stone-200 pb-5">
        <div>
          <h1 className="font-serif text-4xl font-bold text-forest">My orders</h1>
          <p className="mt-1 text-sm text-stone-600">
            Orders placed with <strong>{customer.phone}</strong>
          </p>
        </div>
        <button className={btn.ghost} onClick={() => saveCustomer(null)}>
          Use another number
        </button>
      </div>

      {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {orders === null && !error ? (
        <div className="flex justify-center py-16 text-clay">
          <Spinner className="h-8 w-8" />
        </div>
      ) : orders?.length === 0 ? (
        <EmptyState
          title="No orders yet"
          text={`There are no orders for ${customer.phone}.`}
          action={
            <Link to="/shop" className={btn.dark}>
              Start shopping
            </Link>
          }
        />
      ) : (
        <ul className="space-y-4">
          {orders?.map((o) => (
            <li key={o.orderCode}>
              <Link to={`/orders/${o.orderCode}`} className="block rounded-3xl border border-stone-200 bg-white p-5 shadow-sm transition hover:shadow-md">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-forest">Order {o.orderCode}</p>
                    <p className="text-xs text-stone-500">{formatDateTime(o.createdAt)}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge tone={ORDER_STATUS_META[o.status]?.tone}>{ORDER_STATUS_META[o.status]?.label || o.status}</Badge>
                    <Badge tone={PAYMENT_STATUS_META[o.paymentStatus]?.tone}>{PAYMENT_STATUS_META[o.paymentStatus]?.label}</Badge>
                  </div>
                </div>
                <p className="mt-3 line-clamp-1 text-sm text-stone-700">{o.items.map((it) => `${it.name} × ${it.qty}`).join(', ')}</p>
                <div className="mt-3 flex items-center justify-between border-t pt-3 text-sm">
                  <span className="text-stone-500">{o.trackingNote}</span>
                  <span className="font-bold text-clay">{formatVND(o.totalAmount)}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
