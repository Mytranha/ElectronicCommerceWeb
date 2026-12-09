import { formatVND } from '../lib/format.js';

// Price breakdown shared by checkout, order page and invoice.
export default function OrderTotals({ subtotal, discountRate = 0, discountAmount = 0, giftWrapFee = 0, giftWrapLabel, vatAmount, shippingFee, totalAmount, vatRate = 0.08 }) {
  const row = 'flex justify-between gap-3 text-stone-600';
  return (
    <dl className="space-y-1.5 text-sm">
      <div className={row}>
        <dt>Subtotal</dt>
        <dd>{formatVND(subtotal)}</dd>
      </div>
      {discountAmount > 0 && (
        <div className={`${row} text-forest`}>
          <dt>Corporate volume discount ({Math.round(discountRate * 100)}%)</dt>
          <dd>− {formatVND(discountAmount)}</dd>
        </div>
      )}
      {giftWrapFee > 0 && (
        <div className={row}>
          <dt>Gift wrap{giftWrapLabel ? ` · ${giftWrapLabel}` : ''}</dt>
          <dd>{formatVND(giftWrapFee)}</dd>
        </div>
      )}
      <div className={row}>
        <dt>VAT ({Math.round(vatRate * 100)}%)</dt>
        <dd>{formatVND(vatAmount)}</dd>
      </div>
      <div className={row}>
        <dt>Shipping (insured)</dt>
        <dd>{shippingFee === 0 ? 'Free' : formatVND(shippingFee)}</dd>
      </div>
      <div className="flex justify-between border-t pt-2 text-base font-bold">
        <dt>Total</dt>
        <dd className="text-clay">{formatVND(totalAmount)}</dd>
      </div>
    </dl>
  );
}
