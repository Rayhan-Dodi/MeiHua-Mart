import { useState } from 'react';
import Modal from './Modal';
import { formatCurrency } from '../../utils/formatCurrency';
import { paymentService } from '../../services/orderService';
import toast from 'react-hot-toast';

const METHODS = [
  { id:'stripe',  flag:'💳', label:'Stripe',    desc:'Visa, Mastercard, AMEX',  currencies:['USD','EUR','GBP'] },
  { id:'bkash',   flag:'🟢', label:'bKash',     desc:'Bangladesh mobile money',  currencies:['BDT'] },
  { id:'nagad',   flag:'🟠', label:'Nagad',     desc:'Bangladesh digital wallet', currencies:['BDT'] },
  { id:'alipay',  flag:'🔵', label:'Alipay',    desc:'China digital payment',    currencies:['CNY','USD'] },
  { id:'paypal',  flag:'🔵', label:'PayPal',    desc:'Global online payments',   currencies:['USD','EUR','GBP'] },
  { id:'swift',   flag:'🏦', label:'Bank/SWIFT', desc:'International wire transfer',currencies:['USD','EUR','GBP','BDT','CNY'] },
];

export default function PaymentModal({ open, onClose, order, onSuccess }) {
  const [method,  setMethod]  = useState('stripe');
  const [loading, setLoading] = useState(false);

  if (!order) return null;
  const total = order.pricing?.total || 0;

  const handlePay = async () => {
    setLoading(true);
    try {
      const result = await paymentService.initiate({ orderId: order._id, method });
      if (method === 'stripe' && result.clientSecret) {
        // In production: open Stripe Elements or redirect to Stripe Checkout
        toast.success('Redirecting to Stripe…');
        window.open(`https://checkout.stripe.com/pay/${result.clientSecret}`, '_blank');
      } else if (method === 'bkash' && result.bkashURL) {
        window.location.href = result.bkashURL;
      } else if (method === 'nagad' && result.redirectUrl) {
        window.location.href = result.redirectUrl;
      } else {
        toast.success('Payment initiated. Follow the instructions sent to your email.');
      }
      onSuccess?.();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Complete Payment" size="md">
      <div className="space-y-4">
        {/* Amount */}
        <div className="bg-brand-dark3 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-muted">Order {order.orderNumber}</p>
            <p className="text-xl font-black text-brand-gold mt-0.5">{formatCurrency(total, 'USD')}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted">Payment to</p>
            <p className="text-sm font-semibold text-[#E6EDF3]">{order.supplier?.profile?.company}</p>
          </div>
        </div>

        {/* Method selector */}
        <p className="text-sm font-semibold text-[#E6EDF3]">Select Payment Method</p>
        <div className="space-y-2">
          {METHODS.map(m => (
            <label key={m.id} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${method===m.id?'border-brand-gold bg-brand-gold/5':'border-border hover:border-muted'}`}>
              <input type="radio" name="paymethod" value={m.id} checked={method===m.id}
                onChange={() => setMethod(m.id)} className="accent-brand-gold"/>
              <span className="text-xl shrink-0">{m.flag}</span>
              <div className="flex-1">
                <p className="text-sm font-semibold text-[#E6EDF3]">{m.label}</p>
                <p className="text-xs text-muted">{m.desc}</p>
              </div>
              <div className="flex gap-1">
                {m.currencies.slice(0,2).map(c => (
                  <span key={c} className="text-[9px] bg-brand-dark3 border border-border text-muted px-1.5 py-0.5 rounded">{c}</span>
                ))}
              </div>
            </label>
          ))}
        </div>

        {/* Trade assurance note */}
        {order.isTradeAssurance && (
          <div className="flex items-start gap-2 bg-teal-900/20 border border-teal-700/30 rounded-lg p-3 text-xs">
            <span>🛡️</span>
            <p className="text-teal-400">Payment protected by Trade Assurance. Funds held in escrow until delivery confirmed.</p>
          </div>
        )}

        <button onClick={handlePay} disabled={loading}
          className="btn-primary w-full py-3 flex items-center justify-center gap-2 text-base">
          {loading
            ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/> Processing…</>
            : <>Pay {formatCurrency(total, 'USD')}</>}
        </button>
        <p className="text-[10px] text-muted text-center">Secured payment · 256-bit SSL encryption</p>
      </div>
    </Modal>
  );
}
