import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, FileText, ShoppingCart, TrendingUp, ArrowRight, Plus, Star, AlertCircle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { orderService, rfqService, supplierService } from '../../services/orderService';
import { productService } from '../../services/productService';
import { OrderStatusBadge } from '../../components/ui/Badge';
import { SupplierTierBadge } from '../../components/ui/Badge';
import { formatCurrency } from '../../utils/formatCurrency';
import DashboardSidebar from '../../components/layout/DashboardSidebar';
import { PageSpinner } from '../../components/ui/Spinner';

export default function SupplierDashboard() {
  const { user }    = useAuth();
  const [supplier,  setSupplier]  = useState(null);
  const [orders,    setOrders]    = useState([]);
  const [rfqs,      setRFQs]      = useState([]);
  const [products,  setProducts]  = useState([]);
  const [loading,   setLoading]   = useState(true);

  useEffect(() => {
    Promise.all([
      supplierService.getMyProfile(),
      orderService.getAll({ limit: 5 }),
      rfqService.getAll({ limit: 5, status: 'open' }),
      productService.getBySupplier('me', { limit: 5 }),
    ]).then(([sup, ord, rfq, prods]) => {
      setSupplier(sup);
      setOrders(ord.data || []);
      setRFQs(rfq.data || []);
      setProducts(prods.data || []);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageSpinner/>;

  const totalRevenue   = orders.filter(o => o.payment?.status === 'paid').reduce((s,o) => s + o.pricing?.total, 0);
  const pendingOrders  = orders.filter(o => ['pending','confirmed','production'].includes(o.status)).length;
  const openRFQs       = rfqs.length;
  const activeProducts = products.filter(p => p.status === 'active').length;
  const kycStatus      = user?.verification?.kycStatus;
  const kycVerified    = kycStatus === 'verified';

  return (
    <div className="flex min-h-[calc(100vh-56px)]">
      <DashboardSidebar supplier={supplier}/>
      <main className="flex-1 p-6 bg-brand-dark overflow-auto">
        <div className="max-w-5xl mx-auto">

          {/* KYC alert */}
          {!kycVerified && (
            <div className="flex items-center gap-3 bg-yellow-900/20 border border-yellow-700/40 rounded-xl px-4 py-3 mb-6">
              <AlertCircle size={18} className="text-yellow-400 shrink-0"/>
              <div className="flex-1">
                <p className="text-sm font-semibold text-yellow-400">
                  {kycStatus === 'none' ? 'Complete KYC Verification' : kycStatus === 'submitted' ? 'KYC Under Review' : 'KYC Rejected — Resubmit'}
                </p>
                <p className="text-xs text-muted mt-0.5">
                  {kycStatus === 'none' ? 'Upload your business license and export documents to start selling.' : kycStatus === 'submitted' ? 'Our team is reviewing your documents. Usually within 24–48 hours.' : 'Some documents were rejected. Please resubmit.'}
                </p>
              </div>
              <Link to="/supplier-dash/verification" className="btn-outline btn-sm shrink-0 text-yellow-400 border-yellow-600 hover:bg-yellow-900/30">
                {kycStatus === 'none' ? 'Start KYC' : 'View Status'}
              </Link>
            </div>
          )}

          {/* Header */}
          <div className="flex items-start justify-between mb-7 flex-wrap gap-3">
            <div>
              <h1 className="text-2xl font-bold text-[#E6EDF3]">
                Welcome, {supplier?.company?.name || user?.profile?.company || 'Supplier'} 👋
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <p className="text-muted text-sm">Supplier Dashboard</p>
                {supplier?.tier && <SupplierTierBadge tier={supplier.tier}/>}
              </div>
            </div>
            <Link to="/supplier-dash/products/add" className="btn-primary flex items-center gap-2">
              <Plus size={15}/> Add Product
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            {[
              { label:'Total Revenue',   val: formatCurrency(totalRevenue,'USD'), icon:<TrendingUp size={18}/>, color:'text-brand-gold' },
              { label:'Pending Orders',  val: pendingOrders, icon:<ShoppingCart size={18}/>, color:'text-blue-400' },
              { label:'Open RFQs',       val: openRFQs,      icon:<FileText size={18}/>,    color:'text-teal-400' },
              { label:'Active Products', val: activeProducts, icon:<Package size={18}/>,    color:'text-purple-400' },
            ].map(s => (
              <div key={s.label} className="card">
                <div className={`${s.color} mb-2`}>{s.icon}</div>
                <p className="text-xl font-black text-[#E6EDF3]">{s.val}</p>
                <p className="text-xs text-muted mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Performance */}
          {supplier?.performance && (
            <div className="card mb-6">
              <h2 className="font-semibold text-[#E6EDF3] mb-4">Performance Metrics</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  ['Response Rate',    `${supplier.performance.responseRate || 0}%`,  'text-teal-400'],
                  ['On-time Delivery', `${supplier.performance.onTimeDelivery || 0}%`,'text-brand-gold'],
                  ['Avg Rating',       `${supplier.performance.avgRating?.toFixed(1) || '—'} ★`, 'text-yellow-400'],
                  ['Total Reviews',    supplier.performance.totalReviews || 0,          'text-blue-400'],
                ].map(([k,v,c]) => (
                  <div key={k} className="text-center bg-brand-dark3 rounded-lg py-3 px-2">
                    <p className={`text-xl font-black ${c}`}>{v}</p>
                    <p className="text-[10px] text-muted mt-1">{k}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Orders */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-[#E6EDF3]">Recent Orders</h2>
                <Link to="/supplier-dash/orders" className="text-xs text-brand-gold hover:text-yellow-400 flex items-center gap-1">View all <ArrowRight size={11}/></Link>
              </div>
              {orders.length === 0
                ? <p className="text-muted text-sm text-center py-8">No orders yet</p>
                : (
                  <div className="space-y-2">
                    {orders.map(o => (
                      <div key={o._id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-brand-dark3 transition-colors">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-[#E6EDF3] truncate">{o.orderNumber}</p>
                          <p className="text-xs text-muted">{o.buyer?.profile?.company || o.buyer?.profile?.firstName}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <OrderStatusBadge status={o.status}/>
                          <p className="text-xs text-brand-gold font-semibold mt-1">{formatCurrency(o.pricing?.total,'USD')}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
            </div>

            {/* Open RFQs */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-[#E6EDF3]">Open RFQs</h2>
                <Link to="/supplier-dash/rfqs" className="text-xs text-brand-gold hover:text-yellow-400 flex items-center gap-1">View all <ArrowRight size={11}/></Link>
              </div>
              {rfqs.length === 0
                ? <p className="text-muted text-sm text-center py-8">No open RFQs</p>
                : (
                  <div className="space-y-2">
                    {rfqs.map(r => (
                      <Link key={r._id} to={`/supplier-dash/rfqs`}
                        className="flex items-center gap-3 p-2 rounded-lg hover:bg-brand-dark3 transition-colors">
                        <FileText size={16} className="text-blue-400 shrink-0"/>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-[#E6EDF3] truncate">{r.title}</p>
                          <p className="text-xs text-muted">Qty: {r.quantity?.toLocaleString()} · {r.destCountry}</p>
                        </div>
                        <span className="text-xs text-teal-400 font-semibold shrink-0">Quote →</span>
                      </Link>
                    ))}
                  </div>
                )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
