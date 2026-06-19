import { Link } from 'react-router-dom';

const COL = [
  { title: 'Platform',      links: [['Products','/categories'],['Suppliers','/suppliers'],['Trade Tools','/tools'],['HS Code DB','/tools/hs-code'],['Logistics','/tools/freight']] },
  { title: 'Trust & Safety',links: [['Verified Supplier','/how-it-works#verified'],['Trade Assurance','/how-it-works#ta'],['Dispute Resolution','/help#dispute'],['KYC Process','/how-it-works#kyc']] },
  { title: 'Company',       links: [['About MeiHua','/about'],['How It Works','/how-it-works'],['Pricing','/pricing'],['Contact Us','/contact'],['Blog','/blog']] },
  { title: 'Legal',         links: [['Privacy Policy','/privacy'],['Terms of Service','/terms'],['Cookie Policy','/cookies'],['Export Compliance','/terms#export']] },
];

const PAYMENTS = ['bKash','Nagad','SSLCommerz','Alipay','WeChat Pay','Stripe','PayPal','Wise','Payoneer','SWIFT'];
const LANGS    = ['English','বাংলা','中文','العربية','हिन्दी'];

export default function Footer() {
  return (
    <footer className="bg-brand-dark2 border-t border-border mt-auto">
      <div className="max-w-7xl mx-auto px-4 pt-12 pb-6">

        {/* Main grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-10">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-gradient-to-br from-brand-red to-brand-gold rounded-lg flex items-center justify-center text-white font-black text-lg">M</div>
              <div>
                <div className="font-bold text-[#E6EDF3] text-base leading-none">MeiHua Mart</div>
                <div className="text-brand-gold text-xs leading-none mt-0.5">美华</div>
              </div>
            </Link>
            <p className="text-muted text-xs leading-relaxed max-w-[200px]">
              Global B2B import-export marketplace. Connecting manufacturers, suppliers and buyers in 40+ countries.
            </p>
            <div className="mt-4 flex flex-wrap gap-1">
              {['Phase 1: Live','40+ Countries','9 Currencies','7 Languages'].map(t => (
                <span key={t} className="text-[9px] bg-brand-dark3 border border-border text-muted px-2 py-0.5 rounded">{t}</span>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {COL.map(col => (
            <div key={col.title}>
              <h4 className="text-xs font-bold text-[#E6EDF3] uppercase tracking-wider mb-3">{col.title}</h4>
              <ul className="space-y-2">
                {col.links.map(([label, href]) => (
                  <li key={label}>
                    <Link to={href} className="text-xs text-muted hover:text-brand-gold transition-colors">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Payments */}
        <div className="border-t border-border pt-6 mb-6">
          <p className="text-[10px] font-semibold text-muted uppercase tracking-wider mb-3">Accepted Payments</p>
          <div className="flex flex-wrap gap-2">
            {PAYMENTS.map(p => (
              <span key={p} className="text-[10px] bg-brand-dark3 border border-border text-muted px-2.5 py-1 rounded">{p}</span>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-border pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-muted">
          <p>© {new Date().getFullYear()} MeiHua Mart 美华 — Global B2B Import-Export Marketplace</p>
          <div className="flex items-center gap-3">
            {LANGS.map(l => (
              <span key={l} className="hover:text-brand-gold cursor-pointer transition-colors">{l}</span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
