import { clsx } from 'clsx';

const VARIANTS = {
  gold:     'bg-[#7B5C00] text-yellow-400',
  verified: 'bg-blue-900/30 text-blue-400 border border-blue-700/40',
  ta:       'bg-teal-900/30 text-teal-400 border border-teal-700/40',
  new:      'bg-red-900/20 text-red-400 border border-red-700/40',
  active:   'bg-green-900/30 text-green-400 border border-green-700/40',
  pending:  'bg-yellow-900/30 text-yellow-400 border border-yellow-700/40',
  rejected: 'bg-red-900/30 text-red-400 border border-red-700/40',
  default:  'bg-brand-dark3 text-muted border border-border',
};

export default function Badge({ variant = 'default', children, className }) {
  return (
    <span className={clsx('inline-block text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wide', VARIANTS[variant] || VARIANTS.default, className)}>
      {children}
    </span>
  );
}

export function SupplierTierBadge({ tier }) {
  const map = {
    basic:          { v:'default',  label:'Basic' },
    verified:       { v:'verified', label:'✅ Verified' },
    gold:           { v:'gold',     label:'🏅 Gold Supplier' },
    trade_assurance:{ v:'ta',       label:'🛡️ Trade Assured' },
    platinum:       { v:'active',   label:'💎 Platinum' },
  };
  const { v, label } = map[tier] || map.basic;
  return <Badge variant={v}>{label}</Badge>;
}

export function OrderStatusBadge({ status }) {
  const map = {
    pending:          'pending',
    confirmed:        'active',
    production:       'active',
    quality_check:    'active',
    ready_to_ship:    'active',
    shipped:          'verified',
    in_transit:       'verified',
    customs:          'pending',
    out_for_delivery: 'ta',
    delivered:        'active',
    disputed:         'rejected',
    refunded:         'default',
    cancelled:        'rejected',
  };
  const labels = {
    pending:'Pending', confirmed:'Confirmed', production:'In Production',
    quality_check:'QC Check', ready_to_ship:'Ready', shipped:'Shipped',
    in_transit:'In Transit', customs:'At Customs', out_for_delivery:'Out for Delivery',
    delivered:'Delivered', disputed:'Disputed', refunded:'Refunded', cancelled:'Cancelled',
  };
  return <Badge variant={map[status] || 'default'}>{labels[status] || status}</Badge>;
}
