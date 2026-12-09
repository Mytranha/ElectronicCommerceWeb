import { useEffect, useState } from 'react';
import { useStore } from '../context/StoreContext.jsx';
import { api } from '../lib/api.js';
import { Modal, Spinner, btn, inputCls, labelCls } from './ui.jsx';

// Two-step phone verification: request a one-time code, then confirm it.
// In this prototype the SMS is simulated and the code is shown on screen.
export default function VerifyPhoneModal() {
  const { verifyRequest, finishVerify } = useStore();
  const [step, setStep] = useState('phone');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [demoCode, setDemoCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (verifyRequest) {
      setStep('phone');
      setCode('');
      setError('');
      setDemoCode('');
    }
  }, [verifyRequest]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  if (!verifyRequest) return null;

  const sendCode = async (e) => {
    e?.preventDefault();
    setBusy(true);
    setError('');
    try {
      const data = await api('/auth/otp/request', { method: 'POST', body: { phone } });
      setPhone(data.phone);
      setDemoCode(data.demoCode || '');
      setStep('code');
      setCooldown(30);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const verify = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const session = await api('/auth/otp/verify', { method: 'POST', body: { phone, code } });
      finishVerify(session);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open title="Verify your phone number" onClose={() => finishVerify(null)}>
      <p className="mb-5 text-sm leading-relaxed text-stone-600">
        {verifyRequest.reason || 'We use your phone number to confirm orders and let you track them privately.'}
      </p>

      {step === 'phone' ? (
        <form onSubmit={sendCode} className="space-y-4">
          <div>
            <label htmlFor="otp-phone" className={labelCls}>
              Mobile number
            </label>
            <input id="otp-phone" type="tel" inputMode="tel" autoFocus required placeholder="e.g. 0903123456" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputCls} />
          </div>
          {error && <p className="text-sm font-medium text-red-700">{error}</p>}
          <button type="submit" disabled={busy} className={`${btn.primary} w-full py-3`}>
            {busy ? <Spinner className="h-4 w-4" /> : null} Send verification code
          </button>
        </form>
      ) : (
        <form onSubmit={verify} className="space-y-4">
          {demoCode && (
            <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-950" role="status">
              <p className="text-[11px] font-bold uppercase tracking-wider text-sky-700">📩 Simulated SMS to {phone}</p>
              <p className="mt-1">
                Your V-CraftHub code is <strong className="font-mono text-base tracking-widest">{demoCode}</strong>. It expires in 5 minutes.
              </p>
            </div>
          )}
          <div>
            <label htmlFor="otp-code" className={labelCls}>
              6-digit code
            </label>
            <input
              id="otp-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              required
              maxLength={6}
              placeholder="••••••"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              className={`${inputCls} text-center font-mono text-lg tracking-[0.5em]`}
            />
          </div>
          {error && <p className="text-sm font-medium text-red-700">{error}</p>}
          <button type="submit" disabled={busy || code.length !== 6} className={`${btn.primary} w-full py-3`}>
            {busy ? <Spinner className="h-4 w-4" /> : null} Verify & continue
          </button>
          <div className="flex justify-between text-xs">
            <button type="button" className="font-semibold text-stone-600 underline" onClick={() => setStep('phone')}>
              Change number
            </button>
            <button type="button" disabled={cooldown > 0 || busy} className="font-semibold text-clay underline disabled:text-stone-400 disabled:no-underline" onClick={sendCode}>
              {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
