import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Search, ChevronRight } from 'lucide-react';
import { orderService } from '../../services/orderService';
import { OrderStatusBadge } from '../../components/ui/Badge';
import Pagination from '../../components/ui/Pagination';
import { formatCurrency } from '../../utils/formatCurrency';
import { PageSpinner } from '../../components/ui/Spinner';

const STATUSES = ['','pending','confirmed','production','shipped','in_transit','delivered','disputed','cancelled'];

export default function MyOrdersPage() {
  const [orders,  setOrders]  = useState([]);
  const [total,   setTotal]   = useState(0);
  const [pages,   setPages]   = useState(1);
  const [page,    setPage]    = useState(1);
  const [status,  setStatus]  = useState('');
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState('');

  useEffect(() => {
    setLoading(true);
    orderService.getAll({ page, limit: 20, status: status || undefined })
      .then(r => { setOrders(r.data || []); setTotal(r.meta?.total || 0); setPages(r.meta?.pages || 1); })
      .finally(() => setLoading(false));
  }, [page, status]);

  const filtered = search ? orders.filter(o => o.orderNumber?.toLowerCase().includes(search.toLowerCase()) || o.supplier?.profile?.company?.toLowerCase().includes(search.toLowerCase())) : orders;

  if (loading) return <PageSpinner/>;

  return (
    <div className="min-h-screen bg-brand-dark p-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#E6EDF3]">My Orders</h1>
            <p className="text-muted text-sm">{total.toLocaleString()} total orders</p>
          </div>
          <Link to="/categories" className="btn-primary btn-sm">+ New Order</Link>
        </div>

        {/* Filters */}
        <div className="flex gap-3 mb-5 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"/>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search orders…" className="input pl-9 py-2 text-sm w-full"/>
          </div>
          <div className="flex gap-1 bg-brand-dark3 p-1 rounded-lg overflow-x-auto scrollbar-hide">
            {STATUSES.map(s => (
              <button key={s} onClick={() => { setStatus(s); setPage(1); }}
                className={`text-xs px-3 py-1.5 rounded whitespace-nowrap transition-colors capitalize ${status===s?'bg-brand-dark2 text-[#E6EDF3] font-semibold':'text-muted hover:text-[#E6EDF3]'}`}>
                {s || 'All'}
              </button>
            ))}
          </div>
        </div>

        {/* Orders table */}
        {filtered.length === 0 ? (
          <div className="card text-center py-16">
            <Package size={48} className="text-muted mx-auto mb-3 opacity-40"/>
            <p className="text-[#E6EDF3] font-semibold mb-1">No orders found</p>
            <p className="text-muted text-sm mb-4">Start by browsing products and sending an RFQ</p>
            <Link to="/categories" className="btn-primary btn-sm">Browse Products</Link>
          </div>
        ) : (
          <>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Order #</th><th>Supplier</th><th>Items</th><th>Total</th><th>Status</th><th>Payment</th><th>Date</th><th></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(o => (
                    <tr key={o._id}>
                      <td><span className="font-mono text-xs text-brand-gold">{o.orderNumber}</span></td>
                      <td><span className="text-sm">{o.supplier?.profile?.company || '—'}</span></td>
                      <td><span className="text-sm">{o.items?.length || 0} item{o.items?.length !== 1 ? 's' : ''}</span></td>
                      <td><span className="font-semibold text-[#E6EDF3]">{formatCurrency(o.pricing?.total, 'USD')}</span></td>
                      <td><OrderStatusBadge status={o.status}/></td>
                      <td>
                        <span className={`text-xs font-semibold ${o.payment?.status==='paid'?'text-teal-400':o.payment?.status==='failed'?'text-brand-red':'text-muted'}`}>
                          {o.payment?.status?.toUpperCase() || 'PENDING'}
                        </span>
                      </td>
                      <td><span className="text-xs text-muted">{new Date(o.createdAt).toLocaleDateString()}</span></td>
                      <td>
                        <Link to={`/buyer/orders/${o._id}`} className="text-muted hover:text-brand-gold transition-colors">
                          <ChevronRight size={16}/>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={page} pages={pages} onPageChange={setPage}/>
          </>
        )}
      </div>
    </div>
  );
}
