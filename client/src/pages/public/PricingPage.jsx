import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { clsx } from 'clsx';

const PLANS = [
  {
    name:'Free', price:'$0', period:'/year', tier:'basic',
    desc:'Get started and explore the platform',
    features:['Up to 20 product listings','Basic supplier profile','Standard search visibility','Email support'],
    cta:'Get Started', highlight:false,
  },
  {
    name:'Verified', price:'$0', period:'one-time KYC', tier:'verified',
    desc:'Build buyer trust with verification',
    features:['Up to 50 product listings','✅ Verified Supplier badge','RFQ access','Priority email support','Business license verified'],
    cta:'Get Verified', highlight:false,
  },
  {
    name:'Gold Supplier', price:'$299', period:'/year', tier:'gold',
    desc:'Maximum visibility and growth',
    features:['Unlimited product listings','🏅 Gold Supplier badge','Homepage featured placement','Priority search ranking','Dedicated support','Advanced analytics dashboard'],
    cta:'Upgrade to Gold', highlight:true,
  },
  {
    name:'Trade Assurance', price:'$499', period:'/year + 1% per order', tier:'trade_assurance',
    desc:'Buyer protection drives more orders',
    features:['Everything in Gold','🛡️ Trade Assurance badge','Buyer payment protection','Dispute mediation support','Featured in Trade Assured filter','Escrow payment handling'],
    cta:'Add Trade Assurance', highlight:false,
  },
];

export default function PricingPage() {
  return (
    <div>
      <div className="bg-brand-dark2 border-b border-border py-14 text-center">
        <div className="container max-w-2xl">
          <h1 className="text-3xl font-bold text-[#E6EDF3] mb-3">Supplier Plans</h1>
          <p className="text-muted">Choose the tier that fits your business — buyers always browse and order for free.</p>
        </div>
      </div>

      <div className="section container max-w-6xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PLANS.map(plan => (
            <div key={plan.name} className={clsx(
              'rounded-xl p-6 border flex flex-col',
              plan.highlight ? 'border-brand-gold bg-gradient-to-b from-yellow-900/10 to-transparent relative' : 'border-border bg-brand-dark2'
            )}>
              {plan.highlight && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-brand-gold text-brand-dark text-[10px] font-bold px-3 py-1 rounded-full">
                  MOST POPULAR
                </span>
              )}
              <h3 className="font-bold text-[#E6EDF3] mb-1">{plan.name}</h3>
              <p className="text-xs text-muted mb-4">{plan.desc}</p>
              <div className="mb-5">
                <span className="text-3xl font-black text-[#E6EDF3]">{plan.price}</span>
                <span className="text-xs text-muted ml-1">{plan.period}</span>
              </div>
              <ul className="space-y-2.5 flex-1 mb-6">
                {plan.features.map(f => (
                  <li key={f} className="flex items-start gap-2 text-sm text-muted">
                    <Check size={14} className="text-teal-400 shrink-0 mt-0.5"/>
                    {f}
                  </li>
                ))}
              </ul>
              <Link to="/register?role=supplier"
                className={plan.highlight ? 'btn-primary text-center py-2.5' : 'btn-ghost text-center py-2.5'}>
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>

        {/* FAQ-ish note */}
        <div className="mt-12 card max-w-2xl mx-auto text-center">
          <h3 className="font-semibold text-[#E6EDF3] mb-2">Buyers always free</h3>
          <p className="text-sm text-muted">Browsing, sending RFQs, messaging suppliers, and placing orders is completely free for buyers on MeiHua Mart — no subscription required.</p>
        </div>
      </div>
    </div>
  );
}
