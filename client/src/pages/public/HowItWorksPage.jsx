import { Link } from 'react-router-dom';
import { Search, FileText, MessageSquare, CreditCard, Truck, CheckCircle, ShieldCheck, Award, Factory } from 'lucide-react';

const BUYER_STEPS = [
  [Search,'Discover Products','Browse 100,000+ products across 15 categories, or search by HS code, brand, or keyword.'],
  [FileText,'Send RFQ','Request a quotation with your quantity, target price, and specifications. Multiple suppliers respond.'],
  [MessageSquare,'Negotiate & Chat','Compare quotes, chat directly with suppliers, and finalize terms — price, MOQ, lead time.'],
  [CreditCard,'Secure Payment','Pay via bKash, Alipay, Stripe, PayPal, or bank transfer. Trade Assurance holds funds in escrow.'],
  [Truck,'Track Shipment','Real-time tracking from factory to your door — DHL, FedEx, Cainiao, Maersk integration.'],
  [CheckCircle,'Confirm Delivery','Inspect goods and confirm delivery. Payment releases to the supplier automatically.'],
];

const SUPPLIER_STEPS = [
  [Factory,'Register & Verify','Submit business license, export registration, and factory details for KYC verification.'],
  [Award,'Get Verified Badge','Once approved, earn Verified Supplier status. Build toward Gold and Trade Assurance tiers.'],
  [FileText,'List Products','Add products with HS codes, pricing tiers, MOQ, and shipping terms across our category tree.'],
  [MessageSquare,'Respond to RFQs','Receive buyer inquiries directly and send competitive quotes.'],
  [CreditCard,'Get Paid Securely','Receive payment through escrow once delivery is confirmed — protected from non-payment.'],
];

export default function HowItWorksPage() {
  return (
    <div>
      <div className="bg-brand-dark2 border-b border-border py-14 text-center">
        <div className="container max-w-2xl">
          <h1 className="text-3xl font-bold text-[#E6EDF3] mb-3">How MeiHua Mart Works</h1>
          <p className="text-muted">From discovery to delivery — a transparent, protected path for global B2B trade.</p>
        </div>
      </div>

      {/* Buyer flow */}
      <section className="section">
        <div className="container max-w-4xl">
          <h2 className="text-xl font-bold text-[#E6EDF3] mb-1">For Buyers</h2>
          <p className="text-muted text-sm mb-8">Source products from verified global suppliers in 6 steps</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {BUYER_STEPS.map(([Icon, title, desc], i) => (
              <div key={title} className="card relative">
                <span className="absolute -top-2 -left-2 w-7 h-7 bg-brand-red rounded-full text-white text-xs font-bold flex items-center justify-center">{i+1}</span>
                <Icon size={22} className="text-brand-gold mb-3"/>
                <h3 className="font-semibold text-[#E6EDF3] mb-1.5">{title}</h3>
                <p className="text-xs text-muted leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Supplier flow */}
      <section className="section bg-brand-dark2">
        <div className="container max-w-4xl">
          <h2 className="text-xl font-bold text-[#E6EDF3] mb-1">For Suppliers</h2>
          <p className="text-muted text-sm mb-8">Reach global buyers and grow export sales in 5 steps</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SUPPLIER_STEPS.map(([Icon, title, desc], i) => (
              <div key={title} className="card relative">
                <span className="absolute -top-2 -left-2 w-7 h-7 bg-brand-gold rounded-full text-brand-dark text-xs font-bold flex items-center justify-center">{i+1}</span>
                <Icon size={22} className="text-teal-400 mb-3"/>
                <h3 className="font-semibold text-[#E6EDF3] mb-1.5">{title}</h3>
                <p className="text-xs text-muted leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust system */}
      <section id="verified" className="section">
        <div className="container max-w-4xl">
          <h2 className="text-xl font-bold text-[#E6EDF3] mb-6">Trust & Verification System</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              ['✅','Verified Supplier','Business license, export registration, and tax documents reviewed and confirmed by our team.'],
              ['🏅','Gold Supplier','Verified status + 6 months active + 10+ completed orders + 4.0+ buyer rating.'],
              ['🛡️','Trade Assurance','Payment held in escrow until delivery confirmed. Covers quality and on-time shipment disputes.'],
              ['🏭','Factory Verified','On-site or remote factory inspection confirming production capability claims.'],
            ].map(([icon, title, desc]) => (
              <div key={title} id={title.toLowerCase().includes('assurance')?'ta':title.toLowerCase().includes('verified')&&!title.includes('Factory')?'kyc':undefined} className="card flex gap-4">
                <span className="text-3xl shrink-0">{icon}</span>
                <div>
                  <h3 className="font-semibold text-[#E6EDF3] mb-1">{title}</h3>
                  <p className="text-sm text-muted">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="section container max-w-3xl text-center">
        <div className="flex gap-3 justify-center flex-wrap">
          <Link to="/categories" className="btn-primary btn-lg">Start Buying</Link>
          <Link to="/register?role=supplier" className="btn-ghost btn-lg">Become a Supplier</Link>
        </div>
      </div>
    </div>
  );
}
