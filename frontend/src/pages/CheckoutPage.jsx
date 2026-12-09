import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { api } from '../lib/api.js';
import { formatVND } from '../lib/format.js';
import { clearGiftDraft, readGiftDraft } from '../lib/craft.js';
import PhoneVerifyForm from '../components/PhoneVerifyForm.jsx';
import GiftCard from '../components/GiftCard.jsx';
import OrderTotals from '../components/OrderTotals.jsx';
import { EmptyState, Field, ProductImage, Spinner, btn, inputCls } from '../components/ui.jsx';

function shippingFee(option, amount) {
  if (!option) return 0;
  return option.freeFrom && amount >= option.freeFrom ? 0 : option.fee;
}

const sectionCls = 'space-y-4 rounded-3xl border border-stone-200 bg-white p-6';
const optionCls = (active) => `flex cursor-pointer items-start gap-3 rounded-2xl border p-4 ${active ? 'border-clay bg-clay/5' : 'border-stone-200'}`;

export default function CheckoutPage() {
  const { cartLines, cartSubtotal, config, customer, saveCustomer, clearCart, loadProducts, admin, toast } = useStore();
  const navigate = useNavigate();
  const draft = readGiftDraft();
  const [form, setForm] = useState({ customerName: '', address: '', note: '', companyName: '', taxCode: '' });
  const [isB2B, setIsB2B] = useState(false);
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [giftWrap, setGiftWrap] = useState(draft ? 'kraft' : 'none');
  const [withCard, setWithCard] = useState(Boolean(draft));
  const [gift, setGift] = useState({ headline: draft?.headline || '', message: draft?.message || '', from: draft?.from || '' });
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

  // Live estimate; the server recalculates everything from database prices.
  const units = cartLines.reduce((s, l) => s + l.qty, 0);
  const tiers = config.b2bTiers || [];
  const tier = isB2B ? [...tiers].reverse().find((t) => units >= t.minUnits) : null;
  const nextTier = isB2B ? tiers.find((t) => units < t.minUnits) : null;
  const discountRate = tier?.rate || 0;
  const discountAmount = Math.round(cartSubtotal * discountRate);
  const wrap = (config.giftWraps || []).find((w) => w.id === giftWrap);
  const giftWrapFee = wrap?.fee || 0;
  const taxable = cartSubtotal - discountAmount + giftWrapFee;
  const vat = Math.round(taxable * config.vatRate);
  const option = config.shippingOptions.find((o) => o.id === shippingMethod);
  const fee = shippingFee(option, cartSubtotal - discountAmount);
  const total = taxable + vat + fee;
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const setG = (k) => (e) => setGift((g) => ({ ...g, [k]: e.target.value }));

  const validate = () => {
    const e = {};
    if (form.customerName.trim().length < 2) e.customerName = 'Please enter the recipient’s full name.';
    if (form.address.trim().length < 10) e.address = 'Please enter a full address (street, ward, district, city).';
    if (isB2B) {
      if (form.companyName.trim().length < 2) e.companyName = 'Company name is required for a VAT invoice.';
      if (!/^\d{10}(-\d{3})?$/.test(form.taxCode.trim())) e.taxCode = 'Tax code has 10 digits (or 10 digits-3 digits).';
    }
    if (withCard && gift.message.trim().length < 2) e.giftMessage = 'Write a short message, or untick the card.';
    if (!agreed) e.agreed = 'Please accept the Terms of Sale to place your order.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!customer) {
      document.getElementById('co-phone-section')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return setServerError('Please verify your phone number in step 1 first.');
    }
    if (!validate()) return;
    setBusy(true);
    try {
      const message = withCard ? [gift.headline.trim(), gift.message.trim()].filter(Boolean).join('\n') : null;
      const order = await api('/orders', {
        method: 'POST',
        token: customer.token,
        body: {
          customerName: form.customerName,
          address: form.address,
          note: form.note,
          companyName: isB2B ? form.companyName : null,
          taxCode: isB2B ? form.taxCode : null,
          items: cartLines.map((l) => ({ id: l.id, qty: l.qty })),
          shippingMethod,
          paymentMethod,
          giftWrap,
          giftMessage: message,
          giftFrom: withCard ? gift.from : null,
        },
      });
      clearCart();
      clearGiftDraft();
      loadProducts(); // refresh stock levels
      toast(`Order ${order.orderCode} placed!`);
      navigate(`/orders/${order.orderCode}`, { state: { justPlaced: true } });
    } catch (err) {
      if (err.status === 401) saveCustomer(null);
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

        <section id="co-phone-section" className={`${sectionCls} ${customer ? '' : 'ring-2 ring-clay/40'}`}>
          <h2 className="font-serif text-xl font-bold">1. Your phone number</h2>
          {customer ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm">
              <span>
                ✓ Verified: <strong>{customer.phone}</strong> — order updates go to this number.
              </span>
              <button type="button" onClick={() => saveCustomer(null)} className="text-xs font-semibold text-stone-600 underline">
                Use another number
              </button>
            </div>
          ) : (
            <>
              <p className="text-sm text-stone-600">We send a one-time code by SMS. This keeps your orders private: only this phone can open them.</p>
              <PhoneVerifyForm compact idPrefix="co" onVerified={(session) => {
                saveCustomer(session);
                toast(`Phone ${session.phone} verified.`);
              }} />
            </>
          )}
        </section>

        <section className={sectionCls}>
          <h2 className="font-serif text-xl font-bold">2. Delivery details</h2>
          <Field label="Recipient full name *" htmlFor="co-name" error={errors.customerName}>
            <input id="co-name" autoComplete="name" value={form.customerName} onChange={set('customerName')} className={inputCls} aria-invalid={!!errors.customerName} />
          </Field>
          <Field label="Shipping address *" htmlFor="co-addr" error={errors.address} hint="Street, ward, district, city">
            <input id="co-addr" autoComplete="street-address" value={form.address} onChange={set('address')} className={inputCls} aria-invalid={!!errors.address} />
          </Field>
          <Field label="Note for the courier (optional)" htmlFor="co-note">
            <input id="co-note" value={form.note} onChange={set('note')} maxLength={300} className={inputCls} placeholder="e.g. call before delivery" />
          </Field>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={isB2B} onChange={(e) => setIsB2B(e.target.checked)} className="h-4 w-4 accent-clay" />
            Company order: VAT e-invoice & corporate gifting discount
          </label>
          {isB2B && (
            <div className="space-y-4 rounded-2xl bg-cream p-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Company name *" htmlFor="co-company" error={errors.companyName}>
                  <input id="co-company" value={form.companyName} onChange={set('companyName')} className={`${inputCls} bg-white`} />
                </Field>
                <Field label="Tax code *" htmlFor="co-tax" error={errors.taxCode}>
                  <input id="co-tax" inputMode="numeric" value={form.taxCode} onChange={set('taxCode')} className={`${inputCls} bg-white`} placeholder="0312345678" />
                </Field>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-stone-600">Corporate gifting tiers</p>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {tiers.map((t) => (
                    <div key={t.minUnits} className={`rounded-xl border p-2 text-center text-xs ${tier?.minUnits === t.minUnits ? 'border-forest bg-forest text-white' : 'border-stone-200 bg-white'}`}>
                      <p className="text-base font-bold">−{Math.round(t.rate * 100)}%</p>
                      <p>{t.minUnits}+ units</p>
                    </div>
                  ))}
                </div>
                <p className="mt-2 text-xs text-stone-600" role="status">
                  You have <strong>{units}</strong> unit{units === 1 ? '' : 's'}.{' '}
                  {nextTier
                    ? `Add ${nextTier.minUnits - units} more to save ${Math.round(nextTier.rate * 100)}% on merchandise.`
                    : 'You have the best corporate rate.'}
                </p>
              </div>
            </div>
          )}
        </section>

        <section className={sectionCls}>
          <h2 className="font-serif text-xl font-bold">3. Shipping method</h2>
          {config.shippingOptions.map((o) => {
            const f = shippingFee(o, cartSubtotal - discountAmount);
            return (
              <label key={o.id} className={optionCls(shippingMethod === o.id)}>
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

        <section className={sectionCls}>
          <h2 className="font-serif text-xl font-bold">4. Gift presentation</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {(config.giftWraps || []).map((w) => (
              <label key={w.id} className={optionCls(giftWrap === w.id)}>
                <input type="radio" name="wrap" value={w.id} checked={giftWrap === w.id} onChange={() => setGiftWrap(w.id)} className="mt-1 accent-clay" />
                <span className="flex-1">
                  <span className="block text-sm font-bold">{w.label}</span>
                  <span className="block text-xs text-stone-600">{w.description}</span>
                  <span className="mt-1 block text-xs font-bold text-clay">{w.fee ? `+ ${formatVND(w.fee)}` : 'Included'}</span>
                </span>
              </label>
            ))}
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={withCard} onChange={(e) => setWithCard(e.target.checked)} className="h-4 w-4 accent-clay" />
            Add a hand-written calligraphy card (free)
          </label>
          {withCard && (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-3">
                <Field label="Greeting (optional)" htmlFor="co-headline">
                  <input id="co-headline" value={gift.headline} onChange={setG('headline')} maxLength={40} className={inputCls} placeholder="e.g. An Khang Thịnh Vượng" />
                </Field>
                <Field label="Message *" htmlFor="co-msg" error={errors.giftMessage} hint={`${gift.message.length}/150`}>
                  <textarea id="co-msg" rows={3} value={gift.message} onChange={setG('message')} maxLength={150} className={inputCls} placeholder="Wishing you a peaceful, prosperous year." />
                </Field>
                <Field label="Signed" htmlFor="co-from">
                  <input id="co-from" value={gift.from} onChange={setG('from')} maxLength={60} className={inputCls} placeholder="Your name" />
                </Field>
              </div>
              <GiftCard headline={gift.headline} message={gift.message} from={gift.from} />
            </div>
          )}
        </section>

        <section className={sectionCls}>
          <h2 className="font-serif text-xl font-bold">5. Payment</h2>
          {config.paymentMethods.map((m) => (
            <label key={m.id} className={optionCls(paymentMethod === m.id)}>
              <input type="radio" name="pay" value={m.id} checked={paymentMethod === m.id} onChange={() => setPaymentMethod(m.id)} className="mt-1 accent-clay" />
              <span>
                <span className="block text-sm font-bold">
                  {m.id === 'BANK_QR' ? '🏦 ' : '💵 '}
                  {m.label}
                </span>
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
          <div className="border-t pt-3">
            <OrderTotals
              subtotal={cartSubtotal}
              discountRate={discountRate}
              discountAmount={discountAmount}
              giftWrapFee={giftWrapFee}
              vatAmount={vat}
              shippingFee={fee}
              totalAmount={total}
              vatRate={config.vatRate}
            />
          </div>
          <p className="rounded-xl bg-cream p-3 text-[11px] leading-relaxed text-stone-600">
            🪪 Every piece ships with a numbered <strong>Craft Passport</strong>: scan its QR code to check it is genuine. The final amount is recalculated by our server.
          </p>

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
            {busy && <Spinner className="h-4 w-4" />} {customer ? `Place order · ${formatVND(total)}` : 'Verify your phone (step 1) to order'}
          </button>
        </div>
      </aside>
    </form>
  );
}
