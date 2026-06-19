import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Package, Truck, FileText, MessageSquare, CheckCircle, AlertTriangle, Download, ArrowLeft } from 'lucide-react';
import { orderService } from '../../services/orderService';
import { OrderStatusBadge } from '../../components/ui/Badge';
import { formatCurrency } from '../../utils/formatCurrency';
import { PageSpinner } from '../../components/ui/Spinner';
import toast from 'react-hot-toast';

export default function OrderDetailPage() {
  const { id } = useParams();
  const [order,   setOrder]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [tracking, setTracking] = useState(null);
  const [actionLoading, setActionLoading] = useState('');

  useEffect(() => {
    orderService.getOne(id).then(setOrder).finally(() => setLoading(false));
    orderService.getTracking(id).then(r => setTracking(r.tracking)).catch(() => {});
  }, [id]);

  const confirmDelivery = async () => {
    if (!window.confirm('Confirm delivery received? This will release payment to the supplier.')) return;
    setActionLoading('confirm');
    try {
      const updated = await orderService.confirmDelivery(id);
      setOrder(updated);
      toast.success('Delivery confirmed. Payment released to supplier.');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setActionLoading(''); }
  };

  const openDispute = async () => {
    const reason = window.prompt('Brief reason for dispute:');
    if (!reason) return;
    setActionLoading('dispute');
    try {
      const updated = await orderService.openDispute(id, { reason, description: reason });
      setOrder(updated);
      toast.success('Dispute opened. Our team will review within 24 hours.');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setActionLoading(''); }
  };

  if (loading) return <PageSpinner/>;
  if (!order)  return <div className="container section text-muted text-center">Order not found.</div>;

  const { orderNumber, items, pricing, shipping, payment, status, statusHistory, documents, buyer, supplier } = order;

  const STATUS_STEPS = ['pending','confirmed','production','shipped','in_transit','customs','delivered'];
  const stepIdx = STATUS_STEPS.indexOf(status);

  return (
    <div className="min-h-screen bg-brand-dark p-6">
      <div className="max-w-4xl mx-auto">
        {/* Back + header */}
        <div className="flex items-start gap-4 mb-6 flex-wrap">
          <Link to="/buyer/orders" className="text-muted hover:text-[#E6EDF3] flex items-center gap-1 text-sm mt-1 transition-colors">
            <ArrowLeft size={14}/> Orders
          </Link>
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-xl font-bold text-[#E6EDF3]">{orderNumber}</h1>
              <OrderStatusBadge status={status}/>
            </div>
            <p className="text-muted text-sm mt-0.5">Placed {new Date(order.createdAt).toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' })}</p>
          </div>
          {/* Actions */}
          <div className="flex gap-2 flex-wrap">
            {['shipped','in_transit','customs','out_for_delivery'].includes(status) && (
              <button onClick={confirmDelivery} disabled={actionLoading==='confirm'}
                className="btn-primary btn-sm flex items-center gap-1.5">
                <CheckCircle size={13}/> {actionLoading==='confirm' ? 'Processing…' : 'Confirm Delivery'}
              </button>
            )}
            {['shipped','in_transit','delivered'].includes(status) && status !== 'disputed' && (
              <button onClick={openDispute} disabled={actionLoading==='dispute'}
                className="btn-ghost btn-sm flex items-center gap-1.5 text-brand-red border-brand-red hover:bg-brand-red/10">
                <AlertTriangle size={13}/> {actionLoading==='dispute' ? '…' : 'Open Dispute'}
              </button>
            )}
            <Link to={`/buyer/messages?supplier=${supplier?._id}&order=${id}`}
              className="btn-ghost btn-sm flex items-center gap-1.5">
              <MessageSquare size={13}/> Chat
            </Link>
          </div>
        </div>

        {/* Progress bar */}
        {!['cancelled','disputed','refunded'].includes(status) && (
          <div className="card mb-6">
            <h3 className="text-sm font-semibold text-[#E6EDF3] mb-4">Order Progress</h3>
            <div className="flex items-center gap-0">
              {STATUS_STEPS.map((step, i) => (
                <div key={step} className="flex items-center flex-1 last:flex-none">
                  <div className="flex flex-col items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-colors ${i <= stepIdx ? 'bg-brand-gold border-brand-gold text-brand-dark' : 'border-border text-muted bg-brand-dark3'}`}>
                      {i < stepIdx ? '✓' : i + 1}
                    </div>
                    <p className={`text-[9px] mt-1 text-center capitalize ${i <= stepIdx ? 'text-brand-gold' : 'text-muted'}`}>
                      {step.replace('_',' ')}
                    </p>
                  </div>
                  {i < STATUS_STEPS.length - 1 && (
                    <div className={`flex-1 h-0.5 mx-1 mb-4 transition-colors ${i < stepIdx ? 'bg-brand-gold' : 'bg-border'}`}/>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Items + breakdown */}
          <div className="lg:col-span-2 space-y-5">
            {/* Items */}
            <div className="card">
              <h3 className="font-semibold text-[#E6EDF3] mb-4">Order Items ({items?.length})</h3>
              <div className="space-y-3">
                {items?.map((item, i) => (
                  <div key={i} className="flex items-center gap-3 p-2 rounded-lg hover:bg-brand-dark3 transition-colors">
                    <div className="w-12 h-12 bg-brand-dark3 rounded-lg overflow-hidden shrink-0">
                      {item.image ? <img src={item.image} alt="" className="w-full h-full object-contain p-1"/> : <Package size={20} className="m-auto text-muted mt-2"/>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#E6EDF3] truncate">{item.title}</p>
                      {item.hsCode && <p className="text-xs text-blue-400 font-mono">HS: {item.hsCode}</p>}
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-brand-gold">{formatCurrency(item.unitPrice, 'USD')}</p>
                      <p className="text-xs text-muted">× {item.qty.toLocaleString()}</p>
                      <p className="text-xs font-semibold text-[#E6EDF3]">{formatCurrency(item.totalPrice, 'USD')}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pricing breakdown */}
            <div className="card">
              <h3 className="font-semibold text-[#E6EDF3] mb-4">Cost Breakdown</h3>
              <div className="space-y-2">
                {[
                  ['Subtotal', pricing?.subtotal],
                  ['Freight', pricing?.freight],
                  ['Insurance', pricing?.insurance],
                  ['Customs Duty', pricing?.customsDuty],
                  ['Tax', pricing?.tax],
                  ['Platform Fee', pricing?.platformFee],
                  ['Discount', pricing?.discount ? -pricing.discount : null],
                ].filter(([,v]) => v).map(([k,v]) => (
                  <div key={k} className="flex justify-between text-sm">
                    <span className="text-muted">{k}</span>
                    <span className={v < 0 ? 'text-teal-400' : 'text-[#E6EDF3]'}>{formatCurrency(Math.abs(v), 'USD')}{v < 0 ? ' off' : ''}</span>
                  </div>
                ))}
                <div className="flex justify-between font-bold text-base pt-2 border-t border-border">
                  <span className="text-[#E6EDF3]">Total</span>
                  <span className="text-brand-gold">{formatCurrency(pricing?.total, 'USD')}</span>
                </div>
              </div>
            </div>

            {/* Tracking */}
            {tracking?.events?.length > 0 && (
              <div className="card">
                <h3 className="font-semibold text-[#E6EDF3] mb-4 flex items-center gap-2"><Truck size={16}/> Shipment Tracking</h3>
                {shipping?.trackingNumber && (
                  <p className="text-xs text-muted mb-3">Tracking #: <span className="font-mono text-blue-400">{shipping.trackingNumber}</span> · {shipping.carrier}</p>
                )}
                <div className="space-y-3">
                  {tracking.events.slice(0,6).map((ev, i) => (
                    <div key={i} className="flex gap-3">
                      <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${i===0?'bg-brand-gold':'bg-border'}`}/>
                      <div>
                        <p className="text-sm text-[#E6EDF3]">{ev.description}</p>
                        <p className="text-xs text-muted">{ev.location} · {new Date(ev.timestamp).toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Documents */}
            {documents?.length > 0 && (
              <div className="card">
                <h3 className="font-semibold text-[#E6EDF3] mb-4 flex items-center gap-2"><FileText size={16}/> Documents</h3>
                <div className="space-y-2">
                  {documents.map((doc, i) => (
                    <a key={i} href={doc.url} target="_blank" rel="noreferrer"
                      className="flex items-center gap-3 p-2.5 rounded-lg bg-brand-dark3 hover:bg-brand-dark3/70 transition-colors group">
                      <FileText size={16} className="text-muted group-hover:text-brand-gold transition-colors"/>
                      <div className="flex-1">
                        <p className="text-sm text-[#E6EDF3]">{doc.filename || doc.type?.replace(/_/g,' ')}</p>
                        <p className="text-xs text-muted capitalize">{doc.type?.replace(/_/g,' ')}</p>
                      </div>
                      <Download size={14} className="text-muted group-hover:text-brand-gold transition-colors"/>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Supplier + Shipping + Payment */}
          <div className="space-y-5">
            {/* Supplier */}
            <div className="card">
              <h3 className="font-semibold text-[#E6EDF3] mb-3">Supplier</h3>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-brand-red rounded-xl flex items-center justify-center text-white font-bold">
                  {supplier?.profile?.company?.[0] || 'S'}
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#E6EDF3]">{supplier?.profile?.company}</p>
                  <p className="text-xs text-muted">{supplier?.profile?.country}</p>
                </div>
              </div>
              <Link to={`/supplier/${supplier?._id}`} className="text-xs text-brand-gold hover:text-yellow-400 transition-colors">View profile →</Link>
            </div>

            {/* Shipping */}
            <div className="card">
              <h3 className="font-semibold text-[#E6EDF3] mb-3">Shipping Details</h3>
              <div className="space-y-2 text-sm">
                {[['Incoterms', shipping?.incoterms], ['Origin Port', shipping?.originPort], ['Dest. Port', shipping?.destPort], ['Carrier', shipping?.carrier], ['Est. Delivery', shipping?.estimatedDelivery ? new Date(shipping.estimatedDelivery).toLocaleDateString() : null]].filter(([,v]) => v).map(([k,v]) => (
                  <div key={k} className="flex justify-between">
                    <span className="text-muted">{k}</span>
                    <span className="text-[#E6EDF3] font-medium">{v}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Payment */}
            <div className="card">
              <h3 className="font-semibold text-[#E6EDF3] mb-3">Payment</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted">Method</span>
                  <span className="text-[#E6EDF3] capitalize">{payment?.method || '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Status</span>
                  <span className={`font-semibold capitalize ${payment?.status==='paid'?'text-teal-400':payment?.status==='failed'?'text-brand-red':'text-muted'}`}>
                    {payment?.status || 'pending'}
                  </span>
                </div>
                {payment?.paidAt && (
                  <div className="flex justify-between">
                    <span className="text-muted">Paid At</span>
                    <span className="text-[#E6EDF3]">{new Date(payment.paidAt).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
              {payment?.status === 'pending' && (
                <Link to={`/buyer/orders/${id}/pay`} className="btn-primary w-full mt-3 text-center block text-sm py-2">
                  Pay Now
                </Link>
              )}
            </div>

            {/* Status history */}
            <div className="card">
              <h3 className="font-semibold text-[#E6EDF3] mb-3">Activity Log</h3>
              <div className="space-y-2">
                {statusHistory?.slice().reverse().slice(0,5).map((h, i) => (
                  <div key={i} className="flex gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-brand-dark3 border border-border mt-1.5 shrink-0"/>
                    <div>
                      <p className="text-xs font-medium text-[#E6EDF3] capitalize">{h.status?.replace(/_/g,' ')}</p>
                      {h.note && <p className="text-[10px] text-muted">{h.note}</p>}
                      <p className="text-[10px] text-muted">{new Date(h.updatedAt).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
