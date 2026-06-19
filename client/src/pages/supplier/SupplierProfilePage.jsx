import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Star, Package, MessageSquare, Shield, CheckCircle } from 'lucide-react';
import { supplierService } from '../../services/orderService';
import { productService } from '../../services/productService';
import { SupplierTierBadge } from '../../components/ui/Badge';
import ProductGrid from '../../components/product/ProductGrid';
import { PageSpinner } from '../../components/ui/Spinner';

export default function SupplierProfilePage() {
  const { id } = useParams();
  const [supplier, setSupplier] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [tab,      setTab]      = useState('products');

  useEffect(() => {
    Promise.all([
      supplierService.getOne(id),
      productService.getBySupplier(id, { limit: 12 }),
    ]).then(([sup, prods]) => {
      setSupplier(sup);
      setProducts(prods.data || []);
    }).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <PageSpinner/>;
  if (!supplier) return <div className="container section text-center text-muted">Supplier not found.</div>;

  const { company, tier, performance, certifications, factory, categories, contact } = supplier;

  return (
    <div className="min-h-screen">
      {/* Banner */}
      <div className="h-40 bg-gradient-to-r from-brand-dark2 to-brand-dark3 border-b border-border relative overflow-hidden">
        {company?.banner && <img src={company.banner} alt="" className="w-full h-full object-cover opacity-30"/>}
        <div className="absolute inset-0 bg-gradient-to-r from-brand-dark2/80 to-transparent"/>
      </div>

      <div className="container">
        {/* Profile header */}
        <div className="flex flex-col sm:flex-row items-start gap-5 -mt-10 mb-8 relative z-10">
          <div className="w-20 h-20 bg-brand-red rounded-2xl border-4 border-brand-dark flex items-center justify-center text-white font-black text-3xl shadow-xl shrink-0">
            {company?.name?.[0] || 'S'}
          </div>
          <div className="flex-1 pt-10 sm:pt-2">
            <div className="flex flex-wrap items-center gap-3 mb-1">
              <h1 className="text-xl font-bold text-[#E6EDF3]">{company?.name}</h1>
              <SupplierTierBadge tier={tier}/>
              {factory?.verified && <span className="text-[10px] bg-teal-900/30 text-teal-400 border border-teal-700/40 px-2 py-0.5 rounded font-bold">🏭 Factory Verified</span>}
            </div>
            <div className="flex items-center gap-1.5 text-sm text-muted mb-2">
              <MapPin size={13}/>
              <span>{company?.city}{company?.city && ', '}{company?.country}</span>
              {company?.founded && <span>· Est. {company.founded}</span>}
            </div>
            <p className="text-sm text-muted max-w-2xl">{company?.description?.en}</p>
          </div>
          <div className="flex gap-2 sm:pt-12">
            <Link to={`/buyer/messages?supplier=${id}`} className="btn-primary btn-sm flex items-center gap-1.5">
              <MessageSquare size={14}/> Contact
            </Link>
            <Link to={`/buyer/rfqs/create?supplier=${id}`} className="btn-outline btn-sm">Send RFQ</Link>
          </div>
        </div>

        {/* Stats bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            ['⭐', 'Avg Rating', `${performance?.avgRating?.toFixed(1) || '—'} / 5`],
            ['✓',  'Response Rate', `${performance?.responseRate || 0}%`],
            ['🚚', 'On-time Delivery', `${performance?.onTimeDelivery || 0}%`],
            ['📦', 'Total Orders', (performance?.totalOrders || 0).toLocaleString()],
          ].map(([icon, label, val]) => (
            <div key={label} className="card text-center">
              <p className="text-2xl font-black text-brand-gold mb-1">{val}</p>
              <p className="text-xs text-muted">{label}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="tabs w-fit mb-6">
          {[['products','Products'],['about','About'],['certifications','Certifications'],['factory','Factory']].map(([k,l]) => (
            <button key={k} onClick={() => setTab(k)} className={tab===k?'tab-active':'tab'}>{l}</button>
          ))}
        </div>

        {/* Products tab */}
        {tab === 'products' && (
          <ProductGrid products={products} loading={false} total={products.length} page={1} pages={1} onPageChange={() => {}}/>
        )}

        {/* About tab */}
        {tab === 'about' && (
          <div className="max-w-2xl space-y-4">
            {[
              ['Company Type', company?.type],
              ['Employees', company?.employees],
              ['Annual Revenue', company?.annualRevenue],
              ['Export Markets', supplier?.exportCountries?.join(', ')],
              ['Export Experience', supplier?.exportYears ? `${supplier.exportYears} years` : null],
              ['Main Port', company?.mainPort],
              ['Website', company?.website ? <a href={company.website} target="_blank" rel="noreferrer" className="text-brand-gold hover:underline">{company.website}</a> : null],
            ].filter(([,v]) => v).map(([k,v]) => (
              <div key={k} className="flex gap-4 text-sm border-b border-border pb-3">
                <span className="text-muted w-40 shrink-0">{k}</span>
                <span className="text-[#E6EDF3]">{v}</span>
              </div>
            ))}
          </div>
        )}

        {/* Certifications tab */}
        {tab === 'certifications' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 max-w-2xl">
            {certifications?.map(cert => (
              <div key={cert} className="card flex items-center gap-2">
                <CheckCircle size={16} className="text-teal-400 shrink-0"/>
                <span className="text-sm font-medium text-[#E6EDF3]">{cert}</span>
              </div>
            ))}
            {!certifications?.length && <p className="text-muted text-sm col-span-4">No certifications listed yet.</p>}
          </div>
        )}

        {/* Factory tab */}
        {tab === 'factory' && (
          <div className="max-w-2xl">
            {factory?.verified ? (
              <>
                <div className="flex items-center gap-2 mb-4">
                  <Shield size={18} className="text-teal-400"/>
                  <span className="font-semibold text-teal-400">Factory Verified by MeiHua Mart</span>
                </div>
                {[['Location', factory.location], ['Factory Area', factory.area], ['Production Lines', factory.lines], ['Machines', factory.machines]].filter(([,v]) => v).map(([k,v]) => (
                  <div key={k} className="flex gap-4 text-sm border-b border-border pb-3 mb-3">
                    <span className="text-muted w-36 shrink-0">{k}</span>
                    <span className="text-[#E6EDF3]">{v}</span>
                  </div>
                ))}
                {factory?.photos?.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 mt-4">
                    {factory.photos.map((p, i) => (
                      <div key={i} className="aspect-video bg-brand-dark3 rounded-lg overflow-hidden">
                        <img src={p} alt="Factory" className="w-full h-full object-cover"/>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : <p className="text-muted text-sm">Factory not yet verified.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
