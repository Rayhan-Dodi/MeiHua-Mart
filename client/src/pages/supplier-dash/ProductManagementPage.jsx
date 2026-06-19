import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Edit, Trash2, Eye, BarChart2, Package } from 'lucide-react';
import { productService } from '../../services/productService';
import DashboardSidebar from '../../components/layout/DashboardSidebar';
import Pagination from '../../components/ui/Pagination';
import { formatCurrency } from '../../utils/formatCurrency';
import { PageSpinner } from '../../components/ui/Spinner';
import Badge from '../../components/ui/Badge';
import toast from 'react-hot-toast';

const STATUS_VARIANTS = { active:'active', draft:'default', pending_review:'pending', rejected:'rejected', suspended:'rejected' };

export default function ProductManagementPage() {
  const [products, setProducts] = useState([]);
  const [total,    setTotal]    = useState(0);
  const [pages,    setPages]    = useState(1);
  const [page,     setPage]     = useState(1);
  const [search,   setSearch]   = useState('');
  const [status,   setStatus]   = useState('');
  const [loading,  setLoading]  = useState(true);

  const load = () => {
    setLoading(true);
    productService.getBySupplier('me', { page, limit: 20, status: status || undefined })
      .then(r => { setProducts(r.data || []); setTotal(r.meta?.total || 0); setPages(r.meta?.pages || 1); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [page, status]);

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Remove "${title}" from listings?`)) return;
    try {
      await productService.delete(id);
      toast.success('Product removed.');
      load();
    } catch { toast.error('Failed to remove product'); }
  };

  const filtered = search
    ? products.filter(p => (p.title?.en || '').toLowerCase().includes(search.toLowerCase()))
    : products;

  return (
    <div className="flex min-h-[calc(100vh-56px)]">
      <DashboardSidebar/>
      <main className="flex-1 p-6 bg-brand-dark overflow-auto">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
            <div>
              <h1 className="text-xl font-bold text-[#E6EDF3]">My Products</h1>
              <p className="text-muted text-sm">{total} product{total !== 1 ? 's' : ''} listed</p>
            </div>
            <Link to="/supplier-dash/products/add" className="btn-primary flex items-center gap-2">
              <Plus size={15}/> Add Product
            </Link>
          </div>

          {/* Filters */}
          <div className="flex gap-3 mb-5 flex-wrap">
            <div className="relative flex-1 min-w-[200px]">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"/>
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search products…" className="input pl-9 py-2 text-sm w-full"/>
            </div>
            <div className="flex gap-1 bg-brand-dark3 p-1 rounded-lg">
              {['','active','draft','pending_review','rejected'].map(s => (
                <button key={s} onClick={() => { setStatus(s); setPage(1); }}
                  className={`text-xs px-3 py-1.5 rounded whitespace-nowrap transition-colors capitalize ${status===s?'bg-brand-dark2 text-[#E6EDF3] font-semibold':'text-muted hover:text-[#E6EDF3]'}`}>
                  {s || 'All'}
                </button>
              ))}
            </div>
          </div>

          {/* Grid */}
          {loading ? <PageSpinner/> : filtered.length === 0 ? (
            <div className="card text-center py-20">
              <Package size={48} className="text-muted mx-auto mb-3 opacity-40"/>
              <p className="text-[#E6EDF3] font-semibold mb-1">No products yet</p>
              <p className="text-muted text-sm mb-4">Add your first product to start selling on MeiHua Mart</p>
              <Link to="/supplier-dash/products/add" className="btn-primary btn-sm inline-flex items-center gap-1.5"><Plus size={13}/> Add Product</Link>
            </div>
          ) : (
            <>
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Product</th><th>Price</th><th>MOQ</th><th>Status</th><th>Views</th><th>Orders</th><th>Actions</th></tr></thead>
                  <tbody>
                    {filtered.map(p => (
                      <tr key={p._id}>
                        <td>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-brand-dark3 rounded-lg overflow-hidden shrink-0">
                              {p.media?.images?.[0]?.url
                                ? <img src={p.media.images[0].url} alt="" className="w-full h-full object-cover"/>
                                : <Package size={16} className="m-auto text-muted mt-2.5"/>}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-[#E6EDF3] truncate max-w-[200px]">{p.title?.en}</p>
                              <p className="text-xs text-muted font-mono">{p.hsCode}</p>
                            </div>
                          </div>
                        </td>
                        <td><span className="font-semibold text-brand-gold">{formatCurrency(p.pricing?.basePrice,'USD')}</span></td>
                        <td><span className="text-sm">{p.pricing?.moq?.toLocaleString()}</span></td>
                        <td><Badge variant={STATUS_VARIANTS[p.status] || 'default'}>{p.status}</Badge></td>
                        <td><span className="text-sm text-muted">{p.stats?.views?.toLocaleString() || 0}</span></td>
                        <td><span className="text-sm text-muted">{p.stats?.orders?.toLocaleString() || 0}</span></td>
                        <td>
                          <div className="flex items-center gap-1">
                            <Link to={`/p/${p.slug || p._id}`} className="p-1.5 text-muted hover:text-brand-gold transition-colors" title="View"><Eye size={14}/></Link>
                            <Link to={`/supplier-dash/products/${p._id}/edit`} className="p-1.5 text-muted hover:text-blue-400 transition-colors" title="Edit"><Edit size={14}/></Link>
                            <button onClick={() => handleDelete(p._id, p.title?.en)} className="p-1.5 text-muted hover:text-brand-red transition-colors" title="Remove"><Trash2 size={14}/></button>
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
    </div>
  );
}
