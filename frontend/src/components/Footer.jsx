import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-20 bg-stone-900 pb-10 pt-14 text-stone-300">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 border-b border-stone-800 px-6 pb-10 text-sm md:grid-cols-4">
        <div className="col-span-2 space-y-3 md:col-span-1">
          <p className="font-serif text-xl font-bold text-white">V-CraftHub</p>
          <p className="text-xs leading-relaxed text-stone-400">
            Authentic Vietnamese handicrafts and OCOP products, sourced from traditional craft villages and delivered with breakage insurance.
          </p>
        </div>
        <div className="space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-white">Shop</h2>
          <ul className="space-y-2 text-xs text-stone-400">
            <li><Link className="hover:text-white" to="/shop?category=Traditional%20Ceramics">Traditional Ceramics</Link></li>
            <li><Link className="hover:text-white" to="/shop?category=Silk%20%26%20Lacquer">Silk & Lacquer</Link></li>
            <li><Link className="hover:text-white" to="/shop?category=Tea%20%26%20Incense">Tea & Incense</Link></li>
            <li><Link className="hover:text-white" to="/shop?category=Gift%20Bundles">Gift Bundles</Link></li>
          </ul>
        </div>
        <div className="space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-white">Customer care</h2>
          <ul className="space-y-2 text-xs text-stone-400">
            <li><Link className="hover:text-white" to="/orders">Track my order</Link></li>
            <li><Link className="hover:text-white" to="/help/shipping">Shipping & delivery</Link></li>
            <li><Link className="hover:text-white" to="/help/returns">Returns & breakage claims</Link></li>
            <li><Link className="hover:text-white" to="/help/payment">Payment methods</Link></li>
            <li><Link className="hover:text-white" to="/help/contact">Contact us</Link></li>
          </ul>
        </div>
        <div className="space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-white">About</h2>
          <ul className="space-y-2 text-xs text-stone-400">
            <li><Link className="hover:text-white" to="/help/about">Our mission & OCOP</Link></li>
            <li><Link className="hover:text-white" to="/help/passport">Craft Passport</Link></li>
            <li><Link className="hover:text-white" to="/verify">Verify a piece</Link></li>
            <li><Link className="hover:text-white" to="/help/corporate">Corporate gifting</Link></li>
            <li><Link className="hover:text-white" to="/help/terms">Terms of sale</Link></li>
            <li><Link className="hover:text-white" to="/help/privacy">Privacy policy</Link></li>
          </ul>
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-6 pt-6 text-[11px] text-stone-500 md:flex-row md:justify-between">
        <p>© 2026 V-CraftHub · CO3027 Electronic Commerce student project, Ho Chi Minh City University of Technology.</p>
        <p>Prototype for study purposes — payments and SMS are simulated.</p>
      </div>
    </footer>
  );
}
