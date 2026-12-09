import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { ProductImage, Spinner, btn } from '../components/ui.jsx';

const CATEGORY_CARDS = [
  { name: 'Traditional Ceramics', kicker: 'Mastery in clay', image: 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=80' },
  { name: 'Silk & Lacquer', kicker: 'Royal craft', image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=900&q=80' },
  { name: 'Tea & Incense', kicker: 'Highland rituals', image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=900&q=80' },
  { name: 'Gift Bundles', kicker: 'Ready to give', image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=900&q=80' },
];

const PROMISES = [
  { icon: '🏺', title: 'Verified origin', text: 'Every item shows its craft village, artisan and OCOP rating.' },
  { icon: '🛡️', title: '100% breakage insurance', text: 'Shockproof packing; broken on arrival means a free replacement.' },
  { icon: '✨', title: 'Feng Shui gift advisor', text: 'Find a gift that suits the recipient’s element and your budget.' },
  { icon: '🧾', title: 'VAT e-invoice for companies', text: 'Enter a tax code at checkout for corporate gifting.' },
];

export default function HomePage() {
  const { products, productsState } = useStore();
  const trending = products.slice(0, 8);

  return (
    <div className="space-y-20 pb-8">
      <section className="relative flex min-h-[78vh] items-end overflow-hidden bg-stone-900 p-6 sm:p-12 md:p-16">
        <img
          src="https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=2000&q=85"
          alt=""
          className="absolute inset-0 h-full w-full scale-105 object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
        <div className="relative z-10 max-w-2xl space-y-6 text-white">
          <span className="rounded-full bg-amber-400/90 px-3 py-1 text-xs font-bold uppercase tracking-wider text-stone-950">OCOP-certified craft villages</span>
          <h1 className="font-serif text-4xl font-extrabold leading-none tracking-tight sm:text-6xl md:text-7xl">Soul of Vietnamese Heritage</h1>
          <p className="max-w-xl text-sm font-light leading-relaxed text-stone-200 md:text-base">
            Ceramics, silk, lacquer, tea and incense made by Vietnamese artisans — each piece with a clear origin, delivered safely to your door.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/shop" className="rounded-full bg-white px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-stone-900 hover:bg-stone-200">
              Shop the collection
            </Link>
            <Link to="/advisor" className="rounded-full bg-clay px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-clay-dark">
              Find a gift with AI
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-4 px-6 sm:grid-cols-2 lg:grid-cols-4" aria-label="Our promises">
        {PROMISES.map((p) => (
          <div key={p.title} className="rounded-3xl border border-stone-200 bg-white p-5">
            <p className="text-2xl" aria-hidden="true">
              {p.icon}
            </p>
            <h2 className="mt-2 font-serif text-lg font-bold text-stone-900">{p.title}</h2>
            <p className="mt-1 text-sm text-stone-600">{p.text}</p>
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-7xl space-y-6 px-6">
        <h2 className="font-serif text-3xl font-bold text-stone-900">Shop by category</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORY_CARDS.map((c) => (
            <Link key={c.name} to={`/shop?category=${encodeURIComponent(c.name)}`} className="group relative h-80 overflow-hidden rounded-3xl shadow-md">
              <ProductImage src={c.image} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/75 via-transparent to-transparent p-6">
                <span className="text-xs font-bold uppercase tracking-widest text-amber-300">{c.kicker}</span>
                <h3 className="mt-1 font-serif text-2xl font-bold text-white">{c.name}</h3>
                <span className="mt-3 w-max rounded-full bg-white px-4 py-1.5 text-xs font-bold text-stone-900">Explore →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-6 px-6">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-serif text-3xl font-bold text-stone-900">Curated picks</h2>
          <Link to="/shop" className="text-xs font-bold uppercase tracking-wider text-clay hover:underline">
            View all →
          </Link>
        </div>
        {productsState === 'loading' && products.length === 0 ? (
          <div className="flex justify-center py-16 text-clay">
            <Spinner className="h-8 w-8" />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {trending.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      <section className="mx-auto max-w-7xl px-6">
        <div className="grid items-center gap-8 overflow-hidden rounded-3xl bg-gradient-to-r from-[#5A2310] to-forest p-8 text-white shadow-xl md:grid-cols-2 md:p-12">
          <div className="space-y-4">
            <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wider">E-Commerce 4.0</span>
            <h2 className="font-serif text-3xl font-bold md:text-4xl">Not sure what to give?</h2>
            <p className="text-sm text-stone-200">
              Tell our advisor the budget, the occasion and the recipient’s birth year. It works out their Five-Element destiny (Ngũ Hành) and ranks the gifts that suit them best — with a reason for each.
            </p>
            <Link to="/advisor" className="inline-flex rounded-full bg-white px-6 py-3 text-xs font-bold uppercase tracking-wider text-stone-900 hover:bg-stone-200">
              Try the Gift Advisor
            </Link>
          </div>
          <ul className="grid grid-cols-5 gap-2 text-center text-xs font-bold">
            {[
              ['Kim', 'Metal', 'bg-stone-200 text-stone-800'],
              ['Mộc', 'Wood', 'bg-emerald-200 text-emerald-900'],
              ['Thủy', 'Water', 'bg-sky-200 text-sky-900'],
              ['Hỏa', 'Fire', 'bg-red-200 text-red-900'],
              ['Thổ', 'Earth', 'bg-amber-200 text-amber-900'],
            ].map(([vi, en, tone]) => (
              <li key={en} className={`rounded-2xl px-1 py-5 ${tone}`}>
                <span className="block font-serif text-lg">{vi}</span>
                {en}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
