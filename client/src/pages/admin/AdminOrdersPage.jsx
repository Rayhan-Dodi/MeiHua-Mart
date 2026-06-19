import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ChevronRight } from 'lucide-react';
import api from '../../services/api';
import DashboardSidebar from '../../components/layout/DashboardSidebar';
import { OrderStatusBadge } from '../../components/ui/Badge';
import Pagination from '../../components/ui/Pagination';
import { formatCurrency } from '../../utils/formatCurrency';
import { PageSpinner } from '../../components/ui/Spinner';

const STATUSES = ['','pending','confirmed','production','shipped','in_transit','delivered','disputed','cancelled'];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [total,  setTotal]  = useState(0);
  const [pages,  setPages]  = useState(1);
  const [page,   setPage]   = useState(1);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get('/admin/orders', { params: { page, limit: 30, status: status || undefined } })
      .then(r => { setOrders(r.data.data || []); setTotal(r.data.meta?.total || 0); setPages(r.data.meta?.pages || 1); })
      .finally(() => setLoading(false));
  }, [page, status]);

  const totalGMV = orders.reduce((s, o) => s + (o.pricing?.total || 0), 0);
  const disputed = orders.filter(o => o.status === 'disputed').length;

  return (
    <div className="flex min-h-[calc(100vh-56px)]">
      <DashboardSidebar/>
      <main className="flex-1 p-6 bg-brand-dark overflow-auto">
        <div className="max-w-6xl mx-auto">
          <div className="mb-6">
            <h1 className="text-xl font-bold text-[#E6EDF3]">Order Management</h1>
            <p className="text-muted text-sm">{total.toLocaleString()} total orders platform-wide</p>
          </div>

          {/* Quick stats */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="card">
              <p className="text-xl font-black text-[#E6EDF3]">{total}</p>
              <p className="text-xs text-muted mt-0.5">Total Orders</p>
            </div>
            <div className="card">
              <p className="text-xl font-black text-brand-gold">{formatCurrency(totalGMV,'USD')}</p>
              <p className="text-xs text-muted mt-0.5">Page GMV</p>
            </div>
            <div className="card">
              <p className="text-xl font-black text-brand-red">{disputed}</p>
              <p className="text-xs text-muted mt-0.5">Disputed Orders</p>
            </div>
          </div>

          {/* Status filter */}
          <div className="flex gap-1 bg-brand-dark3 p-1 rounded-lg mb-5 overflow-x-auto scrollbar-hide w-fit">
            {STATUSES.map(s => (
              <button key={s} onClick={() => { setStatus(s); setPage(1); }}
                className={`text-xs px-3 py-1.5 rounded whitespace-nowrap transition-colors capitalize ${status===s?'bg-brand-dark2 text-[#E6EDF3] font-semibold':'text-muted hover:text-[#E6EDF3]'}`}>
                {s || 'All'}
              </button>
            ))}
          </div>

          {loading ? <PageSpinner/> : (
            <>
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Order #</th><th>Buyer</th><th>Supplier</th><th>Total</th><th>Status</th><th>Payment</th><th>Date</th><th></th></tr></thead>
                  <tbody>
                    {orders.map(o => (
                      <tr key={o._id}>
                        <td><span className="font-mono text-xs text-brand-gold">{o.orderNumber}</span></td>
                        <td><span className="text-sm">{o.buyer?.profile?.company || o.buyer?.profile?.firstName}</span></td>
                        <td><span className="text-sm">{o.supplier?.profile?.company}</span></td>
                        <td><span className="font-semibold text-[#E6EDF3]">{formatCurrency(o.pricing?.total,'USD')}</span></td>
                        <td><OrderStatusBadge status={o.status}/></td>
                        <td><span className={`text-xs font-semibold ${o.payment?.status==='paid'?'text-teal-400':'text-muted'}`}>{o.payment?.status?.toUpperCase()}</span></td>
                        <td><span className="text-xs text-muted">{new Date(o.createdAt).toLocaleDateString()}</span></td>
                        <td><Link to={`/buyer/orders/${o._id}`} className="text-muted hover:text-brand-gold transition-colors"><ChevronRight size={15}/></Link></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={page} pages={pages} onPageChange={setPage}/>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
