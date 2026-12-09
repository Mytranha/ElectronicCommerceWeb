import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';

const linkCls = ({ isActive }) =>
  `border-b-2 pb-1 transition hover:text-black ${isActive ? 'border-clay text-clay' : 'border-transparent'}`;

export default function Header() {
  const { cartCount, setCartOpen, customer, saveCustomer, admin, saveAdmin, toast } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => setMenuOpen(false), [location.pathname]);

  const submitSearch = (e) => {
    e.preventDefault();
    navigate(`/shop?q=${encodeURIComponent(query.trim())}`);
  };

  const nav = [
    { to: '/', label: 'Home', end: true },
    { to: '/shop', label: 'Shop' },
    { to: '/advisor', label: '✨ Gift Advisor' },
    ...(admin ? [] : [{ to: '/orders', label: 'My Orders' }]),
    { to: '/admin', label: admin ? 'Dashboard' : 'Admin' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-cream/95 backdrop-blur">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
        Skip to content
      </a>
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <button className="rounded-lg p-2 md:hidden" onClick={() => setMenuOpen((v) => !v)} aria-label="Open menu" aria-expanded={menuOpen}>
            <span className="block h-0.5 w-5 bg-stone-800" />
            <span className="mt-1.5 block h-0.5 w-5 bg-stone-800" />
            <span className="mt-1.5 block h-0.5 w-5 bg-stone-800" />
          </button>
          <Link to="/" className="font-serif text-2xl font-extrabold tracking-tight text-clay-dark">
            V-CRAFTHUB
          </Link>
          {admin && <span className="hidden rounded-md bg-stone-900 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-400 sm:inline">Admin</span>}
        </div>

        <nav className="hidden items-center gap-7 text-sm font-semibold text-stone-700 md:flex" aria-label="Main">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={linkCls}>
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <form onSubmit={submitSearch} className="relative hidden lg:block" role="search">
            <label htmlFor="site-search" className="sr-only">
              Search products
            </label>
            <input
              id="site-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search crafts, villages…"
              className="w-52 rounded-full border border-stone-200 bg-stone-100 py-2 pl-4 pr-9 text-xs focus:border-clay focus:outline-none"
            />
            <button type="submit" className="absolute right-3 top-1.5 text-xs" aria-label="Search">
              🔍
            </button>
          </form>

          {admin ? (
            <button
              onClick={() => {
                saveAdmin(null);
                toast('Signed out of admin mode.', 'info');
                navigate('/');
              }}
              className="rounded-full bg-red-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-700"
            >
              Sign out
            </button>
          ) : (
            <>
              {customer && (
                <button
                  onClick={() => {
                    saveCustomer(null);
                    toast('Phone session ended.', 'info');
                  }}
                  title="End phone session"
                  className="hidden items-center gap-1 rounded-full bg-amber-100 px-3 py-1.5 text-[11px] font-semibold text-stone-800 hover:bg-amber-200 lg:flex"
                >
                  📱 {customer.phone} ✓
                </button>
              )}
              <button
                onClick={() => setCartOpen(true)}
                className="flex items-center gap-2 rounded-full bg-forest px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-forest-dark"
                aria-label={`Open cart, ${cartCount} items`}
              >
                🛒 <span className="hidden sm:inline">Cart</span>
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-bold text-stone-950">{cartCount}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {menuOpen && (
        <nav className="border-t border-stone-200 bg-cream px-4 pb-4 md:hidden" aria-label="Mobile">
          <form onSubmit={submitSearch} className="py-3" role="search">
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search crafts, villages…" className="w-full rounded-full border border-stone-200 bg-white px-4 py-2 text-sm" />
          </form>
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `block rounded-xl px-3 py-2.5 text-sm font-semibold ${isActive ? 'bg-white text-clay' : 'text-stone-700'}`}>
              {n.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
