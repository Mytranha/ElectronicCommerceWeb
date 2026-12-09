import { useStore } from '../context/StoreContext.jsx';
import PhoneVerifyForm from './PhoneVerifyForm.jsx';
import { Modal } from './ui.jsx';

// Sign-in dialog, opened from the header or from pages that need the customer's phone.
export default function VerifyPhoneModal() {
  const { verifyRequest, finishVerify } = useStore();
  if (!verifyRequest) return null;
  return (
    <Modal open title="Sign in with your phone" onClose={() => finishVerify(null)}>
      <p className="mb-5 text-sm leading-relaxed text-stone-600">
        {verifyRequest.reason || 'We send a one-time code by SMS. No password needed.'}
      </p>
      <PhoneVerifyForm onVerified={finishVerify} />
      <p className="mt-4 text-[11px] text-stone-500">You stay signed in on this device for 7 days. SMS is simulated in this prototype.</p>
    </Modal>
  );
}
