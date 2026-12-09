import { useStore } from '../context/StoreContext.jsx';

const TONES = {
  success: 'bg-forest text-white',
  error: 'bg-red-700 text-white',
  info: 'bg-stone-900 text-white',
};

export default function Toasts() {
  const { toasts } = useStore();
  return (
    <div className="no-print pointer-events-none fixed bottom-4 left-1/2 z-[60] flex w-full max-w-sm -translate-x-1/2 flex-col gap-2 px-4" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} role={t.tone === 'error' ? 'alert' : 'status'} className={`animate-toast rounded-2xl px-4 py-3 text-sm font-semibold shadow-lg ${TONES[t.tone] || TONES.info}`}>
          {t.message}
        </div>
      ))}
    </div>
  );
}
