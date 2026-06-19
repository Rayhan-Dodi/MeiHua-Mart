import { NavLink, useLocation } from 'react-router-dom';
import { clsx } from 'clsx';
import {
  LayoutDashboard, Package, FileText, MessageSquare, Settings,
  ShoppingCart, Truck, Star, BarChart2, Shield, Users, CheckSquare,
  AlertCircle, CreditCard, Tool, Upload, Globe, ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { SupplierTierBadge } from '../ui/Badge';

// ── Nav definitions per role ──────────────────────────────────────────────────
const BUYER_NAV = [
  { icon: LayoutDashboard, label:'Dashboard',      to:'/buyer/dashboard' },
  { icon: Package,          label:'My Orders',      to:'/buyer/orders' },
  { icon: FileText,         label:'My RFQs',        to:'/buyer/rfqs' },
  { icon: MessageSquare,    label:'Messages',        to:'/buyer/messages' },
  { icon: Tool,             label:'Trade Tools',    to:'/buyer/trade-tools' },
  { icon: Star,             label:'Saved Products', to:'/buyer/saved' },
  { icon: Settings,         label:'Settings',        to:'/buyer/settings' },
];

const SUPPLIER_NAV = [
  { icon: LayoutDashboard, label:'Dashboard',     to:'/supplier-dash/dashboard' },
  { icon: Package,          label:'My Products',  to:'/supplier-dash/products' },
  { icon: FileText,         label:'RFQ Inbox',    to:'/supplier-dash/rfqs' },
  { icon: ShoppingCart,     label:'Orders',       to:'/supplier-dash/orders' },
  { icon: MessageSquare,    label:'Messages',     to:'/buyer/messages' },
  { icon: BarChart2,        label:'Analytics',    to:'/supplier-dash/analytics' },
  { icon: CreditCard,       label:'Payments',     to:'/supplier-dash/payments' },
  { icon: Shield,           label:'Verification', to:'/supplier-dash/verification' },
  { icon: Settings,         label:'Settings',     to:'/supplier-dash/settings' },
];

const ADMIN_NAV = [
  { icon: LayoutDashboard, label:'Dashboard',      to:'/admin/dashboard' },
  { icon: Users,            label:'Users',          to:'/admin/users' },
  { icon: CheckSquare,      label:'KYC Queue',      to:'/admin/kyc' },
  { icon: Package,          label:'Products',       to:'/admin/products' },
  { icon: ShoppingCart,     label:'Orders',         to:'/admin/orders' },
  { icon: AlertCircle,      label:'Disputes',       to:'/admin/disputes' },
  { icon: CreditCard,       label:'Payments',       to:'/admin/payments' },
  { icon: Globe,            label:'Categories',     to:'/admin/categories' },
  { icon: BarChart2,        label:'Analytics',      to:'/admin/analytics' },
  { icon: Settings,         label:'Settings',       to:'/admin/settings' },
];

export default function DashboardSidebar({ supplier }) {
  const { user, role } = useAuth();
  const location       = useLocation();

  const nav = role === 'supplier' ? SUPPLIER_NAV
            : role === 'admin' || role === 'superadmin' ? ADMIN_NAV
            : BUYER_NAV;

  return (
    <aside className="w-56 shrink-0 bg-brand-dark2 border-r border-border flex flex-col min-h-[calc(100vh-56px)] sticky top-14">
      {/* User card */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-brand-red rounded-xl flex items-center justify-center text-white font-black text-base shrink-0 overflow-hidden">
            {user?.profile?.avatar
              ? <img src={user.profile.avatar} alt="" className="w-full h-full object-cover"/>
              : (user?.profile?.firstName?.[0] || user?.email?.[0]?.toUpperCase())}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-[#E6EDF3] truncate">
              {user?.profile?.company || user?.profile?.firstName || 'Account'}
            </p>
            <p className="text-[10px] text-muted capitalize truncate">{role} account</p>
          </div>
        </div>
        {/* Supplier tier badge */}
        {role === 'supplier' && supplier?.tier && (
          <div className="mt-2">
            <SupplierTierBadge tier={supplier.tier}/>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-2 overflow-y-auto">
        <ul className="space-y-0.5">
          {nav.map(item => {
            const Icon     = item.icon;
            const isActive = location.pathname === item.to ||
                             (item.to !== '/buyer/dashboard' && item.to !== '/supplier-dash/dashboard' && item.to !== '/admin/dashboard' &&
                              location.pathname.startsWith(item.to));
            return (
              <li key={item.to}>
                <NavLink to={item.to}
                  className={clsx(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors group',
                    isActive
                      ? 'bg-brand-gold/10 text-brand-gold border border-brand-gold/20 font-semibold'
                      : 'text-muted hover:text-[#E6EDF3] hover:bg-brand-dark3'
                  )}>
                  <Icon size={16} className={isActive ? 'text-brand-gold' : 'text-muted group-hover:text-[#E6EDF3] transition-colors'}/>
                  <span className="flex-1">{item.label}</span>
                  {isActive && <ChevronRight size={12} className="text-brand-gold opacity-60"/>}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer hint */}
      <div className="p-4 border-t border-border">
        <p className="text-[10px] text-muted text-center">MeiHua Mart 美华 v1.0</p>
      </div>
    </aside>
  );
}
