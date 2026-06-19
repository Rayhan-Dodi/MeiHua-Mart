import { useEffect, useState } from 'react';
import { CheckCircle, XCircle, Package } from 'lucide-react';
import api from '../../services/api';
import DashboardSidebar from '../../components/layout/DashboardSidebar';
import Badge from '../../components/ui/Badge';
import Pagination from '../../components/ui/Pagination';
import { formatCurrency } from '../../utils/formatCurrency';
import { PageSpinner } from '../../components/ui/Spinner';
import toast from 'react-hot-toast';

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [total,    setTotal]    = useState(0);
  const [pages,    setPages]    = useState(1);
  const [page,     setPage]     = useState(1);
  const [status,   setStatus]   = useState('pending_review');
  const [loading,  setLoading]  = useState(true);

  const load = () => {
    setLoading(true);
    api.get('/admin/products', { params: { page, limit: 30, status } })
      .then(r => { setProducts(r.data.data || []); setTotal(r.data.meta?.total || 0); setPages(r.data.meta?.pages || 1); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [page, status]);

  const decide = async (id, decision) => {
    const reason = decision === 'rejected' ? window.prompt('Rejection reason:') : undefined;
    if (decision === 'rejected' && !reason) return;
    try {
      await api.patch(`/admin/products/${id}/status`, { status: decision, reason });
      toast.success(`Product ${decision}.`);
      load();
    } catch { toast.error('Action failed'); }
  };

  return (
    <div className="flex min-h-[calc(100vh-56px)]">
      <DashboardSidebar/>
      <main className="flex-1 p-6 bg-brand-dark overflow-auto">
        <div className="max-w-5xl mx-auto">
          <div className="mb-6">
            <h1 className="text-xl font-bold text-[#E6EDF3]">Product Moderation</h1>
            <p className="text-muted text-sm">{total} product{total !== 1 ? 's' : ''} {status?.replace(/_/g,' ')}</p>
          </div>

          <div className="flex gap-1 bg-brand-dark3 p-1 rounded-lg mb-5 w-fit overflow-x-auto scrollbar-hide">
            {['pending_review','active','rejected','suspended'].map(s => (
              <button key={s} onClick={() => { setStatus(s); setPage(1); }}
                className={`text-xs px-3 py-1.5 rounded whitespace-nowrap transition-colors capitalize ${status===s?'bg-brand-dark2 text-[#E6EDF3] font-semibold':'text-muted hover:text-[#E6EDF3]'}`}>
                {s.replace(/_/g,' ')}
              </button>
            ))}
          </div>

          {loading ? <PageSpinner/> : products.length === 0 ? (
            <div className="card text-center py-16">
              <Package size={48} className="text-muted mx-auto mb-3 opacity-40"/>
              <p className="text-[#E6EDF3] font-semibold">No products in this queue</p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {products.map(p => (
                  <div key={p._id} className="card flex items-center gap-4 flex-wrap">
                    <div className="w-14 h-14 bg-brand-dark3 rounded-lg overflow-hidden shrink-0">
                      {p.media?.images?.[0]?.url
                        ? <img src={p.media.images[0].url} alt="" className="w-full h-full object-cover"/>
                        : <Package size={20} className="m-auto text-muted mt-4"/>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#E6EDF3] truncate">{p.title?.en}</p>
                      <p className="text-xs text-muted">{p.supplier?.profile?.company} · {p.category?.l1?.name?.en}</p>
                      <p className="text-xs text-blue-400 font-mono mt-0.5">HS: {p.hsCode}</p>
                    </div>
                    <span className="font-semibold text-brand-gold shrink-0">{formatCurrency(p.pricing?.basePrice,'USD')}</span>
                    {status === 'pending_review' && (
                      <div className="flex gap-2 shrink-0">
                        <button onClick={() => decide(p._id, 'active')} className="btn-sm px-3 py-1.5 bg-teal-700 hover:bg-teal-800 text-white rounded-lg flex items-center gap-1 text-xs transition-colors">
                          <CheckCircle size={13}/> Approve
                        </button>
                        <button onClick={() => decide(p._id, 'rejected')} className="btn-sm px-3 py-1.5 border border-brand-red text-brand-red hover:bg-brand-red/10 rounded-lg flex items-center gap-1 text-xs transition-colors">
                          <XCircle size={13}/> Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <Pagination page={page} pages={pages} onPageChange={setPage}/>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
