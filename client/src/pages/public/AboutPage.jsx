import { Link } from 'react-router-dom';

const VALUES = [
  ['🤝','Trust First','Every supplier is verified. Every transaction is protected by Trade Assurance.'],
  ['🌏','Built for Global Scale','Multi-currency, multi-language, multi-region from day one — not bolted on later.'],
  ['⚡','Speed to Trade','From RFQ to delivery, we cut the friction out of cross-border B2B commerce.'],
  ['📊','Data-Driven Sourcing','HS codes, duty calculators, and compliance tools built into every transaction.'],
];

export default function AboutPage() {
  return (
    <div>
      <div className="bg-brand-dark2 border-b border-border py-16">
        <div className="container max-w-3xl text-center">
          <h1 className="text-3xl font-bold text-[#E6EDF3] mb-4">About MeiHua Mart 美华</h1>
          <p className="text-muted text-lg leading-relaxed">
            MeiHua Mart is a global B2B import-export marketplace connecting manufacturers, suppliers, distributors,
            wholesalers, and retailers worldwide — launching with a focused China-to-Bangladesh wholesale corridor
            and scaling to 40+ countries.
          </p>
        </div>
      </div>

      <div className="section container max-w-3xl">
        <h2 className="text-xl font-bold text-[#E6EDF3] mb-4">Our Story</h2>
        <p className="text-muted leading-relaxed mb-4">
          MeiHua (美华) means "Beautiful China" — a name chosen to reflect our founding mission: connecting Chinese
          manufacturing excellence with Bangladesh's growing wholesale and retail economy. What started as a
          China-Bangladesh trade corridor is architected from day one to become a full global B2B trade ecosystem,
          similar in scale and ambition to Alibaba, Global Sources, and Made-in-China.
        </p>
        <p className="text-muted leading-relaxed">
          We believe cross-border trade shouldn't require a forest of intermediaries, opaque pricing, or unreliable
          logistics. MeiHua Mart brings supplier verification, transparent pricing, integrated duty calculators,
          and trusted payment rails together in a single platform.
        </p>
      </div>

      <div className="section bg-brand-dark2">
        <div className="container max-w-4xl">
          <h2 className="text-xl font-bold text-[#E6EDF3] mb-6 text-center">What We Stand For</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {VALUES.map(([icon, title, desc]) => (
              <div key={title} className="card">
                <div className="text-3xl mb-3">{icon}</div>
                <h3 className="font-semibold text-[#E6EDF3] mb-1">{title}</h3>
                <p className="text-sm text-muted">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="section container max-w-3xl text-center">
        <h2 className="text-xl font-bold text-[#E6EDF3] mb-3">Join the Marketplace</h2>
        <p className="text-muted mb-6">Whether you're sourcing products or selling globally, MeiHua Mart is built for you.</p>
        <div className="flex gap-3 justify-center flex-wrap">
          <Link to="/categories" className="btn-primary btn-lg">Start Buying</Link>
          <Link to="/register?role=supplier" className="btn-ghost btn-lg">Become a Supplier</Link>
        </div>
      </div>
    </div>
  );
}
