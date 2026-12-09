import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import {
  ELEMENTS,
  GENERATES,
  OCCASIONS,
  RELATIONSHIPS,
  buildBundles,
  controllerOf,
  destinyFromYear,
  materialNote,
  scoreProducts,
  supporterOf,
} from '../lib/fengshui.js';
import { saveGiftDraft } from '../lib/craft.js';
import { formatVND } from '../lib/format.js';
import GiftCard from '../components/GiftCard.jsx';
import { ProductImage, btn, inputCls } from '../components/ui.jsx';

const ELEMENT_TONE = {
  Metal: 'bg-stone-200 text-stone-800',
  Wood: 'bg-emerald-100 text-emerald-900',
  Water: 'bg-sky-100 text-sky-900',
  Fire: 'bg-red-100 text-red-900',
  Earth: 'bg-amber-100 text-amber-900',
};
const BUDGETS = [500000, 1000000, 2000000, 3000000, 5000000, 10000000];
const QUANTITIES = [1, 5, 10, 30, 50];

const chip = (active) =>
  `rounded-full border px-4 py-2 text-sm font-semibold transition ${active ? 'border-clay bg-clay text-white' : 'border-stone-300 bg-white text-stone-800 hover:border-clay hover:text-clay'}`;

function Bubble({ from = 'bot', children }) {
  if (from === 'me') {
    return (
      <div className="flex justify-end">
        <p className="max-w-[80%] rounded-2xl rounded-br-md bg-forest px-4 py-2.5 text-sm text-white">{children}</p>
      </div>
    );
  }
  return (
    <div className="flex items-end gap-2">
      <span className="grid h-8 w-8 flex-none place-items-center rounded-full bg-clay font-serif text-sm font-bold text-white" aria-hidden="true">
        V
      </span>
      <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-white px-4 py-2.5 text-sm text-stone-800 shadow-sm ring-1 ring-stone-200">{children}</div>
    </div>
  );
}

function ElementBadge({ el }) {
  return <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${ELEMENT_TONE[el]}`}>{ELEMENTS[el].vi} · {el}</span>;
}

function DestinyCard({ destiny, element }) {
  const info = ELEMENTS[element];
  const support = supporterOf(element);
  const enemy = controllerOf(element);
  return (
    <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#3B1A0C] via-[#5A2310] to-forest p-6 text-white shadow-xl">
      <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-amber-300">Destiny reading · Bản mệnh</p>
      {destiny ? (
        <>
          <h3 className="mt-1 font-serif text-3xl font-bold">{destiny.napAm}</h3>
          <p className="text-sm italic text-stone-200">“{destiny.meaning}”</p>
          <p className="mt-2 text-sm text-stone-200">
            Born {destiny.year}: year of <strong>{destiny.lunarName}</strong> ({destiny.zodiac}), element <strong>{info.vi} – {element}</strong>.
          </p>
        </>
      ) : (
        <h3 className="mt-1 font-serif text-3xl font-bold">
          Mệnh {info.vi} · {element}
        </h3>
      )}
      <p className="mt-1 text-sm text-stone-200">People of {element} are often {info.trait}.</p>
      <div className="mt-4 grid gap-3 text-xs sm:grid-cols-3">
        <div className="rounded-2xl bg-white/10 p-3">
          <p className="font-bold uppercase tracking-wider text-amber-300">Lucky colours</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {info.colors.map(([name, hex]) => (
              <span key={name} className="flex items-center gap-1">
                <span className="h-3.5 w-3.5 rounded-full ring-1 ring-white/50" style={{ background: hex }} aria-hidden="true" />
                {name}
              </span>
            ))}
          </div>
          <p className="mt-1 text-stone-300">Avoid {info.avoidColors}.</p>
        </div>
        <div className="rounded-2xl bg-white/10 p-3">
          <p className="font-bold uppercase tracking-wider text-amber-300">Five-Element logic</p>
          <p className="mt-2">
            ✓ {ELEMENTS[support].vi} sinh {info.vi}: <strong>{support}</strong> gifts bring support.
          </p>
          <p className="mt-1">
            ✗ {ELEMENTS[enemy].vi} khắc {info.vi}: we leave out <strong>{enemy}</strong> pieces.
          </p>
        </div>
        <div className="rounded-2xl bg-white/10 p-3">
          <p className="font-bold uppercase tracking-wider text-amber-300">Where to place it</p>
          <p className="mt-2">
            In the <strong>{info.direction}</strong> of the home or office, the direction of {element}.
          </p>
        </div>
      </div>
    </div>
  );
}

function BundleCard({ bundle, budget, quantity, onAdd, disabled }) {
  const reasons = [...new Set(bundle.items.flatMap((x) => x.reasons))].slice(0, 4);
  return (
    <article className="flex flex-col rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-serif text-lg font-bold">{bundle.name}</h3>
          <p className="text-xs text-stone-500">{bundle.blurb}</p>
        </div>
        <span className="flex-none rounded-full bg-forest px-2.5 py-1 text-xs font-bold text-white">{bundle.score}%</span>
      </div>
      <ul className="mt-4 flex-1 space-y-2">
        {bundle.items.map(({ product: p, element }) => (
          <li key={p.id} className="flex items-center gap-3">
            <Link to={`/product/${p.id}`} className="flex-none">
              <ProductImage src={p.image} alt="" className="h-14 w-14 rounded-xl object-cover" />
            </Link>
            <div className="min-w-0 flex-1">
              <Link to={`/product/${p.id}`} className="line-clamp-1 text-sm font-semibold hover:underline">
                {p.name}
              </Link>
              <div className="flex items-center gap-2">
                <ElementBadge el={element} />
                <span className="text-xs font-bold text-clay">{formatVND(p.price)}</span>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <ul className="mt-3 flex flex-wrap gap-1">
        {reasons.map((r) => (
          <li key={r} className="rounded-full bg-cream px-2 py-0.5 text-[10px] font-semibold text-stone-600">
            {r}
          </li>
        ))}
      </ul>
      <div className="mt-4 space-y-1">
        <div className="flex justify-between text-sm">
          <span className="text-stone-500">Per gift</span>
          <strong>{formatVND(bundle.total)}</strong>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-stone-200" aria-hidden="true">
          <div className="h-full rounded-full bg-clay" style={{ width: `${Math.round(bundle.use * 100)}%` }} />
        </div>
        <p className="text-[11px] text-stone-500">{Math.round(bundle.use * 100)}% of your {formatVND(budget)} budget</p>
      </div>
      <button onClick={onAdd} disabled={disabled} className={`${btn.primary} mt-4 w-full`}>
        Add {quantity > 1 ? `${quantity} sets` : 'this set'} to cart
      </button>
    </article>
  );
}

export default function AdvisorPage() {
  const { products, addToCart, admin, setCartOpen, toast } = useStore();
  const [a, setA] = useState({ relationship: null, occasion: null, element: undefined, destiny: null, budget: null, quantity: null });
  const [year, setYear] = useState('');
  const [card, setCard] = useState(null);
  const endRef = useRef(null);

  const needsQuantity = a.relationship === 'team' || a.relationship === 'partner';
  const step = !a.relationship ? 'relationship' : !a.occasion ? 'occasion' : a.element === undefined ? 'destiny' : !a.budget ? 'budget' : needsQuantity && !a.quantity ? 'quantity' : 'done';
  const quantity = a.quantity || 1;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [step]);

  const result = useMemo(() => {
    if (step !== 'done') return null;
    const scored = scoreProducts(products, a);
    return { scored, bundles: buildBundles(scored, a.budget), excluded: scored.filter((s) => s.fit === 'clash').length };
  }, [step, products, a]);

  useEffect(() => {
    if (step === 'done' && !card) {
      const wish = OCCASIONS[a.occasion].wish;
      setCard({ headline: wish[0], message: wish[1] + (a.destiny ? `. May the ${a.element} spirit bring you luck.` : '.'), from: '' });
    }
  }, [step, card, a]);

  const restart = () => {
    setA({ relationship: null, occasion: null, element: undefined, destiny: null, budget: null, quantity: null });
    setYear('');
    setCard(null);
  };

  const addBundle = (bundle) => {
    bundle.items.forEach(({ product }) => addToCart(product, quantity));
    setCartOpen(true);
  };

  const readYear = () => {
    const d = destinyFromYear(year);
    if (d) setA((s) => ({ ...s, element: d.element, destiny: d }));
  };
  const typedDestiny = destinyFromYear(year);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      <div className="space-y-3 rounded-3xl bg-gradient-to-r from-[#5A2310] to-forest p-8 text-white shadow-xl md:p-10">
        <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wider">Gift Concierge · Feng shui expert system</span>
        <h1 className="font-serif text-3xl font-bold md:text-4xl">A gift that means something</h1>
        <p className="max-w-2xl text-sm text-stone-200">
          Answer five quick questions. The concierge reads the recipient’s destiny (mệnh nạp âm) from their birth year, keeps out materials that clash with it, builds complete gift sets inside your budget and drafts a calligraphy card for the occasion.
        </p>
      </div>

      <section className="mx-auto max-w-3xl space-y-4 rounded-3xl bg-cream p-4 ring-1 ring-stone-200 sm:p-6" aria-live="polite">
        <Bubble>Xin chào! I’m your V-CraftHub gift concierge. Who is the gift for?</Bubble>
        {a.relationship ? (
          <Bubble from="me">
            {RELATIONSHIPS[a.relationship].icon} {RELATIONSHIPS[a.relationship].label}
          </Bubble>
        ) : (
          <div className="flex flex-wrap gap-2 pl-10">
            {Object.entries(RELATIONSHIPS).map(([k, v]) => (
              <button key={k} className={chip(false)} onClick={() => setA((s) => ({ ...s, relationship: k }))}>
                {v.icon} {v.label}
              </button>
            ))}
          </div>
        )}

        {a.relationship && <Bubble>Lovely. What is the occasion?</Bubble>}
        {a.relationship &&
          (a.occasion ? (
            <Bubble from="me">
              {OCCASIONS[a.occasion].icon} {OCCASIONS[a.occasion].label}
            </Bubble>
          ) : (
            <div className="flex flex-wrap gap-2 pl-10">
              {Object.entries(OCCASIONS).map(([k, v]) => (
                <button key={k} className={chip(false)} onClick={() => setA((s) => ({ ...s, occasion: k }))}>
                  {v.icon} {v.label}
                </button>
              ))}
            </div>
          ))}

        {a.occasion && (
          <Bubble>
            Do you know the recipient’s birth year? I will read their destiny so the materials bring them luck. (Use the lunar year: born before Tết means the previous year.)
          </Bubble>
        )}
        {a.occasion &&
          (a.element !== undefined ? (
            <Bubble from="me">
              {a.destiny ? `Born ${a.destiny.year}` : a.element ? `Their element is ${a.element}` : 'Skip the feng shui'}
            </Bubble>
          ) : (
            <div className="space-y-3 pl-10">
              <div className="flex max-w-md gap-2">
                <label htmlFor="adv-year" className="sr-only">
                  Birth year
                </label>
                <input
                  id="adv-year"
                  type="number"
                  min="1900"
                  max="2100"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && readYear()}
                  className={`${inputCls} bg-white`}
                  placeholder="e.g. 1968"
                />
                <button onClick={readYear} disabled={!typedDestiny} className={btn.dark}>
                  Read destiny
                </button>
              </div>
              {typedDestiny && (
                <p className="text-xs text-stone-600">
                  {typedDestiny.year} → {typedDestiny.lunarName}, {typedDestiny.napAm} <ElementBadge el={typedDestiny.element} />
                </p>
              )}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-stone-500">or pick the element:</span>
                {Object.entries(ELEMENTS).map(([k, v]) => (
                  <button key={k} onClick={() => setA((s) => ({ ...s, element: k, destiny: null }))} className={`rounded-full px-3 py-1.5 font-bold ${ELEMENT_TONE[k]}`}>
                    {v.vi} · {k}
                  </button>
                ))}
                <button onClick={() => setA((s) => ({ ...s, element: null, destiny: null }))} className="font-semibold text-stone-500 underline">
                  Skip
                </button>
              </div>
            </div>
          ))}

        {a.element !== undefined && (
          <Bubble>
            {a.element ? `${ELEMENTS[a.element].vi} (${a.element}), noted. ` : 'No problem. '}How much would you like to spend per gift?
          </Bubble>
        )}
        {a.element !== undefined &&
          (a.budget ? (
            <Bubble from="me">Up to {formatVND(a.budget)}</Bubble>
          ) : (
            <div className="flex flex-wrap gap-2 pl-10">
              {BUDGETS.map((b) => (
                <button key={b} className={chip(false)} onClick={() => setA((s) => ({ ...s, budget: b }))}>
                  {formatVND(b)}
                </button>
              ))}
            </div>
          ))}

        {a.budget && needsQuantity && <Bubble>How many people are you gifting? Companies save up to 12% from 10 units.</Bubble>}
        {a.budget &&
          needsQuantity &&
          (a.quantity ? (
            <Bubble from="me">{a.quantity === 1 ? 'Just one' : `${a.quantity} recipients`}</Bubble>
          ) : (
            <div className="flex flex-wrap gap-2 pl-10">
              {QUANTITIES.map((q) => (
                <button key={q} className={chip(false)} onClick={() => setA((s) => ({ ...s, quantity: q }))}>
                  {q === 1 ? 'Just one' : `${q} people`}
                </button>
              ))}
            </div>
          ))}

        {step === 'done' && result && (
          <Bubble>
            Done! I scored {result.scored.length} pieces in stock under your budget
            {a.element ? ` and left out ${result.excluded} whose element clashes with ${ELEMENTS[a.element].vi}` : ''}. Here are {result.bundles.length} ready-made gift sets.{' '}
            <button onClick={restart} className="font-semibold text-clay underline">
              Start over
            </button>
          </Bubble>
        )}
        <div ref={endRef} />
      </section>

      {step === 'done' && result && (
        <div className="space-y-8">
          {a.element && <DestinyCard destiny={a.destiny} element={a.element} />}

          {quantity >= 10 && (
            <p className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
              🏢 <strong>Corporate gifting:</strong> {quantity} sets means {quantity}–{quantity * 3} units. With your company tax code at checkout you get <strong>5% off from 10 units, 8% from 30, 12% from 50</strong>, a VAT e-invoice and free VIP freight from 5,000,000 ₫.
            </p>
          )}

          {result.bundles.length === 0 ? (
            <p className="rounded-2xl bg-white p-6 text-sm text-stone-600">Nothing in stock fits this budget. Try a higher budget.</p>
          ) : (
            <div className="grid gap-5 md:grid-cols-3">
              {result.bundles.map((b) => (
                <BundleCard key={b.name} bundle={b} budget={a.budget} quantity={quantity} onAdd={() => addBundle(b)} disabled={Boolean(admin)} />
              ))}
            </div>
          )}

          {card && (
            <section className="grid gap-6 rounded-3xl border border-stone-200 bg-white p-6 md:grid-cols-2">
              <div className="space-y-3">
                <h2 className="font-serif text-2xl font-bold">Your calligraphy card</h2>
                <p className="text-sm text-stone-600">
                  I drafted a wish for {OCCASIONS[a.occasion].label.toLowerCase()}. Edit it, then save it: it is filled in at checkout and our calligrapher hand-writes it.
                </p>
                <input aria-label="Greeting" value={card.headline} maxLength={40} onChange={(e) => setCard({ ...card, headline: e.target.value })} className={inputCls} />
                <textarea aria-label="Message" rows={3} value={card.message} maxLength={150} onChange={(e) => setCard({ ...card, message: e.target.value })} className={inputCls} />
                <input aria-label="Signed by" value={card.from} maxLength={60} onChange={(e) => setCard({ ...card, from: e.target.value })} className={inputCls} placeholder="Signed by (your name)" />
                <button
                  className={btn.dark}
                  onClick={() => {
                    saveGiftDraft(card);
                    toast('Card saved. It will be added at checkout.');
                  }}
                >
                  Save card for checkout
                </button>
              </div>
              <GiftCard headline={card.headline} message={card.message} from={card.from} />
            </section>
          )}

          <section className="space-y-3">
            <h2 className="font-serif text-2xl font-bold">Top single pieces</h2>
            <ol className="grid gap-3 md:grid-cols-2">
              {result.scored
                .filter((s) => s.fit !== 'clash')
                .slice(0, 6)
                .map(({ product: p, element, score, reasons }) => (
                  <li key={p.id} className="flex gap-3 rounded-2xl border border-stone-200 bg-white p-3">
                    <Link to={`/product/${p.id}`} className="flex-none">
                      <ProductImage src={p.image} alt={p.name} className="h-20 w-20 rounded-xl object-cover" />
                    </Link>
                    <div className="min-w-0 flex-1 space-y-1">
                      <Link to={`/product/${p.id}`} className="line-clamp-1 text-sm font-bold hover:underline">
                        {p.name}
                      </Link>
                      <div className="flex items-center gap-2">
                        <ElementBadge el={element} />
                        <span className="text-sm font-bold text-clay">{formatVND(p.price)}</span>
                        <span className="ml-auto text-[11px] font-bold text-forest">{score}% match</span>
                      </div>
                      <p className="text-[11px] text-stone-500">Why {element}: {materialNote(element)}.</p>
                      <ul className="flex flex-wrap gap-1">
                        {reasons.slice(0, 3).map((r) => (
                          <li key={r} className="rounded-full bg-cream px-2 py-0.5 text-[10px] font-semibold text-stone-600">
                            {r}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </li>
                ))}
            </ol>
          </section>

          <p className="text-center text-[11px] text-stone-500">
            How it works: a rule-based expert system that runs in your browser. Each product gets an element from its material; scores combine the Five-Element cycles (
            {Object.entries(GENERATES)
              .map(([k, v]) => `${ELEMENTS[k].vi}→${ELEMENTS[v].vi}`)
              .join(', ')}
            ), the relationship, the occasion, OCOP rating, reviews and budget fit; sets are found by checking every combination of up to three of the best pieces.
          </p>
        </div>
      )}
    </div>
  );
}
