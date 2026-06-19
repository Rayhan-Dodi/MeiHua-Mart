import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Package, ShoppingCart, DollarSign, CheckSquare, TrendingUp, ArrowRight } from 'lucide-react';
import api from '../../services/api';
import DashboardSidebar from '../../components/layout/DashboardSidebar';
import { OrderStatusBadge } from '../../components/ui/Badge';
import { formatCurrency, formatCompact } from '../../utils/formatCurrency';
import { PageSpinner } from '../../components/ui/Spinner';

export default function AdminDashboard() {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard').then(r => setData(r.data.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex min-h-[calc(100vh-56px)]">
      <DashboardSidebar/>
      <main className="flex-1"><PageSpinner/></main>
    </div>
  );

  const { stats, recentOrders } = data || {};

  const STAT_CARDS = [
    { label:'Total Users',     val: stats?.totalUsers,     icon:<Users size={20}/>,        color:'text-blue-400',  bg:'bg-blue-900/20' },
    { label:'Suppliers',       val: stats?.totalSuppliers, icon:<Package size={20}/>,      color:'text-purple-400',bg:'bg-purple-900/20' },
    { label:'Active Products', val: stats?.totalProducts,  icon:<ShoppingCart size={20}/>, color:'text-teal-400',  bg:'bg-teal-900/20' },
    { label:'Total Orders',    val: stats?.totalOrders,    icon:<TrendingUp size={20}/>,   color:'text-brand-gold',bg:'bg-yellow-900/20' },
    { label:'GMV (Lifetime)',  val: formatCurrency(stats?.gmv,'USD'), icon:<DollarSign size={20}/>, color:'text-brand-red', bg:'bg-red-900/20' },
    { label:'KYC Pending',     val: stats?.kycPending,     icon:<CheckSquare size={20}/>,  color:'text-orange-400',bg:'bg-orange-900/20' },
  ];

  return (
    <div className="flex min-h-[calc(100vh-56px)]">
      <DashboardSidebar/>
      <main className="flex-1 p-6 bg-brand-dark overflow-auto">
        <div className="max-w-6xl mx-auto">
          <div className="mb-7">
            <h1 className="text-2xl font-bold text-[#E6EDF3]">Admin Dashboard</h1>
            <p className="text-muted text-sm mt-1">MeiHua Mart 美华 — Platform Overview</p>
          </div>

          {/* KYC alert */}
          {stats?.kycPending > 0 && (
            <Link to="/admin/kyc" className="flex items-center gap-3 bg-orange-900/20 border border-orange-700/40 rounded-xl px-4 py-3 mb-6 hover:bg-orange-900/30 transition-colors">
              <CheckSquare size={18} className="text-orange-400 shrink-0"/>
              <p className="text-sm text-orange-400 flex-1">
                <strong>{stats.kycPending}</strong> supplier{stats.kycPending !== 1 ? 's' : ''} waiting for KYC review
              </p>
              <ArrowRight size={14} className="text-orange-400"/>
            </Link>
          )}

          {/* Stats grid */}
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {STAT_CARDS.map(s => (
              <div key={s.label} className="card">
                <div className={`w-10 h-10 rounded-lg ${s.bg} ${s.color} flex items-center justify-center mb-3`}>{s.icon}</div>
                <p className="text-2xl font-black text-[#E6EDF3]">{s.val ?? '—'}</p>
                <p className="text-xs text-muted mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>

          {/* New users */}
          <div className="card mb-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted">New users (last 30 days)</p>
                <p className="text-2xl font-black text-teal-400 mt-1">+{stats?.newUsers30d || 0}</p>
              </div>
              <TrendingUp size={32} className="text-teal-400 opacity-30"/>
            </div>
          </div>

          {/* Recent orders */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-[#E6EDF3]">Recent Orders</h2>
              <Link to="/admin/orders" className="text-xs text-brand-gold hover:text-yellow-400 flex items-center gap-1">View all <ArrowRight size={11}/></Link>
            </div>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Order #</th><th>Buyer</th><th>Supplier</th><th>Total</th><th>Status</th><th>Date</th></tr></thead>
                <tbody>
                  {recentOrders?.map(o => (
                    <tr key={o._id}>
                      <td><span className="font-mono text-xs text-brand-gold">{o.orderNumber}</span></td>
                      <td><span className="text-sm">{o.buyer?.profile?.company || o.buyer?.profile?.firstName}</span></td>
                      <td><span className="text-sm">{o.supplier?.profile?.company}</span></td>
                      <td><span className="font-semibold text-[#E6EDF3]">{formatCurrency(o.pricing?.total,'USD')}</span></td>
                      <td><OrderStatusBadge status={o.status}/></td>
                      <td><span className="text-xs text-muted">{new Date(o.createdAt).toLocaleDateString()}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
