import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { api } from '../lib/api.js';
import { formatDateTime, formatVND } from '../lib/format.js';
import { EmptyState, Spinner, btn } from '../components/ui.jsx';

// Printable receipt / VAT e-invoice preview (use the browser's "Save as PDF").
export default function InvoicePage() {
  const { code } = useParams();
  const { customer, admin, requireCustomer } = useStore();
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
        <EmptyState title="Sign in to view this invoice" action={<button className={btn.primary} onClick={() => requireCustomer()}>Sign in with phone</button>} />
      </div>
    );
  if (error) return <div className="mx-auto max-w-2xl px-6 py-16"><EmptyState title="Invoice not available" text={error} /></div>;
  if (!order)
    return (
      <div className="flex justify-center py-32 text-clay">
        <Spinner className="h-8 w-8" />
      </div>
    );

  const isVat = Boolean(order.taxCode);
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="no-print mb-4 flex justify-between">
        <Link to={`/orders/${order.orderCode}`} className="text-sm font-semibold text-stone-600 hover:underline">
          ← Back to order
        </Link>
        <button onClick={() => window.print()} className={btn.dark}>
          Print / Save as PDF
        </button>
      </div>
      <article className="print-area space-y-6 rounded-3xl border border-stone-200 bg-white p-8 text-sm shadow-sm">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b pb-5">
          <div>
            <p className="font-serif text-2xl font-extrabold text-clay-dark">V-CRAFTHUB</p>
            <p className="text-xs text-stone-500">Ho Chi Minh City, Vietnam · CO3027 student project</p>
          </div>
          <div className="text-right">
            <p className="font-serif text-xl font-bold">{isVat ? 'VAT E-INVOICE (PREVIEW)' : 'SALES RECEIPT'}</p>
            <p className="text-xs text-stone-500">No. {order.orderCode}</p>
            <p className="text-xs text-stone-500">{formatDateTime(order.createdAt)}</p>
          </div>
        </header>

        <section className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500">{isVat ? 'Buyer (company)' : 'Customer'}</p>
            {isVat && <p className="font-bold">{order.companyName}</p>}
            {isVat && <p>Tax code: {order.taxCode}</p>}
            <p>{order.customerName}</p>
            <p>{order.phone}</p>
            <p>{order.address}</p>
          </div>
          <div className="sm:text-right">
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500">Payment</p>
            <p>{order.paymentMethod === 'BANK_QR' ? 'Bank transfer (VietQR)' : 'Cash on delivery'}</p>
            <p>Status: {order.paymentStatus.replace('_', ' ').toLowerCase()}</p>
          </div>
        </section>

        <table className="w-full text-left">
          <thead>
            <tr className="border-b text-[11px] uppercase tracking-wider text-stone-500">
              <th className="py-2">Item</th>
              <th className="py-2 text-right">Qty</th>
              <th className="py-2 text-right">Unit price</th>
              <th className="py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((it) => (
              <tr key={it.id} className="border-b border-stone-100">
                <td className="py-2">{it.name}</td>
                <td className="py-2 text-right">{it.qty}</td>
                <td className="py-2 text-right">{formatVND(it.price)}</td>
                <td className="py-2 text-right">{formatVND(it.price * it.qty)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr><td colSpan={3} className="pt-3 text-right text-stone-600">Merchandise</td><td className="pt-3 text-right">{formatVND(order.subtotal)}</td></tr>
            {order.discountAmount > 0 && <tr><td colSpan={3} className="text-right text-stone-600">Corporate volume discount ({Math.round(order.discountRate * 100)}%)</td><td className="text-right">− {formatVND(order.discountAmount)}</td></tr>}
            {order.giftWrapFee > 0 && <tr><td colSpan={3} className="text-right text-stone-600">Gift wrapping</td><td className="text-right">{formatVND(order.giftWrapFee)}</td></tr>}
            <tr><td colSpan={3} className="text-right text-stone-600">Amount before VAT</td><td className="text-right">{formatVND(order.subtotal - order.discountAmount + order.giftWrapFee)}</td></tr>
            <tr><td colSpan={3} className="text-right text-stone-600">VAT 8%</td><td className="text-right">{formatVND(order.vatAmount)}</td></tr>
            <tr><td colSpan={3} className="text-right text-stone-600">Insured shipping</td><td className="text-right">{formatVND(order.shippingFee)}</td></tr>
            <tr className="text-base font-bold"><td colSpan={3} className="pt-2 text-right">Total payable</td><td className="pt-2 text-right text-clay">{formatVND(order.totalAmount)}</td></tr>
          </tfoot>
        </table>

        <p className="border-t pt-4 text-[11px] text-stone-500">
          {isVat
            ? 'Preview of the VAT e-invoice requested by the buyer. In production the official e-invoice would be issued through a certified provider under Decree 123/2020/ND-CP.'
            : 'Thank you for supporting Vietnamese craft villages.'}
        </p>
      </article>
    </div>
  );
}
