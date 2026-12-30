import { useEffect, useState } from 'react';
import { Check, CreditCard, Smartphone } from 'lucide-react';
import { enigmaApi, type PaymentConfigResponse } from '../lib/api';
import type { AuthUser, SubscriptionTier } from '../engine/types';

interface SubscriptionViewProps {
  user: AuthUser;
  authToken: string | null;
}

const PLAN_DETAILS: Array<{
  id: SubscriptionTier;
  name: string;
  audience: string;
  monthly: number;
  annual: number;
  features: string[];
}> = [
  {
    id: 'free',
    name: 'Free',
    audience: 'For curious performers starting out',
    monthly: 0,
    annual: 0,
    features: [
      '3 core routines: Word, Number & Colour Prediction',
      'Standard Performer Control & Spectator Stage separation',
      'ENIGMA Invisible baseline workspace',
      'First two Academy chapters',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    audience: 'For working close-up and parlor mentalists',
    monthly: 19,
    annual: 180,
    features: [
      '7 routines including Object, Name, Location & Symbol',
      'Offline-capable local rehearsal packs',
      'Full Practice Mode checklists & history log',
      'Chapters 1–3 in the ENIGMA Academy',
    ],
  },
  {
    id: 'master',
    name: 'Master',
    audience: 'For stage headliners and corporate shows',
    monthly: 49,
    annual: 468,
    features: [
      'All 9 routines including Drawing Duplication & Final Prediction',
      'Custom routine script drafting with Gemini studio',
      'Complete Academy curriculum & finale architecture',
      'Priority support for React Native Android companion',
    ],
  },
];

export function SubscriptionView({ user, authToken }: SubscriptionViewProps) {
  const [cycle, setCycle] = useState<'monthly' | 'annual'>('monthly');
  const [provider, setProvider] = useState<'razorpay' | 'google_play'>('razorpay');
  const [paymentConfig, setPaymentConfig] = useState<PaymentConfigResponse | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'info' | 'error'; message: string } | null>(null);
  const [busyTier, setBusyTier] = useState<string | null>(null);

  useEffect(() => {
    enigmaApi
      .getPaymentConfig()
      .then(setPaymentConfig)
      .catch(() => setPaymentConfig(null));
  }, []);

  const handleCheckoutRequest = async (tier: SubscriptionTier) => {
    if (tier === 'free') return;
    setFeedback(null);
    setBusyTier(tier);
    try {
      await enigmaApi.createOrder(authToken, {
        tier,
        billingCycle: cycle,
        provider,
      });
      setFeedback({
        kind: 'info',
        message: 'Order initialization reached live merchant handoff.',
      });
    } catch (err) {
      setFeedback({
        kind: 'error',
        message: err instanceof Error ? err.message : 'Checkout is not configured on this server.',
      });
    } finally {
      setBusyTier(null);
    }
  };

  return (
    <div className="space-y-8 animate-enigma-enter">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#F4F1EA]">Membership Plans</h2>
          <p className="mt-1.5 max-w-2xl text-sm text-[#9A958C]">
            Prepared for Razorpay checkout on web and Google Play Billing on Android. Live charges are never simulated when merchant keys are absent.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#12131A] p-1">
          <button
            type="button"
            onClick={() => setCycle('monthly')}
            className={`min-h-[38px] rounded-md px-4 text-xs font-medium whitespace-nowrap ${
              cycle === 'monthly' ? 'bg-[#D6AD55] text-[#08090D]' : 'text-[#9A958C] hover:text-[#F4F1EA]'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setCycle('annual')}
            className={`min-h-[38px] rounded-md px-4 text-xs font-medium whitespace-nowrap ${
              cycle === 'annual' ? 'bg-[#D6AD55] text-[#08090D]' : 'text-[#9A958C] hover:text-[#F4F1EA]'
            }`}
          >
            Annual
          </button>
        </div>
      </div>

      {/* Billing Architecture Target Selector */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-white/8 bg-[#12131A] p-4">
        <span className="text-xs text-[#9A958C]">Checkout channel:</span>
        <button
          type="button"
          onClick={() => setProvider('razorpay')}
          className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg border px-3.5 text-xs font-medium ${
            provider === 'razorpay'
              ? 'border-[#D6AD55] bg-[#30204D]/40 text-[#F4F1EA]'
              : 'border-white/10 text-[#9A958C]'
          }`}
        >
          <CreditCard className="h-3.5 w-3.5" />
          Razorpay (Web) · {paymentConfig?.razorpay.configured ? 'Configured' : 'Awaiting keys'}
        </button>
        <button
          type="button"
          onClick={() => setProvider('google_play')}
          className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg border px-3.5 text-xs font-medium ${
            provider === 'google_play'
              ? 'border-[#D6AD55] bg-[#30204D]/40 text-[#F4F1EA]'
              : 'border-white/10 text-[#9A958C]'
          }`}
        >
          <Smartphone className="h-3.5 w-3.5" />
          Google Play Billing (Android) · {paymentConfig?.googlePlay.configured ? 'Configured' : 'Awaiting package'}
        </button>
      </div>

      {feedback && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-xs leading-relaxed ${
            feedback.kind === 'error'
              ? 'border-amber-400/35 bg-amber-950/30 text-amber-100'
              : 'border-emerald-400/35 bg-emerald-950/30 text-emerald-100'
          }`}
        >
          {feedback.message}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {PLAN_DETAILS.map((plan) => {
          const isCurrent = user.tier === plan.id;
          const price = cycle === 'monthly' ? plan.monthly : plan.annual;
          return (
            <div
              key={plan.id}
              className={`flex flex-col rounded-2xl p-6 sm:p-7 ${
                plan.id === 'master' ? 'obsidian-surface border-[#D6AD55]/45' : 'charcoal-card'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-2xl font-semibold text-[#F4F1EA]">{plan.name}</h3>
                  {isCurrent && <span className="text-xs font-medium text-[#D6AD55]">Current Access</span>}
                </div>
                <p className="mt-1.5 text-xs text-[#9A958C]">{plan.audience}</p>
                <p className="mt-6 font-mono text-3xl font-medium tabular-nums text-[#F4F1EA]">
                  ${price}
                  <span className="ml-1 font-sans text-xs font-normal text-[#9A958C]">
                    /{cycle === 'monthly' ? 'mo' : 'yr'}
                  </span>
                </p>
              </div>

              <ul className="mt-6 flex-1 space-y-3 border-t border-white/8 pt-6 text-sm text-[#C8C3B9]">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#D6AD55]" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                disabled={plan.id === 'free' || busyTier === plan.id}
                onClick={() => handleCheckoutRequest(plan.id)}
                className={`mt-7 inline-flex min-h-[44px] w-full items-center justify-center rounded-lg px-4 text-sm font-semibold transition-colors ${
                  plan.id === 'free'
                    ? 'border border-white/10 bg-[#08090D] text-[#9A958C]'
                    : 'bg-[#D6AD55] text-[#08090D] hover:bg-[#E8C77B]'
                } disabled:opacity-60`}
              >
                {plan.id === 'free'
                  ? 'Included by Default'
                  : busyTier === plan.id
                    ? 'Checking Merchant Config...'
                    : `Prepare ${plan.name} Checkout`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
