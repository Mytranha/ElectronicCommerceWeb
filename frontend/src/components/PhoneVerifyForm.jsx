import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { Spinner, btn, inputCls, labelCls } from './ui.jsx';

// Two-step phone verification: request a one-time code, then confirm it.
// In this prototype the SMS is simulated and the code is shown on screen.
// Used in the sign-in dialog and inline on the checkout page.
export default function PhoneVerifyForm({ onVerified, compact = false, idPrefix = 'otp' }) {
  const [step, setStep] = useState('phone');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [demoCode, setDemoCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const sendCode = async (e) => {
    e?.preventDefault();
    setBusy(true);
    setError('');
    try {
      const data = await api('/auth/otp/request', { method: 'POST', body: { phone } });
      setPhone(data.phone);
      setDemoCode(data.demoCode || '');
      setCode('');
      setStep('code');
      setCooldown(30);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const verify = async (e) => {
    e?.preventDefault();
    setBusy(true);
    setError('');
    try {
      const session = await api('/auth/otp/verify', { method: 'POST', body: { phone, code } });
      onVerified(session);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  // Checkout renders this inside its own <form>, so Enter is handled here instead of nested forms.
  const onEnter = (fn) => (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      fn();
    }
  };

  if (step === 'phone') {
    return (
      <div className={compact ? 'flex flex-col gap-2 sm:flex-row sm:items-start' : 'space-y-4'}>
        <div className={compact ? 'flex-1' : ''}>
          <label htmlFor={`${idPrefix}-phone`} className={compact ? 'sr-only' : labelCls}>
            Mobile number
          </label>
          <input
            id={`${idPrefix}-phone`}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            autoFocus={!compact}
            placeholder="Mobile number, e.g. 0903123456"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            onKeyDown={onEnter(sendCode)}
            className={inputCls}
          />
          {error && <p className="mt-1 text-xs font-medium text-red-700">{error}</p>}
        </div>
        <button type="button" onClick={sendCode} disabled={busy || phone.trim().length < 9} className={`${btn.primary} ${compact ? 'py-3' : 'w-full py-3'}`}>
          {busy && <Spinner className="h-4 w-4" />} Send code
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {demoCode && (
        <div className="rounded-2xl border border-sky-200 bg-sky-50 p-3 text-sm text-sky-950" role="status">
          <p className="text-[11px] font-bold uppercase tracking-wider text-sky-700">📩 Simulated SMS to {phone}</p>
          <p className="mt-0.5">
            Your V-CraftHub code is <strong className="font-mono text-base tracking-widest">{demoCode}</strong>. It expires in 5 minutes.
          </p>
        </div>
      )}
      <div className={compact ? 'flex flex-col gap-2 sm:flex-row' : 'space-y-4'}>
        <div className={compact ? 'flex-1' : ''}>
          <label htmlFor={`${idPrefix}-code`} className={compact ? 'sr-only' : labelCls}>
            6-digit code
          </label>
          <input
            id={`${idPrefix}-code`}
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            maxLength={6}
            placeholder="6-digit code"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            onKeyDown={onEnter(() => code.length === 6 && verify())}
            className={`${inputCls} text-center font-mono text-lg tracking-[0.4em]`}
          />
        </div>
        <button type="button" onClick={verify} disabled={busy || code.length !== 6} className={`${btn.dark} ${compact ? 'py-3' : 'w-full py-3'}`}>
          {busy && <Spinner className="h-4 w-4" />} Verify
        </button>
      </div>
      {error && <p className="text-xs font-medium text-red-700">{error}</p>}
      <div className="flex justify-between text-xs">
        <button type="button" className="font-semibold text-stone-600 underline" onClick={() => setStep('phone')}>
          Change number
        </button>
        <button type="button" disabled={cooldown > 0 || busy} className="font-semibold text-clay underline disabled:text-stone-400 disabled:no-underline" onClick={sendCode}>
          {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
        </button>
      </div>
    </div>
  );
}
