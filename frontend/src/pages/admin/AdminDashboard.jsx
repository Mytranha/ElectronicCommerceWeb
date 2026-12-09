import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { ColumnChart, BarList } from '../../components/Charts.jsx';
import { Spinner } from '../../components/ui.jsx';
import { ORDER_STATUS_META, formatCompactVND, formatVND } from '../../lib/format.js';

function Tile({ label, value, sub }) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-4">
      <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500">{label}</p>
      <p className="mt-1 text-2xl font-extrabold text-stone-900">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-stone-500">{sub}</p>}
    </div>
  );
}

function Slider({ id, label, value, min, max, step, onChange }) {
  return (
    <div className="space-y-1 rounded-2xl border border-stone-200 bg-cream p-4">
      <label htmlFor={id} className="block text-xs font-bold text-stone-700">
        {label}: <span className="text-clay">{formatVND(value)}</span>
      </label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-clay" />
    </div>
  );
}

export default function AdminDashboard() {
  const { adminApi } = useOutletContext();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [fc, setFc] = useState(45000000);
  const [price, setPrice] = useState(1850000);
  const [vc, setVc] = useState(1100000);

  useEffect(() => {
    adminApi('/admin/stats?days=14')
      .then(setStats)
      .catch((err) => setError(err.message));
  }, [adminApi]);

  if (error) return <p className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>;
  if (!stats)
    return (
      <div className="flex justify-center py-24 text-clay">
        <Spinner className="h-8 w-8" />
      </div>
    );

  const t = stats.totals;
  const margin = price - vc;
  const qBep = margin > 0 ? Math.ceil(fc / margin) : null;
  const rBep = qBep ? qBep * price : null;
  const progress = rBep ? Math.min(100, Math.round((t.netRevenue / rBep) * 100)) : 0;
  const dayLabel = (iso, long) => new Date(iso).toLocaleDateString('en-GB', long ? { weekday: 'short', day: '2-digit', month: 'short' } : { day: '2-digit', month: '2-digit' });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold">Sales analytics</h1>
        <p className="text-sm text-stone-500">Live figures from all orders in the database (cancelled orders excluded).</p>
      </div>

      {(t.paymentsAwaiting > 0 || stats.lowStock.length > 0 || t.openClaims > 0) && (
        <div className="flex flex-wrap gap-3 text-sm">
          {t.paymentsAwaiting > 0 && (
            <Link to="/admin/orders?status=PENDING" className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2 font-semibold text-amber-950">
              ⚠ {t.paymentsAwaiting} bank transfer{t.paymentsAwaiting > 1 ? 's' : ''} waiting for confirmation →
            </Link>
          )}
          {t.openClaims > 0 && (
            <Link to="/admin/orders?claims=open" className="rounded-2xl border border-red-300 bg-red-50 px-4 py-2 font-semibold text-red-900">
              🛡️ {t.openClaims} breakage claim{t.openClaims > 1 ? 's' : ''} to review →
            </Link>
          )}
          {stats.lowStock.length > 0 && (
            <Link to="/admin/products" className="rounded-2xl border border-red-300 bg-red-50 px-4 py-2 font-semibold text-red-900">
              ⚠ {stats.lowStock.length} product{stats.lowStock.length > 1 ? 's' : ''} low or out of stock →
            </Link>
          )}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Tile label="Net revenue (excl. VAT)" value={formatCompactVND(t.netRevenue)} sub={`Gross ${formatVND(t.grossRevenue)}`} />
        <Tile label="Orders" value={t.validOrders} sub={`${t.cancelledOrders} cancelled · ${t.b2bOrders} B2B`} />
        <Tile label="Average order value" value={formatCompactVND(t.averageOrderValue)} sub={`${t.unitsSold} units sold`} />
        <Tile label="Customers" value={t.customers} sub={`${t.repeatCustomers} returning`} />
        <Tile label="Gift orders" value={t.giftOrders} sub={`Gift wrap revenue ${formatVND(t.giftWrapRevenue)}`} />
        <Tile label="Corporate discounts given" value={formatCompactVND(t.discountGiven)} sub="B2B volume tiers (5 / 8 / 12%)" />
        <Tile label="Bank transfers to confirm" value={t.paymentsAwaiting} sub="VietQR payments reported by customers" />
        <Tile label="Open breakage claims" value={t.openClaims} sub="Within the 7-day insurance window" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-3xl border border-stone-200 bg-white p-5 lg:col-span-2">
          <h2 className="font-serif text-lg font-bold">Merchandise revenue per day</h2>
          <p className="mb-3 text-xs text-stone-500">Last 14 days, before VAT and shipping</p>
          <ColumnChart
            title="Merchandise revenue per day, last 14 days"
            data={stats.daily}
            valueKey="revenue"
            labelKey="date"
            formatTick={(v) => formatCompactVND(v).replace(' ₫', '')}
            formatLabel={dayLabel}
            formatValue={(d) => `${formatVND(d.revenue)} · ${d.orders} order${d.orders === 1 ? '' : 's'}`}
          />
        </section>
        <section className="rounded-3xl border border-stone-200 bg-white p-5">
          <h2 className="font-serif text-lg font-bold">Revenue by category</h2>
          <p className="mb-4 text-xs text-stone-500">All time, before VAT</p>
          <BarList data={[...stats.categories].sort((a, b) => b.revenue - a.revenue)} labelKey="category" valueKey="revenue" formatValue={formatCompactVND} />
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-3xl border border-stone-200 bg-white p-5 lg:col-span-2">
          <h2 className="mb-3 font-serif text-lg font-bold">Best-selling products</h2>
          {stats.topProducts.length === 0 ? (
            <p className="text-sm text-stone-500">No sales yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-[11px] uppercase tracking-wider text-stone-500">
                  <th className="py-2">Product</th>
                  <th className="py-2 text-right">Units</th>
                  <th className="py-2 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody>
                {stats.topProducts.map((p) => (
                  <tr key={p.id} className="border-b border-stone-100">
                    <td className="py-2">{p.name}</td>
                    <td className="py-2 text-right">{p.units}</td>
                    <td className="py-2 text-right font-semibold">{formatVND(p.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
        <section className="rounded-3xl border border-stone-200 bg-white p-5">
          <h2 className="mb-3 font-serif text-lg font-bold">Orders by status</h2>
          <ul className="space-y-2 text-sm">
            {Object.entries(stats.byStatus).map(([s, n]) => (
              <li key={s} className="flex items-center justify-between">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${ORDER_STATUS_META[s].tone}`}>{ORDER_STATUS_META[s].label}</span>
                <span className="font-semibold">{n}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="space-y-5 rounded-3xl bg-gradient-to-r from-stone-900 to-forest p-6 text-white shadow-xl md:p-8">
        <div>
          <span className="rounded-full bg-amber-400 px-3 py-1 text-[10px] font-bold uppercase text-stone-950">Break-even simulator</span>
          <h2 className="mt-3 font-serif text-2xl font-bold">Break-Even Point (BEP)</h2>
          <p className="text-sm text-stone-300">Q<sub>BEP</sub> = FC ÷ (P − VC). Adjust the assumptions to test pricing scenarios.</p>
        </div>
        <div className="grid gap-4 text-stone-900 md:grid-cols-3">
          <Slider id="bep-fc" label="Fixed costs per month (FC)" value={fc} min={15000000} max={100000000} step={5000000} onChange={setFc} />
          <Slider id="bep-p" label="Average selling price (P)" value={price} min={500000} max={4000000} step={50000} onChange={setPrice} />
          <Slider id="bep-vc" label="Variable cost per unit (VC)" value={vc} min={300000} max={3000000} step={50000} onChange={setVc} />
        </div>
        {t.averageUnitPrice > 0 && (
          <button onClick={() => setPrice(Math.round(t.averageUnitPrice / 50000) * 50000)} className="text-xs font-semibold text-amber-300 underline">
            Use the actual average unit price from orders ({formatVND(t.averageUnitPrice)})
          </button>
        )}
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-white/10 p-4">
            <p className="text-[11px] font-bold uppercase text-stone-300">Contribution margin / unit</p>
            <p className="text-2xl font-extrabold">{formatVND(margin)}</p>
          </div>
          <div className="rounded-2xl bg-white/10 p-4">
            <p className="text-[11px] font-bold uppercase text-stone-300">Break-even quantity</p>
            <p className="text-2xl font-extrabold">{qBep ? `${qBep} units` : 'Not reachable'}</p>
          </div>
          <div className="rounded-2xl bg-white/10 p-4">
            <p className="text-[11px] font-bold uppercase text-stone-300">Break-even revenue</p>
            <p className="text-2xl font-extrabold">{rBep ? formatVND(rBep) : '—'}</p>
          </div>
        </div>
        {margin <= 0 ? (
          <p className="rounded-xl bg-red-500/20 p-3 text-sm">The price does not cover the variable cost, so the store loses money on every unit.</p>
        ) : (
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span>Actual net revenue toward BEP</span>
              <span className="font-bold text-amber-300">
                {progress}% ({formatVND(t.netRevenue)} / {formatVND(rBep)})
              </span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-white/20" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full rounded-full bg-amber-400" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
