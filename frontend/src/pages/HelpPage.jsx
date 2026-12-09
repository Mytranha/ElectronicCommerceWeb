import { Link, NavLink, useParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { formatVND } from '../lib/format.js';
import NotFoundPage from './NotFoundPage.jsx';

function Shipping() {
  const { config } = useStore();
  return (
    <>
      <p>Every parcel is packed in three layers of shockproof foam and insured against breakage for its full value.</p>
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b text-[11px] uppercase tracking-wider text-stone-500">
            <th className="py-2">Option</th>
            <th className="py-2">Details</th>
            <th className="py-2 text-right">Fee</th>
          </tr>
        </thead>
        <tbody>
          {config.shippingOptions.map((o) => (
            <tr key={o.id} className="border-b border-stone-100">
              <td className="py-2 font-semibold">{o.label}</td>
              <td className="py-2">{o.description}</td>
              <td className="py-2 text-right">{formatVND(o.fee)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>You can follow each step (confirmed, packed, shipping, delivered) on the <Link to="/orders" className="underline">My Orders</Link> page.</p>
    </>
  );
}

function Corporate() {
  const { config } = useStore();
  return (
    <>
      <p>Companies use V-CraftHub for Tết, partner and staff gifts. Tick <em>Company order</em> at checkout and enter your tax code to get:</p>
      <ul className="list-disc space-y-1 pl-5">
        <li>a VAT e-invoice for the order;</li>
        <li>a volume discount on merchandise, applied automatically by our server:</li>
      </ul>
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b text-[11px] uppercase tracking-wider text-stone-500">
            <th className="py-2">Units in one order</th>
            <th className="py-2 text-right">Discount</th>
          </tr>
        </thead>
        <tbody>
          {(config.b2bTiers || []).map((t) => (
            <tr key={t.minUnits} className="border-b border-stone-100">
              <td className="py-2">{t.minUnits}+ units</td>
              <td className="py-2 text-right font-bold">{Math.round(t.rate * 100)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>Add Tết gift boxes or lacquer keepsake boxes and a hand-written calligraphy card at checkout. VIP B2B freight is free from 5,000,000 ₫. Each piece comes with its own numbered Craft Passport, so your partners know the gift is genuine.</p>
    </>
  );
}

const PAGES = {
  corporate: { title: 'Corporate gifting', body: <Corporate /> },
  passport: {
    title: 'Craft Passport (authenticity)',
    body: (
      <>
        <p>Every piece we sell gets a numbered certificate, for example <code>VC-CE26-CHUDAU</code>: VC = V-CraftHub, CE = ceramics, 26 = year issued, then six random characters that cannot be guessed.</p>
        <p>The certificate names the craft village, the artisan and the OCOP rating, and carries a QR code. Scanning it opens <Link to="/verify" className="underline">our verification page</Link>, which checks the serial against our registry.</p>
        <p>If an order is cancelled, its serials are marked <em>void</em>. A serial that is void or not found means the piece did not come from V-CraftHub.</p>
        <p>The public page shows only the buyer’s initials, never a phone number or address.</p>
      </>
    ),
  },
  shipping: { title: 'Shipping & delivery', body: <Shipping /> },
  returns: {
    title: 'Returns & breakage claims',
    body: (
      <>
        <p><strong>Breakage insurance:</strong> if an item arrives cracked or broken, open the order page and press <em>Report it here</em> within 7 days of delivery. Describe the damage; the store reviews the claim and sends a free insured replacement (or a full refund). You can follow the claim status on the same page.</p>
        <p><strong>Returns:</strong> unused items in their original packaging can be returned within 7 days of delivery. Tea, incense and food products can only be returned if the seal is unopened.</p>
        <p><strong>Refunds</strong> are made to the original payment method within 5–7 working days after we receive the item.</p>
        <p><strong>Cancelling:</strong> you can cancel an order yourself on the order page until it is packed.</p>
      </>
    ),
  },
  payment: {
    title: 'Payment methods',
    body: (
      <>
        <p><strong>Cash on delivery (COD):</strong> pay the courier when the parcel arrives.</p>
        <p><strong>Bank transfer via VietQR:</strong> after placing the order, scan the QR code with any Vietnamese banking app, using the order code as the transfer content. Tap “I have transferred” and the store confirms the payment.</p>
        <p>In this student prototype, payments are simulated and the bank account is not real.</p>
      </>
    ),
  },
  terms: {
    title: 'Terms of sale',
    body: (
      <>
        <p>By ticking the agreement box at checkout you confirm that your delivery details are correct and you accept these terms (click-wrap agreement).</p>
        <p>Prices are shown before 8% VAT; the final total including VAT and shipping is shown before you confirm. The contract is formed when the order is confirmed by the store.</p>
        <p>Products are handmade, so small variations in colour and pattern are part of their character and are not defects.</p>
        <p>Business buyers who enter a tax code receive a VAT e-invoice for the order.</p>
      </>
    ),
  },
  privacy: {
    title: 'Privacy policy',
    body: (
      <>
        <p>We collect only what is needed to deliver your order: name, phone number, address and, for companies, the tax code.</p>
        <p>Your phone number is verified with a one-time code, and only you (after verification) and store staff can see your orders.</p>
        <p>We do not sell personal data. You can ask us to delete your data at any time, in line with Decree 13/2023/ND-CP on personal data protection.</p>
      </>
    ),
  },
  about: {
    title: 'Our mission & OCOP',
    body: (
      <>
        <p>V-CraftHub brings products from Vietnam’s traditional craft villages — Bat Trang and Chu Dau ceramics, Van Phuc silk, Ha Thai lacquer, Ta Xua tea, Quang Nam agarwood — to customers who value authenticity.</p>
        <p><strong>OCOP</strong> (One Commune One Product) is Vietnam’s national programme that rates local products from 3 to 5 stars for quality and origin. Every product page shows its rating, village and artisan.</p>
      </>
    ),
  },
  contact: {
    title: 'Contact us',
    body: (
      <>
        <p>V-CraftHub — CO3027 Electronic Commerce project, Ho Chi Minh City University of Technology.</p>
        <p>This is a student prototype; there is no real customer service line. For the demo, order questions can be handled through the admin dashboard.</p>
      </>
    ),
  },
};

export default function HelpPage() {
  const { slug } = useParams();
  const page = PAGES[slug];
  if (!page) return <NotFoundPage />;
  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-4">
      <nav className="space-y-1 text-sm md:col-span-1" aria-label="Help topics">
        {Object.entries(PAGES).map(([k, p]) => (
          <NavLink key={k} to={`/help/${k}`} className={({ isActive }) => `block rounded-xl px-3 py-2 ${isActive ? 'bg-white font-bold text-clay' : 'text-stone-700 hover:bg-white'}`}>
            {p.title}
          </NavLink>
        ))}
      </nav>
      <article className="space-y-4 rounded-3xl border border-stone-200 bg-white p-8 leading-relaxed text-stone-700 md:col-span-3">
        <h1 className="font-serif text-3xl font-bold text-stone-900">{page.title}</h1>
        {page.body}
      </article>
    </div>
  );
}
