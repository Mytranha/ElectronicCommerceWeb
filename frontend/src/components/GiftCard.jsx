// Preview of the hand-written calligraphy card that travels with a gift.
export default function GiftCard({ headline, message, from, className = '' }) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border-4 border-double border-[#B8892F] bg-[#FBF3E4] px-6 py-6 text-center shadow-inner ${className}`}
      style={{ backgroundImage: 'radial-gradient(circle at 15% 20%, rgba(184,74,39,0.07), transparent 40%), radial-gradient(circle at 85% 85%, rgba(27,77,62,0.08), transparent 45%)' }}
    >
      <span aria-hidden="true" className="absolute right-2 top-2 grid h-9 w-9 rotate-6 place-items-center rounded-md border-2 border-clay/70 font-serif text-[8px] font-bold leading-tight text-clay/80">
        V-C
        <br />
        HUB
      </span>
      {headline && <p className="px-8 font-script text-3xl font-bold leading-tight text-clay-dark">{headline}</p>}
      <p className="mx-auto mt-3 max-w-sm whitespace-pre-line font-script text-xl leading-snug text-stone-800">
        {message || 'Your message will appear here, written by our calligrapher.'}
      </p>
      {from && <p className="mt-4 font-script text-lg text-forest">— {from}</p>}
      <p className="mt-4 text-[9px] font-bold uppercase tracking-[0.25em] text-stone-400">Hand-written calligraphy card · V-CraftHub</p>
    </div>
  );
}
