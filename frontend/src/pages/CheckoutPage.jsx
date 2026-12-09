import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { api } from '../lib/api.js';
import { formatVND } from '../lib/format.js';
import { EmptyState, Field, ProductImage, Spinner, btn, inputCls } from '../components/ui.jsx';

function shippingFee(option, subtotal) {
  if (!option) return 0;
  return option.freeFrom && subtotal >= option.freeFrom ? 0 : option.fee;
}

export default function CheckoutPage() {
  const { cartLines, cartSubtotal, config, customer, requireCustomer, clearCart, loadProducts, admin, toast } = useStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ customerName: '', address: '', note: '', companyName: '', taxCode: '' });
  const [isB2B, setIsB2B] = useState(false);
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState('');

  if (admin) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16">
        <EmptyState title="You are signed in as admin" text="Sign out of admin mode to shop as a customer." />
      </div>
    );
  }
  if (cartLines.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16">
        <EmptyState
          title="Your cart is empty"
          text="Add a few pieces of Vietnamese craft to continue."
          action={
            <Link to="/shop" className={btn.dark}>
              Go to shop
            </Link>
          }
        />
      </div>
    );
  }

  const option = config.shippingOptions.find((o) => o.id === shippingMethod);
  const vat = Math.round(cartSubtotal * config.vatRate);
  const fee = shippingFee(option, cartSubtotal);
  const total = cartSubtotal + vat + fee;
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const e = {};
    if (form.customerName.trim().length < 2) e.customerName = 'Please enter the recipient’s full name.';
    if (form.address.trim().length < 10) e.address = 'Please enter a full address (street, ward, district, city).';
    if (isB2B) {
      if (form.companyName.trim().length < 2) e.companyName = 'Company name is required for a VAT invoice.';
      if (!/^\d{10}(-\d{3})?$/.test(form.taxCode.trim())) e.taxCode = 'Tax code has 10 digits (or 10 digits-3 digits).';
    }
    if (!agreed) e.agreed = 'Please accept the Terms of Sale to place your order.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;
    const session = await requireCustomer('Verify your phone number to confirm this order. We will use it for delivery updates.');
    if (!session) return;
    setBusy(true);
    try {
      const order = await api('/orders', {
        method: 'POST',
        token: session.token,
        body: {
          customerName: form.customerName,
          address: form.address,
          note: form.note,
          companyName: isB2B ? form.companyName : null,
          taxCode: isB2B ? form.taxCode : null,
          items: cartLines.map((l) => ({ id: l.id, qty: l.qty })),
          shippingMethod,
          paymentMethod,
        },
      });
      clearCart();
      loadProducts(); // refresh stock levels
      toast(`Order ${order.orderCode} placed!`);
      navigate(`/orders/${order.orderCode}`, { state: { justPlaced: true } });
    } catch (err) {
      setServerError(err.message);
      if (err.status === 409) loadProducts();
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={placeOrder} noValidate className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-5">
      <div className="space-y-6 lg:col-span-3">
        <h1 className="font-serif text-4xl font-bold">Checkout</h1>

        <section className="space-y-4 rounded-3xl border border-stone-200 bg-white p-6">
          <h2 className="font-serif text-xl font-bold">1. Delivery details</h2>
          <div className="flex items-center justify-between rounded-xl bg-cream px-4 py-3 text-sm">
            <span>Phone number</span>
            {customer ? <strong>{customer.phone} ✓ verified</strong> : <span className="text-stone-500">Verified by SMS code when you place the order</span>}
          </div>
          <Field label="Recipient full name *" htmlFor="co-name" error={errors.customerName}>
            <input id="co-name" autoComplete="name" value={form.customerName} onChange={set('customerName')} className={inputCls} aria-invalid={!!errors.customerName} />
          </Field>
          <Field label="Shipping address *" htmlFor="co-addr" error={errors.address} hint="Street, ward, district, city">
            <input id="co-addr" autoComplete="street-address" value={form.address} onChange={set('address')} className={inputCls} aria-invalid={!!errors.address} />
          </Field>
          <Field label="Note for the courier (optional)" htmlFor="co-note">
            <input id="co-note" value={form.note} onChange={set('note')} maxLength={300} className={inputCls} placeholder="e.g. call before delivery, gift wrap" />
          </Field>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={isB2B} onChange={(e) => setIsB2B(e.target.checked)} className="h-4 w-4 accent-clay" />
            I need a VAT e-invoice for my company (B2B)
          </label>
          {isB2B && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Company name *" htmlFor="co-company" error={errors.companyName}>
                <input id="co-company" value={form.companyName} onChange={set('companyName')} className={inputCls} />
              </Field>
              <Field label="Tax code *" htmlFor="co-tax" error={errors.taxCode}>
                <input id="co-tax" inputMode="numeric" value={form.taxCode} onChange={set('taxCode')} className={inputCls} placeholder="0312345678" />
              </Field>
            </div>
          )}
        </section>

        <section className="space-y-3 rounded-3xl border border-stone-200 bg-white p-6">
          <h2 className="font-serif text-xl font-bold">2. Shipping method</h2>
          {config.shippingOptions.map((o) => {
            const f = shippingFee(o, cartSubtotal);
            return (
              <label key={o.id} className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 ${shippingMethod === o.id ? 'border-clay bg-clay/5' : 'border-stone-200'}`}>
                <input type="radio" name="ship" value={o.id} checked={shippingMethod === o.id} onChange={() => setShippingMethod(o.id)} className="mt-1 accent-clay" />
                <span className="flex-1">
                  <span className="block text-sm font-bold">{o.label}</span>
                  <span className="block text-xs text-stone-600">{o.description}</span>
                </span>
                <span className="text-sm font-bold">{f === 0 ? 'Free' : formatVND(f)}</span>
              </label>
            );
          })}
        </section>

        <section className="space-y-3 rounded-3xl border border-stone-200 bg-white p-6">
          <h2 className="font-serif text-xl font-bold">3. Payment</h2>
          {config.paymentMethods.map((m) => (
            <label key={m.id} className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 ${paymentMethod === m.id ? 'border-clay bg-clay/5' : 'border-stone-200'}`}>
              <input type="radio" name="pay" value={m.id} checked={paymentMethod === m.id} onChange={() => setPaymentMethod(m.id)} className="mt-1 accent-clay" />
              <span>
                <span className="block text-sm font-bold">{m.id === 'BANK_QR' ? '🏦 ' : '💵 '}{m.label}</span>
                <span className="block text-xs text-stone-600">{m.description}</span>
              </span>
            </label>
          ))}
          <p className="text-[11px] text-stone-500">Payments are simulated in this prototype; no money is charged.</p>
        </section>
      </div>

      <aside className="space-y-4 lg:col-span-2">
        <div className="sticky top-24 space-y-4 rounded-3xl border border-stone-200 bg-white p-6">
          <h2 className="font-serif text-xl font-bold">Order summary</h2>
          <ul className="max-h-72 space-y-3 overflow-y-auto pr-1 scrollbar-thin">
            {cartLines.map((l) => (
              <li key={l.id} className="flex items-center gap-3 text-sm">
                <ProductImage src={l.product.image} alt="" className="h-12 w-12 flex-none rounded-lg object-cover" />
                <span className="line-clamp-2 flex-1">
                  {l.product.name} <span className="text-stone-500">× {l.qty}</span>
                </span>
                <span className="font-semibold">{formatVND(l.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <dl className="space-y-1.5 border-t pt-3 text-sm">
            <div className="flex justify-between text-stone-600">
              <dt>Subtotal</dt>
              <dd>{formatVND(cartSubtotal)}</dd>
            </div>
            <div className="flex justify-between text-stone-600">
              <dt>VAT ({Math.round(config.vatRate * 100)}%)</dt>
              <dd>{formatVND(vat)}</dd>
            </div>
            <div className="flex justify-between text-stone-600">
              <dt>Shipping (insured)</dt>
              <dd>{fee === 0 ? 'Free' : formatVND(fee)}</dd>
            </div>
            <div className="flex justify-between border-t pt-2 text-base font-bold">
              <dt>Total</dt>
              <dd className="text-clay">{formatVND(total)}</dd>
            </div>
          </dl>
          <p className="text-[11px] text-stone-500">The final amount is recalculated by our server from current prices.</p>

          <div>
            <label className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-stone-700">
              <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5 h-4 w-4 flex-none accent-clay" aria-invalid={!!errors.agreed} />
              <span>
                I confirm the information is correct and I agree to the{' '}
                <Link to="/help/terms" target="_blank" className="font-bold underline">
                  Terms of Sale
                </Link>{' '}
                and{' '}
                <Link to="/help/returns" target="_blank" className="font-bold underline">
                  Breakage & Return Policy
                </Link>
                .
              </span>
            </label>
            {errors.agreed && <p className="mt-1 text-xs font-medium text-red-700">{errors.agreed}</p>}
          </div>

          {serverError && (
            <p className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-800" role="alert">
              {serverError}
            </p>
          )}
          <button type="submit" disabled={busy} className={`${btn.primary} w-full py-4`}>
            {busy && <Spinner className="h-4 w-4" />} Place order · {formatVND(total)}
          </button>
        </div>
      </aside>
    </form>
  );
}
