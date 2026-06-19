import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Star, MapPin, Package } from 'lucide-react';
import { supplierService } from '../../services/orderService';
import { SupplierTierBadge } from '../../components/ui/Badge';
import Pagination from '../../components/ui/Pagination';
import { SkeletonGrid } from '../../components/ui/Spinner';

const COUNTRIES = [['All',''],['🇨🇳 China','CN'],['🇧🇩 Bangladesh','BD'],['🇮🇳 India','IN'],['🇦🇪 UAE','AE'],['🇻🇳 Vietnam','VN'],['🇰🇷 S. Korea','KR'],['🇯🇵 Japan','JP']];
const TIERS     = [['All',''],['Gold Supplier','gold'],['Verified','verified'],['Trade Assurance','trade_assurance']];

export default function SupplierDirectoryPage() {
  const [params, setParams] = useSearchParams();
  const [suppliers, setSuppliers] = useState([]);
  const [total,     setTotal]     = useState(0);
  const [pages,     setPages]     = useState(1);
  const [loading,   setLoading]   = useState(true);
  const [search,    setSearch]    = useState('');
  const [country,   setCountry]   = useState(params.get('country') || '');
  const [tier,      setTier]      = useState(params.get('tier') || '');
  const page = +(params.get('page') || 1);

  useEffect(() => {
    setLoading(true);
    supplierService.getAll({ page, limit: 24, country: country || undefined, tier: tier || undefined })
      .then(r => { setSuppliers(r.data); setTotal(r.meta.total); setPages(r.meta.pages); })
      .finally(() => setLoading(false));
  }, [page, country, tier]);

  const handlePage = (p) => setParams(prev => { const n = new URLSearchParams(prev); n.set('page', p); return n; });

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="bg-brand-dark2 border-b border-border px-4 py-8">
        <div className="container">
          <h1 className="text-2xl font-bold text-[#E6EDF3] mb-1">Verified Supplier Directory</h1>
          <p className="text-muted text-sm mb-5">Find verified manufacturers and wholesalers across 40+ countries</p>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"/>
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search suppliers by name, product, category…"
                className="input pl-9 w-full"/>
            </div>
            <select value={country} onChange={e => { setCountry(e.target.value); setParams({}); }}
              className="input w-auto min-w-[160px]">
              {COUNTRIES.map(([l,v]) => <option key={v} value={v}>{l}</option>)}
            </select>
            <select value={tier} onChange={e => { setTier(e.target.value); setParams({}); }}
              className="input w-auto min-w-[160px]">
              {TIERS.map(([l,v]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="container py-8">
        {!loading && <p className="text-sm text-muted mb-5">{total.toLocaleString()} suppliers found</p>}
        {loading ? <SkeletonGrid count={12}/> : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {suppliers.map(s => (
                <Link key={s._id} to={`/supplier/${s.user?._id || s._id}`} className="card-hover group">
                  {/* Header */}
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-12 h-12 bg-brand-red rounded-xl flex items-center justify-center text-white font-black text-lg shrink-0 group-hover:scale-105 transition-transform">
                      {s.company?.name?.[0] || 'S'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-[#E6EDF3] text-sm truncate">{s.company?.name}</h3>
                      <div className="flex items-center gap-1 text-xs text-muted mt-0.5">
                        <MapPin size={10}/>
                        <span>{s.company?.city || s.company?.country}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mb-3"><SupplierTierBadge tier={s.tier}/></div>

                  {s.company?.description?.en && (
                    <p className="text-xs text-muted line-clamp-2 mb-3">{s.company.description.en}</p>
                  )}

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-2 pt-3 border-t border-border">
                    {[
                      [<Star size={11}/>, s.performance?.avgRating?.toFixed(1) || '—', 'Rating'],
                      [<Package size={11}/>, s.performance?.totalOrders?.toLocaleString() || '0', 'Orders'],
                      [<span className="text-[10px]">✓</span>, `${s.performance?.responseRate || 0}%`, 'Response'],
                    ].map(([icon, val, lbl], i) => (
                      <div key={i} className="text-center">
                        <div className="flex items-center justify-center gap-0.5 text-brand-gold mb-0.5">{icon}<span className="text-xs font-bold">{val}</span></div>
                        <p className="text-[9px] text-muted">{lbl}</p>
                      </div>
                    ))}
                  </div>

                  {s.certifications?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-3">
                      {s.certifications.slice(0,3).map(c => (
                        <span key={c} className="text-[9px] bg-brand-dark3 border border-border text-muted px-1.5 py-0.5 rounded">{c}</span>
                      ))}
                    </div>
                  )}
                </Link>
              ))}
            </div>
            <Pagination page={page} pages={pages} onPageChange={handlePage}/>
          </>
        )}
      </div>
    </div>
  );
}
