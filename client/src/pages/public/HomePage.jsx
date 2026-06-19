import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search, ShieldCheck, Truck, CreditCard, ClipboardList, Globe2 } from 'lucide-react';
import { fetchFeatured, selectFeatured } from '../../store/productSlice';
import { useDispatch, useSelector } from 'react-redux';
import ProductCard from '../../components/product/ProductCard';
import { SkeletonGrid } from '../../components/ui/Spinner';

const MEGA = [
  { icon:'⚡', label:'Electronics',             slug:'electronics',            count:'14.2k+' },
  { icon:'🏠', label:'Home & Living',            slug:'home-living',            count:'8.7k+' },
  { icon:'👗', label:'Apparel & Fashion',         slug:'apparel-fashion',        count:'11.3k+' },
  { icon:'💄', label:'Beauty & Personal Care',    slug:'beauty-personal-care',   count:'5.8k+' },
  { icon:'⚙️', label:'Industrial Machinery',      slug:'industrial-machinery',   count:'6.1k+' },
  { icon:'🚗', label:'Vehicle Parts',             slug:'vehicle-parts',          count:'4.5k+' },
  { icon:'🏗️', label:'Construction Materials',    slug:'construction-materials', count:'5.2k+' },
  { icon:'🏥', label:'Medical Equipment',         slug:'medical-equipment',      count:'2.9k+' },
];

const PHASES = [
  { phase:'Phase 1 — Live Now',  title:'China ↔ Bangladesh',     active:true,  desc:'China imports to Bangladesh. Wholesale distribution network. bKash, Nagad, Alipay, SSLCommerz payments.', tags:['CN → BD','bKash','Alipay','Cainiao'] },
  { phase:'Phase 2',             title:'South Asia Expansion',   active:false, desc:'China ↔ India, Pakistan, Vietnam, Thailand. Bangladesh export capabilities.', tags:['India','Pakistan','Vietnam','BD Exports'] },
  { phase:'Phase 3',             title:'Global Sourcing',        active:false, desc:'Middle East, Europe, North America. Full logistics: DHL, FedEx, Maersk, MSC.', tags:['UAE','EU','USA','Maersk'] },
  { phase:'Phase 4',             title:'Worldwide B2B Ecosystem',active:false, desc:'40+ countries. AI-powered matching. Full trade compliance.', tags:['40+ Countries','AI Match','Compliance'] },
];

export default function HomePage() {
  const { t }      = useTranslation();
  const navigate    = useNavigate();
  const dispatch    = useDispatch();
  const featured    = useSelector(selectFeatured);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dispatch(fetchFeatured()).finally(() => setLoading(false));
  }, [dispatch]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div>
      {/* ── HERO ─────────────────────────────────────────────── */}
      <div className="relative overflow-hidden bg-gradient-to-br from-brand-dark via-brand-dark to-brand-dark2 border-b border-border">
        <div className="absolute right-0 top-1/2 -translate-y-1/2 text-[280px] font-black text-brand-red/[0.03] leading-none select-none hidden lg:block">
          美华
        </div>
        <div className="container relative py-16 lg:py-20 max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-brand-gold/10 border border-brand-gold/30 text-brand-gold text-xs font-semibold px-3 py-1.5 rounded-full mb-6">
            🌏 {t('hero.badge')}
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight mb-5">
            Global B2B <span className="text-gradient">Import &amp; Export</span> Marketplace
          </h1>
          <p className="text-muted text-lg leading-relaxed mb-8 max-w-xl">
            {t('hero.subtitle')}
          </p>
          <div className="flex gap-3 flex-wrap mb-10">
            <Link to="/categories" className="btn-primary btn-lg">{t('hero.startBuying')}</Link>
            <Link to="/register?role=supplier" className="btn-ghost btn-lg">{t('hero.sellOnMeiHua')}</Link>
          </div>
          <div className="flex gap-8 flex-wrap pt-8 border-t border-border">
            {[['12K+','Verified Suppliers'],['85K+','Products Listed'],['40+','Countries'],['9','Currencies']].map(([n,l]) => (
              <div key={l}>
                <p className="text-2xl font-extrabold text-[#E6EDF3]">{n}</p>
                <p className="text-xs text-muted mt-0.5">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── SEARCH BAR ───────────────────────────────────────── */}
      <div className="bg-brand-dark2 border-b border-border py-5">
        <div className="container max-w-2xl">
          <form onSubmit={handleSearch} className="flex bg-brand-dark3 border border-border rounded-xl overflow-hidden">
            <input value={query} onChange={e => setQuery(e.target.value)}
              placeholder={t('search.placeholder')}
              className="flex-1 bg-transparent px-4 py-3.5 text-[#E6EDF3] placeholder:text-muted outline-none"/>
            <button type="submit" className="bg-brand-red px-6 text-white hover:bg-brand-red-dark transition-colors flex items-center gap-2 font-semibold">
              <Search size={16}/> {t('search.button')}
            </button>
          </form>
          <div className="flex flex-wrap gap-2 mt-3">
            {['Readymade Garments','Stainless Steel','LED Products','Jute Products','Machinery Parts','Electronic Components'].map(tag => (
              <button key={tag} onClick={() => { setQuery(tag); navigate(`/search?q=${encodeURIComponent(tag)}`); }}
                className="text-xs bg-brand-dark3 border border-border text-muted px-3 py-1 rounded-full hover:border-brand-gold hover:text-brand-gold transition-colors">
                {tag}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── TRUST BAR ────────────────────────────────────────── */}
      <div className="bg-brand-dark py-3.5 border-b border-border">
        <div className="container flex flex-wrap gap-x-8 gap-y-2 justify-center text-xs text-muted">
          {[[ShieldCheck,'Verified Suppliers'],[ShieldCheck,'Trade Assurance'],[Truck,'DHL · FedEx · Aramex'],[CreditCard,'bKash · Alipay · Stripe'],[ClipboardList,'Customs Duty Calculator'],[Globe2,'7 Languages']].map(([Icon, label], i) => (
            <span key={i} className="flex items-center gap-1.5">
              <Icon size={14}/> {label}
            </span>
          ))}
        </div>
      </div>

      {/* ── CATEGORIES ───────────────────────────────────────── */}
      <section className="section">
        <div className="container">
          <div className="flex items-center justify-between mb-6">
            <h2 className="section-title">Browse by Category</h2>
            <Link to="/categories" className="text-sm text-brand-gold hover:text-yellow-400 transition-colors">View all →</Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {MEGA.map(cat => (
              <Link key={cat.slug} to={`/c/${cat.slug}`} className="card-hover text-center">
                <div className="text-3xl mb-2">{cat.icon}</div>
                <h4 className="text-sm font-semibold text-[#E6EDF3]">{cat.label}</h4>
                <p className="text-[10px] text-muted mt-0.5">{cat.count} products</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURED PRODUCTS ────────────────────────────────── */}
      <section className="section bg-brand-dark2">
        <div className="container">
          <div className="flex items-center justify-between mb-6">
            <h2 className="section-title">Featured Products</h2>
            <Link to="/categories" className="text-sm text-brand-gold hover:text-yellow-400 transition-colors">See all →</Link>
          </div>
          {loading ? <SkeletonGrid count={8}/> : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {featured.slice(0,8).map(p => <ProductCard key={p._id} product={p}/>)}
              {!featured.length && (
                <p className="col-span-full text-center text-muted py-12">No featured products yet — check back soon!</p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ── PHASE ROADMAP ────────────────────────────────────── */}
      <section className="section">
        <div className="container">
          <h2 className="section-title mb-6">Platform Roadmap</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PHASES.map(p => (
              <div key={p.phase} className={`card ${p.active ? 'border-brand-red bg-gradient-to-br from-red-900/10 to-transparent' : ''}`}>
                <p className={`text-[10px] font-bold tracking-wide mb-2 ${p.active ? 'text-brand-red' : 'text-muted'}`}>
                  {p.active ? '● ' : '◦ '}{p.phase.toUpperCase()}
                </p>
                <h3 className="font-bold text-[#E6EDF3] mb-2">{p.title}</h3>
                <p className="text-xs text-muted leading-relaxed mb-3">{p.desc}</p>
                <div className="flex flex-wrap gap-1">
                  {p.tags.map(tag => (
                    <span key={tag} className="text-[9px] bg-brand-dark3 border border-border text-muted px-1.5 py-0.5 rounded">{tag}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SUPPLIER CTA ─────────────────────────────────────── */}
      <section className="section bg-brand-dark2">
        <div className="container">
          <div className="bg-gradient-to-r from-red-900/15 to-yellow-900/10 border border-red-700/20 rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl font-bold text-[#E6EDF3] mb-2">Grow Your Business Globally with MeiHua Mart</h2>
              <p className="text-sm text-muted mb-4">Join 12,000+ verified suppliers reaching buyers in 40+ countries</p>
              <div className="flex flex-wrap gap-4 text-xs text-muted">
                {['Free supplier registration','Verified supplier badge','Trade Assurance protection','Multi-currency payments'].map(perk => (
                  <span key={perk} className="flex items-center gap-1">✓ {perk}</span>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-2 w-full md:w-auto">
              <Link to="/register?role=supplier" className="btn-primary btn-lg whitespace-nowrap">Register as Supplier</Link>
              <Link to="/how-it-works" className="btn-ghost btn-lg text-center whitespace-nowrap">Learn More</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
