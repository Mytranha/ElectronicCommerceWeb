import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { ELEMENTS, OCCASIONS, elementFromBirthYear, recommend, supporterOf } from '../lib/fengshui.js';
import { formatVND } from '../lib/format.js';
import { ProductImage, btn, inputCls, labelCls } from '../components/ui.jsx';

const ELEMENT_TONE = {
  Metal: 'bg-stone-200 text-stone-800',
  Wood: 'bg-emerald-100 text-emerald-900',
  Water: 'bg-sky-100 text-sky-900',
  Fire: 'bg-red-100 text-red-900',
  Earth: 'bg-amber-100 text-amber-900',
};

export default function AdvisorPage() {
  const { products, addToCart, admin } = useStore();
  const [budget, setBudget] = useState(3000000);
  const [occasion, setOccasion] = useState('any');
  const [mode, setMode] = useState('year'); // year | element
  const [birthYear, setBirthYear] = useState('1990');
  const [pickedElement, setPickedElement] = useState('Metal');
  const [result, setResult] = useState(null);

  const fromYear = useMemo(() => elementFromBirthYear(birthYear), [birthYear]);
  const element = mode === 'year' ? fromYear?.element : pickedElement;

  const run = (e) => {
    e.preventDefault();
    if (!element) return;
    setResult({ element, occasion, budget, ...recommend(products, { budget, element, occasion }) });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      <div className="space-y-3 rounded-3xl bg-gradient-to-r from-[#5A2310] to-forest p-8 text-white shadow-xl md:p-10">
        <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wider">E-Commerce 4.0 · Personalised recommendation</span>
        <h1 className="font-serif text-3xl font-bold md:text-4xl">AI Heritage Gift & Feng Shui Advisor</h1>
        <p className="max-w-2xl text-sm text-stone-200">
          Enter your budget, the occasion and the recipient’s birth year. The advisor works out their Five-Element destiny (Ngũ Hành), scores every product in stock and explains why each gift fits.
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-12">
        <form onSubmit={run} className="space-y-6 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm md:col-span-5">
          <div>
            <label htmlFor="adv-budget" className={labelCls}>
              Maximum budget: <span className="text-clay">{formatVND(budget)}</span>
            </label>
            <input id="adv-budget" type="range" min="500000" max="10000000" step="250000" value={budget} onChange={(e) => setBudget(Number(e.target.value))} className="w-full accent-clay" />
          </div>

          <div>
            <label htmlFor="adv-occ" className={labelCls}>
              Occasion
            </label>
            <select id="adv-occ" value={occasion} onChange={(e) => setOccasion(e.target.value)} className={inputCls}>
              {Object.entries(OCCASIONS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>

          <fieldset className="space-y-3">
            <legend className={labelCls}>Recipient’s element</legend>
            <div className="grid grid-cols-2 gap-2 rounded-full bg-cream p-1 text-xs font-bold">
              {[
                ['year', 'From birth year'],
                ['element', 'I know the element'],
              ].map(([k, label]) => (
                <button type="button" key={k} onClick={() => setMode(k)} aria-pressed={mode === k} className={`rounded-full py-2 ${mode === k ? 'bg-white shadow' : 'text-stone-600'}`}>
                  {label}
                </button>
              ))}
            </div>
            {mode === 'year' ? (
              <div>
                <label htmlFor="adv-year" className="sr-only">
                  Birth year
                </label>
                <input id="adv-year" type="number" min="1900" max="2100" value={birthYear} onChange={(e) => setBirthYear(e.target.value)} className={inputCls} placeholder="e.g. 1990" />
                {fromYear ? (
                  <p className="mt-2 text-sm">
                    {birthYear} is the year of <strong>{fromYear.lunarName}</strong> → element{' '}
                    <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${ELEMENT_TONE[fromYear.element]}`}>
                      {fromYear.element} ({ELEMENTS[fromYear.element].vi})
                    </span>
                  </p>
                ) : (
                  <p className="mt-2 text-sm text-red-700">Enter a year between 1900 and 2100.</p>
                )}
                <p className="mt-1 text-[11px] text-stone-500">Uses the lunar year: if born in January or early February, before Tet, use the previous year.</p>
              </div>
            ) : (
              <div className="grid grid-cols-5 gap-2">
                {Object.entries(ELEMENTS).map(([k, v]) => (
                  <button
                    type="button"
                    key={k}
                    onClick={() => setPickedElement(k)}
                    aria-pressed={pickedElement === k}
                    className={`rounded-2xl px-1 py-3 text-center text-xs font-bold ring-clay transition ${ELEMENT_TONE[k]} ${pickedElement === k ? 'ring-2' : 'opacity-70'}`}
                  >
                    <span className="block font-serif text-base">{v.vi}</span>
                    {k}
                  </button>
                ))}
              </div>
            )}
          </fieldset>

          <button type="submit" disabled={!element || products.length === 0} className={`${btn.primary} w-full py-3.5`}>
            Get gift recommendations
          </button>
        </form>

        <section className="space-y-4 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm md:col-span-7" aria-live="polite">
          {!result ? (
            <div className="space-y-3 py-10 text-center text-sm text-stone-500">
              <p className="font-serif text-xl text-stone-800">Your shortlist will appear here</p>
              <p>Choose the budget, occasion and element, then press the button.</p>
            </div>
          ) : (
            <>
              <div className="space-y-1">
                <h2 className="font-serif text-xl font-bold">
                  {result.results.length} gift{result.results.length === 1 ? '' : 's'} for a {result.element} ({ELEMENTS[result.element].vi}) person
                </h2>
                <p className="text-xs text-stone-500">
                  Ranked by match score: element materials, supporting element ({supporterOf(result.element)}), occasion, budget fit, OCOP rating and customer reviews.
                </p>
              </div>
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-stone-800">
                <p className="font-bold text-clay-dark">🔮 Why these materials</p>
                <p className="mt-1 leading-relaxed">{result.rationale}</p>
              </div>
              {result.results.length === 0 ? (
                <p className="text-sm text-stone-600">Nothing in stock fits this budget. Try raising it a little.</p>
              ) : (
                <ol className="max-h-[34rem] space-y-3 overflow-y-auto pr-1 scrollbar-thin">
                  {result.results.slice(0, 12).map(({ product: p, score, reasons }, i) => (
                    <li key={p.id} className="flex gap-3 rounded-2xl border border-stone-200 bg-cream p-3">
                      <Link to={`/product/${p.id}`} className="flex-none">
                        <ProductImage src={p.image} alt={p.name} className="h-20 w-20 rounded-xl object-cover" />
                      </Link>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <Link to={`/product/${p.id}`} className="line-clamp-1 text-sm font-bold hover:underline">
                            {i + 1}. {p.name}
                          </Link>
                          <span className="flex-none text-sm font-bold text-clay">{formatVND(p.price)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-stone-200" aria-hidden="true">
                            <div className="h-full rounded-full bg-forest" style={{ width: `${score}%` }} />
                          </div>
                          <span className="text-[11px] font-bold text-forest">{score}% match</span>
                        </div>
                        <ul className="flex flex-wrap gap-1">
                          {reasons.map((r) => (
                            <li key={r} className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-stone-600">
                              {r}
                            </li>
                          ))}
                        </ul>
                      </div>
                      {!admin && (
                        <button onClick={() => addToCart(p)} className={`${btn.small} self-center`} aria-label={`Add ${p.name} to cart`}>
                          + Add
                        </button>
                      )}
                    </li>
                  ))}
                </ol>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
