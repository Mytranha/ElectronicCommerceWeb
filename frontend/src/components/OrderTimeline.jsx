import { ORDER_FLOW, ORDER_STATUS_META, formatDateTime } from '../lib/format.js';

export default function OrderTimeline({ order }) {
  if (order.status === 'CANCELLED') {
    const cancelled = order.history.find((h) => h.status === 'CANCELLED');
    return (
      <p className="rounded-2xl bg-stone-100 p-4 text-sm text-stone-700">
        ✕ This order was cancelled{cancelled ? ` on ${formatDateTime(cancelled.at)}` : ''}. {cancelled?.note}
      </p>
    );
  }
  const reachedIndex = ORDER_FLOW.indexOf(order.status);
  const timeOf = (status) => order.history.find((h) => h.status === status)?.at;

  return (
    <ol className="grid grid-cols-5 gap-1" aria-label="Order progress">
      {ORDER_FLOW.map((status, i) => {
        const done = i <= reachedIndex;
        const at = timeOf(status);
        return (
          <li key={status} className="flex flex-col items-center text-center">
            <div className="flex w-full items-center">
              <span className={`h-1 flex-1 ${i === 0 ? 'invisible' : done ? 'bg-forest' : 'bg-stone-200'}`} />
              <span className={`flex h-7 w-7 flex-none items-center justify-center rounded-full text-xs font-bold ${done ? 'bg-forest text-white' : 'bg-stone-200 text-stone-500'}`} aria-hidden="true">
                {done ? '✓' : i + 1}
              </span>
              <span className={`h-1 flex-1 ${i === ORDER_FLOW.length - 1 ? 'invisible' : i < reachedIndex ? 'bg-forest' : 'bg-stone-200'}`} />
            </div>
            <span className={`mt-1.5 text-[11px] font-bold ${done ? 'text-stone-900' : 'text-stone-400'}`}>{ORDER_STATUS_META[status].short}</span>
            {at && <span className="text-[10px] text-stone-500">{formatDateTime(at)}</span>}
            <span className="sr-only">{done ? 'completed' : 'not yet'}</span>
          </li>
        );
      })}
    </ol>
  );
}
