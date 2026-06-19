import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Truck, ChevronRight } from 'lucide-react';
import { orderService } from '../../services/orderService';
import DashboardSidebar from '../../components/layout/DashboardSidebar';
import Modal from '../../components/ui/Modal';
import { OrderStatusBadge } from '../../components/ui/Badge';
import { formatCurrency } from '../../utils/formatCurrency';
import Pagination from '../../components/ui/Pagination';
import { PageSpinner } from '../../components/ui/Spinner';
import toast from 'react-hot-toast';

const NEXT_STATUS = {
  confirmed: ['production'],
  production: ['quality_check','ready_to_ship'],
  quality_check: ['ready_to_ship'],
  ready_to_ship: ['shipped'],
};
const CARRIERS = ['DHL','FedEx','Aramex','SF Express','Cainiao','Maersk','COSCO'];

export default function SupplierOrdersPage() {
  const [orders,  setOrders]  = useState([]);
  const [total,   setTotal]   = useState(0);
  const [pages,   setPages]   = useState(1);
  const [page,    setPage]    = useState(1);
  const [status,  setStatus]  = useState('');
  const [loading, setLoading] = useState(true);
  const [updateOrder, setUpdateOrder] = useState(null);
  const [form, setForm] = useState({ status:'', trackingNumber:'', carrier:'DHL', note:'' });
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    orderService.getAll({ page, limit: 20, status: status || undefined })
      .then(r => { setOrders(r.data || []); setTotal(r.meta?.total || 0); setPages(r.meta?.pages || 1); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [page, status]);

  const openUpdate = (order) => {
    setUpdateOrder(order);
    const next = NEXT_STATUS[order.status]?.[0] || order.status;
    setForm({ status: next, trackingNumber: order.shipping?.trackingNumber || '', carrier: order.shipping?.carrier || 'DHL', note:'' });
  };

  const submitUpdate = async () => {
    setSaving(true);
    try {
      await orderService.updateStatus(updateOrder._id, form);
      toast.success('Order status updated.');
      setUpdateOrder(null);
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed'); }
    finally { setSaving(false); }
  };

  return (
    <div className="flex min-h-[calc(100vh-56px)]">
      <DashboardSidebar/>
      <main className="flex-1 p-6 bg-brand-dark overflow-auto">
        <div className="max-w-5xl mx-auto">
          <div className="mb-6">
            <h1 className="text-xl font-bold text-[#E6EDF3]">Orders</h1>
            <p className="text-muted text-sm">{total} order{total !== 1 ? 's' : ''}</p>
          </div>

          <div className="flex gap-1 bg-brand-dark3 p-1 rounded-lg mb-5 overflow-x-auto scrollbar-hide w-fit">
            {['','confirmed','production','quality_check','ready_to_ship','shipped','delivered'].map(s => (
              <button key={s} onClick={() => { setStatus(s); setPage(1); }}
                className={`text-xs px-3 py-1.5 rounded whitespace-nowrap transition-colors capitalize ${status===s?'bg-brand-dark2 text-[#E6EDF3] font-semibold':'text-muted hover:text-[#E6EDF3]'}`}>
                {(s || 'All').replace(/_/g,' ')}
              </button>
            ))}
          </div>

          {loading ? <PageSpinner/> : orders.length === 0 ? (
            <div className="card text-center py-16">
              <Package size={48} className="text-muted mx-auto mb-3 opacity-40"/>
              <p className="text-[#E6EDF3] font-semibold">No orders found</p>
            </div>
          ) : (
            <>
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Order #</th><th>Buyer</th><th>Total</th><th>Status</th><th>Payment</th><th>Date</th><th>Action</th></tr></thead>
                  <tbody>
                    {orders.map(o => (
                      <tr key={o._id}>
                        <td><span className="font-mono text-xs text-brand-gold">{o.orderNumber}</span></td>
                        <td><span className="text-sm">{o.buyer?.profile?.company || o.buyer?.profile?.firstName}</span></td>
                        <td><span className="font-semibold text-[#E6EDF3]">{formatCurrency(o.pricing?.total,'USD')}</span></td>
                        <td><OrderStatusBadge status={o.status}/></td>
                        <td><span className={`text-xs font-semibold ${o.payment?.status==='paid'?'text-teal-400':'text-muted'}`}>{o.payment?.status?.toUpperCase()}</span></td>
                        <td><span className="text-xs text-muted">{new Date(o.createdAt).toLocaleDateString()}</span></td>
                        <td>
                          <div className="flex items-center gap-2">
                            {NEXT_STATUS[o.status] && (
                              <button onClick={() => openUpdate(o)} className="btn-ghost btn-sm text-xs flex items-center gap-1">
                                <Truck size={12}/> Update
                              </button>
                            )}
                            <Link to={`/buyer/orders/${o._id}`} className="text-muted hover:text-brand-gold transition-colors"><ChevronRight size={15}/></Link>
                          </div>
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
      </main>

      {/* Update modal */}
      <Modal open={!!updateOrder} onClose={() => setUpdateOrder(null)} title={`Update Order — ${updateOrder?.orderNumber}`}>
        <div className="space-y-4">
          <div>
            <label className="label">New Status</label>
            <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} className="input">
              {(NEXT_STATUS[updateOrder?.status] || [updateOrder?.status]).map(s => (
                <option key={s} value={s} className="capitalize">{s?.replace(/_/g,' ')}</option>
              ))}
            </select>
          </div>
          {form.status === 'shipped' && (
            <>
              <div>
                <label className="label">Carrier</label>
                <select value={form.carrier} onChange={e => setForm(f => ({ ...f, carrier: e.target.value }))} className="input">
                  {CARRIERS.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Tracking Number</label>
                <input value={form.trackingNumber} onChange={e => setForm(f => ({ ...f, trackingNumber: e.target.value }))}
                  className="input" placeholder="e.g. 1234567890"/>
              </div>
            </>
          )}
          <div>
            <label className="label">Note (optional)</label>
            <textarea value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))}
              rows={2} className="input resize-none" placeholder="Add a note for the buyer…"/>
          </div>
          <button onClick={submitUpdate} disabled={saving} className="btn-primary w-full py-2.5">
            {saving ? 'Updating…' : 'Update Order'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
