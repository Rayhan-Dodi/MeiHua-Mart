import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, FileText, MessageSquare, Package, TrendingUp, Star, ArrowRight, Bell } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { orderService, rfqService } from '../../services/orderService';
import { OrderStatusBadge } from '../../components/ui/Badge';
import { formatCurrency } from '../../utils/formatCurrency';
import { PageSpinner } from '../../components/ui/Spinner';

export default function BuyerDashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [rfqs,   setRFQs]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      orderService.getAll({ limit: 5 }),
      rfqService.getAll({ limit: 5 }),
    ]).then(([o, r]) => {
      setOrders(o.data || []);
      setRFQs(r.data || []);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageSpinner/>;

  const totalSpent = orders.filter(o => o.payment?.status === 'paid').reduce((s, o) => s + o.pricing?.total, 0);
  const activeOrders = orders.filter(o => !['delivered','cancelled','refunded'].includes(o.status)).length;

  const QUICK = [
    { icon: <ShoppingCart size={20}/>, label:'Browse Products', desc:'Find suppliers & products', to:'/categories', color:'text-brand-gold' },
    { icon: <FileText size={20}/>,     label:'Create RFQ',      desc:'Request quotes from suppliers', to:'/buyer/rfqs/create', color:'text-blue-400' },
    { icon: <MessageSquare size={20}/>,label:'Messages',        desc:'Chat with suppliers', to:'/buyer/messages', color:'text-teal-400' },
    { icon: <Package size={20}/>,      label:'My Orders',       desc:'Track all your orders', to:'/buyer/orders', color:'text-purple-400' },
  ];

  return (
    <div className="min-h-screen bg-brand-dark p-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#E6EDF3]">
              Welcome back, {user?.profile?.firstName || user?.profile?.company || 'Buyer'} 👋
            </h1>
            <p className="text-muted text-sm mt-1">Here's your MeiHua Mart overview</p>
          </div>
          <Link to="/buyer/rfqs/create" className="btn-primary flex items-center gap-2">
            <FileText size={15}/> New RFQ
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label:'Total Orders',  val: orders.length, icon:<Package size={18}/>,    color:'text-brand-gold' },
            { label:'Active Orders', val: activeOrders,  icon:<TrendingUp size={18}/>, color:'text-teal-400' },
            { label:'Open RFQs',     val: rfqs.filter(r => r.status === 'open').length, icon:<FileText size={18}/>, color:'text-blue-400' },
            { label:'Total Spent',   val: formatCurrency(totalSpent, 'USD'), icon:<Star size={18}/>, color:'text-brand-red' },
          ].map(s => (
            <div key={s.label} className="card">
              <div className={`${s.color} mb-2`}>{s.icon}</div>
              <p className="text-xl font-black text-[#E6EDF3]">{s.val}</p>
              <p className="text-xs text-muted mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          {QUICK.map(q => (
            <Link key={q.to} to={q.to} className="card-hover text-center group py-5">
              <div className={`${q.color} flex justify-center mb-2 group-hover:scale-110 transition-transform`}>{q.icon}</div>
              <p className="text-sm font-semibold text-[#E6EDF3]">{q.label}</p>
              <p className="text-[10px] text-muted mt-0.5">{q.desc}</p>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent orders */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-[#E6EDF3]">Recent Orders</h2>
              <Link to="/buyer/orders" className="text-xs text-brand-gold hover:text-yellow-400 flex items-center gap-1">View all <ArrowRight size={11}/></Link>
            </div>
            {orders.length === 0 ? (
              <div className="text-center py-8 text-muted text-sm">No orders yet. <Link to="/categories" className="text-brand-gold">Browse products →</Link></div>
            ) : (
              <div className="space-y-3">
                {orders.slice(0,5).map(o => (
                  <Link key={o._id} to={`/buyer/orders/${o._id}`} className="flex items-center gap-3 p-2 rounded-lg hover:bg-brand-dark3 transition-colors group">
                    <div className="w-10 h-10 bg-brand-dark3 rounded-lg flex items-center justify-center text-muted group-hover:text-brand-gold transition-colors">
                      <Package size={16}/>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#E6EDF3] truncate">{o.orderNumber}</p>
                      <p className="text-xs text-muted">{o.supplier?.profile?.company}</p>
                    </div>
                    <div className="text-right">
                      <OrderStatusBadge status={o.status}/>
                      <p className="text-xs text-brand-gold font-semibold mt-1">{formatCurrency(o.pricing?.total, 'USD')}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Recent RFQs */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-[#E6EDF3]">Recent RFQs</h2>
              <Link to="/buyer/rfqs" className="text-xs text-brand-gold hover:text-yellow-400 flex items-center gap-1">View all <ArrowRight size={11}/></Link>
            </div>
            {rfqs.length === 0 ? (
              <div className="text-center py-8 text-muted text-sm">No RFQs yet. <Link to="/buyer/rfqs/create" className="text-brand-gold">Create your first RFQ →</Link></div>
            ) : (
              <div className="space-y-3">
                {rfqs.slice(0,5).map(r => (
                  <Link key={r._id} to={`/buyer/rfqs/${r._id}`} className="flex items-center gap-3 p-2 rounded-lg hover:bg-brand-dark3 transition-colors group">
                    <div className="w-10 h-10 bg-brand-dark3 rounded-lg flex items-center justify-center text-muted group-hover:text-blue-400 transition-colors">
                      <FileText size={16}/>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#E6EDF3] truncate">{r.title}</p>
                      <p className="text-xs text-muted">{r.rfqNumber}</p>
                    </div>
                    <div className="text-right">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${r.status==='open'?'text-teal-400 bg-teal-900/30':r.status==='quoted'?'text-blue-400 bg-blue-900/20':'text-muted bg-brand-dark3'}`}>
                        {r.status?.toUpperCase()}
                      </span>
                      {r.quotes?.length > 0 && <p className="text-xs text-brand-gold mt-1">{r.quotes.length} quote{r.quotes.length>1?'s':''}</p>}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
