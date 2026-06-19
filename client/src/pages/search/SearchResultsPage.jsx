import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { fetchProducts, selectProducts, selectProductMeta, selectListLoading, setFilters, clearFilters, selectFilters } from '../../store/productSlice';
import FilterSidebar from '../../components/forms/FilterSidebar';
import ProductGrid from '../../components/product/ProductGrid';
import { searchService } from '../../services/productService';
import { supplierService } from '../../services/orderService';
import { SkeletonCard } from '../../components/ui/Spinner';
import { SupplierTierBadge } from '../../components/ui/Badge';

export default function SearchResultsPage() {
  const [params, setParams]     = useSearchParams();
  const dispatch                = useDispatch();
  const products                = useSelector(selectProducts);
  const meta                    = useSelector(selectProductMeta);
  const loading                 = useSelector(selectListLoading);
  const filters                 = useSelector(selectFilters);
  const [suppliers, setSuppliers] = useState([]);
  const [activeType, setType]   = useState('products');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const q = params.get('q') || '';

  useEffect(() => {
    dispatch(fetchProducts({ ...filters, q, page: params.get('page') || 1 }));
    if (q) {
      supplierService.getAll({ search: q, limit: 4 })
        .then(r => setSuppliers(r.data || [])).catch(() => {});
    }
  }, [q, filters, params.get('page')]);

  const handleFilter = useCallback((f) => {
    dispatch(setFilters(f));
    setParams(prev => { const n = new URLSearchParams(prev); n.delete('page'); return n; });
  }, [dispatch]);

  const handlePage = (page) => {
    setParams(prev => { const n = new URLSearchParams(prev); n.set('page', page); return n; });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen">
      {/* Search header */}
      <div className="bg-brand-dark2 border-b border-border px-4 py-4">
        <div className="container">
          <div className="flex items-center gap-3 mb-3 flex-wrap">
            <Search size={16} className="text-muted"/>
            <span className="text-sm text-muted">Results for</span>
            <span className="font-bold text-[#E6EDF3]">"{q}"</span>
            {!loading && <span className="text-sm text-muted">— {meta.total.toLocaleString()} products</span>}
          </div>
          {/* Type tabs */}
          <div className="tabs w-fit">
            {[['products',`Products (${meta.total})`],['suppliers',`Suppliers (${suppliers.length})`]].map(([v,l]) => (
              <button key={v} onClick={() => setType(v)} className={activeType===v?'tab-active':'tab'}>{l}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="container py-6">
        {/* Supplier results */}
        {activeType === 'suppliers' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {suppliers.length === 0 && <p className="text-muted col-span-4 py-12 text-center">No suppliers found for "{q}"</p>}
            {suppliers.map(s => (
              <Link key={s._id} to={`/supplier/${s.user?._id || s._id}`} className="card-hover">
                <div className="w-12 h-12 bg-brand-red rounded-xl flex items-center justify-center text-white font-black text-xl mb-3">
                  {s.company?.name?.[0]}
                </div>
                <h3 className="font-semibold text-[#E6EDF3] text-sm mb-1">{s.company?.name}</h3>
                <p className="text-xs text-muted mb-2">{s.company?.country}</p>
                <SupplierTierBadge tier={s.tier}/>
                <div className="flex gap-3 mt-3 text-xs text-muted">
                  <span>⭐ {s.performance?.avgRating?.toFixed(1) || '—'}</span>
                  <span>📦 {s.performance?.totalOrders || 0} orders</span>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Product results */}
        {activeType === 'products' && (
          <div className="flex gap-6">
            <div className="hidden lg:block w-64 shrink-0">
              <FilterSidebar filters={filters} onChange={handleFilter} onClear={() => dispatch(clearFilters())}/>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <p className="text-sm text-muted">{meta.total.toLocaleString()} results for <strong className="text-[#E6EDF3]">"{q}"</strong></p>
                <button onClick={() => setSidebarOpen(true)} className="lg:hidden btn-ghost btn-sm flex items-center gap-2">
                  <SlidersHorizontal size={14}/> Filters
                </button>
              </div>
              <ProductGrid products={products} loading={loading} total={meta.total} page={meta.page} pages={meta.pages} onPageChange={handlePage}/>
            </div>
          </div>
        )}
      </div>

      {/* Mobile filter drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setSidebarOpen(false)}/>
          <div className="absolute right-0 top-0 bottom-0 w-80 bg-brand-dark overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <span className="font-semibold text-[#E6EDF3]">Filters</span>
              <button onClick={() => setSidebarOpen(false)}><X size={18} className="text-muted"/></button>
            </div>
            <FilterSidebar filters={filters} onChange={f => { handleFilter(f); setSidebarOpen(false); }} onClear={() => { dispatch(clearFilters()); setSidebarOpen(false); }}/>
          </div>
        </div>
      )}
    </div>
  );
}
