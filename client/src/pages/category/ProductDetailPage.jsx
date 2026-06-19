import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { Star, Shield, MessageSquare, FileText, Heart, Share2, ChevronRight, CheckCircle, Truck, Globe, Package } from 'lucide-react';
import { fetchProduct, selectCurrentProduct, selectProductLoading } from '../../store/productSlice';
import { addToCart } from '../../store/cartSlice';
import { useAuth } from '../../hooks/useAuth';
import { PageSpinner } from '../../components/ui/Spinner';
import Badge, { SupplierTierBadge } from '../../components/ui/Badge';
import { formatCurrency } from '../../utils/formatCurrency';
import { selectCurrency } from '../../store/uiSlice';
import toast from 'react-hot-toast';

export default function ProductDetailPage() {
  const { slug }    = useParams();
  const { t }       = useTranslation();
  const dispatch    = useDispatch();
  const navigate    = useNavigate();
  const { isAuth }  = useAuth();
  const product     = useSelector(selectCurrentProduct);
  const loading     = useSelector(selectProductLoading);
  const currency    = useSelector(selectCurrency);

  const [imgIdx, setImgIdx]   = useState(0);
  const [qty, setQty]         = useState(1);
  const [activeTab, setTab]   = useState('specs');

  useEffect(() => {
    dispatch(fetchProduct(slug));
    window.scrollTo(0, 0);
  }, [slug, dispatch]);

  useEffect(() => {
    if (product) setQty(product.pricing?.moq || 1);
  }, [product]);

  if (loading) return <PageSpinner/>;
  if (!product) return (
    <div className="container section text-center">
      <h2 className="text-xl font-bold text-[#E6EDF3]">Product not found</h2>
      <Link to="/categories" className="btn-primary btn-lg mt-4 inline-block">Browse Products</Link>
    </div>
  );

  const { title, pricing, shipping, media, supplier, stats, compliance, specifications, hsCode, brand, countryOrigin, tradeAssurance, description } = product;
  const displayTitle = title?.en || 'Product';
  const images = media?.images?.length ? media.images : [{ url: '/placeholder-product.webp', alt: displayTitle }];
  const tierInfo = supplier?.supplierProfile;

  const handleRFQ = () => {
    if (!isAuth) { navigate('/login?redirect=/buyer/rfqs/create'); return; }
    dispatch(addToCart({ productId: product._id, title: displayTitle, image: images[0]?.url, unitPrice: pricing?.basePrice, qty, moq: pricing?.moq, supplierId: supplier?._id, hsCode }));
    navigate(`/buyer/rfqs/create?product=${product._id}`);
  };

  // Price tier for current qty
  const activeTier = pricing?.tiers?.filter(t => qty >= t.minQty && (!t.maxQty || qty <= t.maxQty)).sort((a,b) => b.minQty - a.minQty)[0];
  const unitPrice  = activeTier?.price || pricing?.basePrice || 0;
  const totalPrice = unitPrice * qty;

  const crumbs = [
    { label: 'Home', to: '/' },
    { label: 'Categories', to: '/categories' },
    { label: product.category?.path?.split('/')[0] || 'Products', to: `/c/${product.category?.path?.split('/')[0] || ''}` },
    { label: displayTitle, to: null },
  ];

  return (
    <div className="min-h-screen">
      {/* Breadcrumb */}
      <div className="bg-brand-dark2 border-b border-border px-4 py-2.5">
        <div className="container flex items-center gap-1.5 text-xs text-muted flex-wrap">
          {crumbs.map((c, i) => (
            <span key={i} className="flex items-center gap-1.5">
              {i > 0 && <span className="text-border">›</span>}
              {c.to ? <Link to={c.to} className="hover:text-brand-gold">{c.label}</Link>
                     : <span className="text-[#E6EDF3] truncate max-w-[200px]">{c.label}</span>}
            </span>
          ))}
        </div>
      </div>

      <div className="container py-6">
        <div className="flex flex-col lg:flex-row gap-8">

          {/* ── Images ─────────────────────────────────────────────── */}
          <div className="lg:w-[420px] shrink-0">
            <div className="relative bg-brand-dark3 rounded-xl overflow-hidden mb-3" style={{ aspectRatio:'1/1' }}>
              <img src={images[imgIdx]?.url} alt={images[imgIdx]?.alt || displayTitle}
                className="w-full h-full object-contain p-4"
                onError={e => { e.target.src = '/placeholder-product.webp'; }}/>
              {tradeAssurance?.enabled && (
                <div className="absolute top-3 left-3">
                  <Badge variant="ta">🛡️ Trade Assured</Badge>
                </div>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                {images.map((img, i) => (
                  <button key={i} onClick={() => setImgIdx(i)}
                    className={`shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${imgIdx===i?'border-brand-gold':'border-border hover:border-muted'}`}>
                    <img src={img.url} alt="" className="w-full h-full object-contain p-1"
                      onError={e => { e.target.src = '/placeholder-product.webp'; }}/>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Product Info ────────────────────────────────────────── */}
          <div className="flex-1 min-w-0">
            {/* Badges */}
            <div className="flex gap-2 flex-wrap mb-3">
              {tierInfo?.tier && <SupplierTierBadge tier={tierInfo.tier}/>}
              {tradeAssurance?.enabled && <Badge variant="ta">Trade Assurance</Badge>}
              {compliance?.certifications?.slice(0,3).map(c => <Badge key={c} variant="verified">{c}</Badge>)}
            </div>

            <h1 className="text-xl font-bold text-[#E6EDF3] leading-snug mb-4">{displayTitle}</h1>

            {/* Stats */}
            {(stats?.orders > 0 || stats?.reviews > 0) && (
              <div className="flex items-center gap-4 mb-4 text-sm">
                {stats?.reviews > 0 && (
                  <div className="flex items-center gap-1 text-brand-gold">
                    <Star size={14} fill="currentColor"/>
                    <span className="font-semibold">4.8</span>
                    <span className="text-muted">({stats.reviews} reviews)</span>
                  </div>
                )}
                {stats?.orders > 0 && <span className="text-muted">{stats.orders.toLocaleString()} orders</span>}
                {stats?.views  > 0 && <span className="text-muted">{stats.views.toLocaleString()} views</span>}
              </div>
            )}

            {/* Price section */}
            <div className="bg-brand-dark3 border border-border rounded-xl p-4 mb-5">
              <div className="flex items-end gap-3 mb-2">
                <span className="text-3xl font-extrabold text-brand-gold">
                  {formatCurrency(unitPrice, 'USD')}
                </span>
                <span className="text-muted text-sm mb-1">/ {pricing?.unit || 'unit'}</span>
              </div>

              {/* Price tiers */}
              {pricing?.tiers?.length > 0 && (
                <div className="flex gap-2 flex-wrap mb-3">
                  {pricing.tiers.map((tier, i) => (
                    <div key={i} className={`text-xs px-2.5 py-1.5 rounded border ${qty >= tier.minQty ? 'border-brand-gold bg-brand-gold/10 text-brand-gold' : 'border-border text-muted'}`}>
                      {tier.minQty}+ units: {formatCurrency(tier.price, 'USD')}
                    </div>
                  ))}
                </div>
              )}

              {/* Qty selector */}
              <div className="flex items-center gap-3 mb-3">
                <label className="text-sm text-muted">Qty:</label>
                <div className="flex items-center border border-border rounded-lg overflow-hidden">
                  <button onClick={() => setQty(Math.max(pricing?.moq || 1, qty - (pricing?.moq || 1)))}
                    className="px-3 py-2 text-muted hover:text-[#E6EDF3] hover:bg-brand-dark3 transition-colors text-lg">−</button>
                  <input type="number" value={qty} min={pricing?.moq || 1}
                    onChange={e => setQty(Math.max(pricing?.moq || 1, +e.target.value))}
                    className="w-20 text-center bg-transparent text-[#E6EDF3] text-sm outline-none py-2"/>
                  <button onClick={() => setQty(qty + (pricing?.moq || 1))}
                    className="px-3 py-2 text-muted hover:text-[#E6EDF3] hover:bg-brand-dark3 transition-colors text-lg">+</button>
                </div>
                <span className="text-xs text-muted">MOQ: {pricing?.moq?.toLocaleString()}</span>
              </div>

              {/* Total */}
              <div className="flex items-center justify-between py-2 border-t border-border">
                <span className="text-sm text-muted">Estimated Total:</span>
                <span className="font-bold text-[#E6EDF3]">{formatCurrency(totalPrice, 'USD')}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 mb-5">
              <button onClick={handleRFQ} className="btn-primary btn-lg flex-1 flex items-center justify-center gap-2">
                <FileText size={16}/> Send RFQ
              </button>
              <Link to={`/buyer/messages?supplier=${supplier?._id}&product=${product._id}`}
                className="btn-ghost btn-lg flex items-center gap-2">
                <MessageSquare size={16}/> Chat
              </Link>
              <button onClick={() => toast.success('Saved!')} className="btn-ghost btn-lg px-3">
                <Heart size={16}/>
              </button>
              <button onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success('Link copied!'); }}
                className="btn-ghost btn-lg px-3">
                <Share2 size={16}/>
              </button>
            </div>

            {/* Quick info */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              {[
                [<Package size={14}/>, 'MOQ', `${pricing?.moq?.toLocaleString()} units`],
                [<Globe size={14}/>, 'Incoterms', shipping?.incoterms || 'FOB'],
                [<Truck size={14}/>, 'Lead Time', `${shipping?.leadTimeDays || 30}–${shipping?.leadTimeMax || 45} days`],
                [<Globe size={14}/>, 'Origin', countryOrigin === 'CN' ? '🇨🇳 China' : countryOrigin === 'BD' ? '🇧🇩 Bangladesh' : countryOrigin],
              ].map(([icon, label, val], i) => (
                <div key={i} className="flex items-center gap-2 bg-brand-dark3 rounded-lg px-3 py-2.5">
                  <span className="text-muted">{icon}</span>
                  <div>
                    <p className="text-[10px] text-muted">{label}</p>
                    <p className="text-xs font-semibold text-[#E6EDF3]">{val}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* HS Code */}
            {hsCode && (
              <div className="flex items-center gap-2 text-xs text-blue-400 bg-blue-900/20 border border-blue-700/30 rounded-lg px-3 py-2 mb-5">
                <span className="font-mono font-bold">HS: {hsCode}</span>
                <span className="text-muted">·</span>
                <Link to={`/tools/hs-code?code=${hsCode}`} className="hover:text-blue-300 underline">View duty rates</Link>
              </div>
            )}

            {/* Trust indicators */}
            {tradeAssurance?.enabled && (
              <div className="flex items-start gap-2 bg-teal-900/20 border border-teal-700/30 rounded-lg p-3">
                <Shield size={16} className="text-teal-400 shrink-0 mt-0.5"/>
                <div>
                  <p className="text-xs font-semibold text-teal-400">Trade Assurance Protected</p>
                  <p className="text-[10px] text-muted mt-0.5">Payment secured until delivery confirmed. Covered up to {formatCurrency(tradeAssurance.coverage || 50000, 'USD')}.</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Tabs: Specs / Description / Supplier ────────────────── */}
        <div className="mt-10">
          <div className="tabs mb-6 w-fit">
            {[['specs','Specifications'],['desc','Description'],['supplier','Supplier Info'],['shipping','Shipping']].map(([key, label]) => (
              <button key={key} onClick={() => setTab(key)} className={activeTab===key?'tab-active':'tab'}>
                {label}
              </button>
            ))}
          </div>

          {activeTab === 'specs' && (
            <div className="table-wrap max-w-2xl">
              <table className="table">
                <tbody>
                  {specifications?.map((s, i) => (
                    <tr key={i}>
                      <td className="text-muted font-medium w-40">{s.key}</td>
                      <td className="text-[#E6EDF3]">{s.value}{s.unit ? ` ${s.unit}` : ''}</td>
                    </tr>
                  ))}
                  {hsCode && <tr><td className="text-muted font-medium">HS Code</td><td className="font-mono text-blue-400">{hsCode}</td></tr>}
                  {brand  && <tr><td className="text-muted font-medium">Brand</td><td>{brand}</td></tr>}
                  {countryOrigin && <tr><td className="text-muted font-medium">Country of Origin</td><td>{countryOrigin}</td></tr>}
                  {compliance?.certifications?.length > 0 && (
                    <tr><td className="text-muted font-medium">Certifications</td><td>{compliance.certifications.join(', ')}</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'desc' && (
            <div className="max-w-2xl prose prose-invert text-sm text-muted leading-relaxed">
              {description?.en || 'No description available.'}
            </div>
          )}

          {activeTab === 'supplier' && supplier && (
            <div className="max-w-2xl card">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-14 h-14 bg-brand-red rounded-xl flex items-center justify-center text-white font-black text-xl shrink-0">
                  {supplier.profile?.company?.[0] || 'S'}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-[#E6EDF3]">{supplier.profile?.company}</h3>
                  <p className="text-sm text-muted">{supplier.profile?.country}</p>
                  {tierInfo?.tier && <SupplierTierBadge tier={tierInfo.tier}/>}
                </div>
                <Link to={`/supplier/${supplier._id}`} className="btn-ghost btn-sm text-xs">View Profile</Link>
              </div>
              {tierInfo?.performance && (
                <div className="grid grid-cols-3 gap-3">
                  {[['Response Rate', `${tierInfo.performance.responseRate}%`], ['On-time Delivery', `${tierInfo.performance.onTimeDelivery}%`], ['Total Orders', tierInfo.performance.totalOrders?.toLocaleString()]].map(([k,v]) => (
                    <div key={k} className="text-center bg-brand-dark3 rounded-lg py-3">
                      <p className="text-base font-bold text-teal-400">{v}</p>
                      <p className="text-[10px] text-muted mt-0.5">{k}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'shipping' && (
            <div className="max-w-2xl space-y-3">
              {[
                ['Incoterms', shipping?.incoterms],
                ['Port of Origin', shipping?.originPort],
                ['Lead Time', `${shipping?.leadTimeDays}–${shipping?.leadTimeMax || shipping?.leadTimeDays + 15} working days`],
                ['Sample Available', shipping?.sampleAvailable ? 'Yes' : 'No'],
                ['Package Type', shipping?.packageType],
                ['Weight per Unit', shipping?.packageWeight ? `${shipping.packageWeight} kg` : null],
                ['Units per Carton', shipping?.unitsPerCarton],
              ].filter(([,v]) => v).map(([k,v]) => (
                <div key={k} className="flex justify-between text-sm border-b border-border pb-2">
                  <span className="text-muted">{k}</span>
                  <span className="text-[#E6EDF3] font-medium">{v}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
