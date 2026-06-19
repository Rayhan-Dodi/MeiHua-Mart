import { useState, useEffect, useCallback } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { SlidersHorizontal, X } from 'lucide-react';
import { clsx } from 'clsx';
import { fetchProducts, selectProducts, selectProductMeta, selectListLoading, setFilters, clearFilters, selectFilters } from '../../store/productSlice';
import FilterSidebar from '../../components/forms/FilterSidebar';
import ProductGrid from '../../components/product/ProductGrid';
import { categoryService } from '../../services/productService';

export default function CategoryListingPage() {
  const { slug, l1, l2, l3, l4 } = useParams();
  const [params, setParams]       = useSearchParams();
  const dispatch  = useDispatch();
  const products  = useSelector(selectProducts);
  const meta      = useSelector(selectProductMeta);
  const loading   = useSelector(selectListLoading);
  const filters   = useSelector(selectFilters);
  const [category, setCategory]   = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const catSlug = l4 || l3 || l2 || l1 || slug;

  // Load category info
  useEffect(() => {
    if (catSlug) {
      categoryService.getOne(catSlug).then(setCategory).catch(() => {});
    }
  }, [catSlug]);

  // Load products whenever filters change
  useEffect(() => {
    dispatch(fetchProducts({
      ...filters,
      category: catSlug,
      page: params.get('page') || 1,
    }));
  }, [filters, catSlug, params.get('page')]);

  const handleFilterChange = useCallback((newFilters) => {
    dispatch(setFilters(newFilters));
    setParams(prev => { prev.delete('page'); return prev; });
  }, [dispatch]);

  const handleClearFilters = () => {
    dispatch(clearFilters());
    setParams({});
  };

  const handlePageChange = (page) => {
    setParams(prev => { prev.set('page', page); return prev; });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Breadcrumb
  const crumbs = [
    { label: 'Home', to: '/' },
    { label: 'Categories', to: '/categories' },
    ...(category?.ancestors?.map(a => ({ label: a.name?.en, to: `/c/${a.slug}` })) || []),
    ...(category ? [{ label: category.name?.en, to: null }] : []),
  ];

  return (
    <div className="min-h-screen">
      {/* Breadcrumb */}
      <div className="bg-brand-dark2 border-b border-border px-4 py-2.5">
        <div className="container flex items-center gap-1.5 text-xs text-muted flex-wrap">
          {crumbs.map((c, i) => (
            <span key={i} className="flex items-center gap-1.5">
              {i > 0 && <span className="text-border">›</span>}
              {c.to ? <Link to={c.to} className="hover:text-brand-gold transition-colors">{c.label}</Link>
                     : <span className="text-[#E6EDF3] font-medium">{c.label}</span>}
            </span>
          ))}
        </div>
      </div>

      {/* Sub-categories row */}
      {category?.children?.length > 0 && (
        <div className="bg-brand-dark border-b border-border overflow-x-auto scrollbar-hide">
          <div className="container flex gap-2 py-3">
            {category.children.map(child => (
              <Link key={child._id} to={`/c/${catSlug}/${child.slug}`}
                className="shrink-0 text-xs px-3 py-1.5 rounded-full border border-border text-muted hover:border-brand-gold hover:text-brand-gold transition-colors whitespace-nowrap">
                {child.name?.en}
                {child.productCount > 0 && <span className="ml-1 opacity-60">({child.productCount})</span>}
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="container py-6">
        {/* Page header */}
        <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#E6EDF3]">
              {category?.name?.en || 'Products'}
            </h1>
            {!loading && (
              <p className="text-sm text-muted mt-0.5">
                {meta.total.toLocaleString()} products found
              </p>
            )}
          </div>
          {/* Mobile filter toggle */}
          <button onClick={() => setSidebarOpen(true)}
            className="lg:hidden btn-ghost btn-sm flex items-center gap-2">
            <SlidersHorizontal size={14}/> Filters
          </button>
        </div>

        <div className="flex gap-6">
          {/* Desktop sidebar */}
          <div className="hidden lg:block w-64 shrink-0">
            <FilterSidebar
              filters={filters}
              onChange={handleFilterChange}
              onClear={handleClearFilters}
              activeCategory={catSlug}
            />
          </div>

          {/* Products */}
          <div className="flex-1 min-w-0">
            <ProductGrid
              products={products}
              loading={loading}
              total={meta.total}
              page={meta.page}
              pages={meta.pages}
              onPageChange={handlePageChange}
            />
          </div>
        </div>
      </div>

      {/* Mobile filter drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setSidebarOpen(false)}/>
          <div className="absolute right-0 top-0 bottom-0 w-80 bg-brand-dark overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <span className="font-semibold text-[#E6EDF3]">Filters</span>
              <button onClick={() => setSidebarOpen(false)} className="text-muted hover:text-[#E6EDF3]"><X size={18}/></button>
            </div>
            <FilterSidebar
              filters={filters}
              onChange={(f) => { handleFilterChange(f); setSidebarOpen(false); }}
              onClear={() => { handleClearFilters(); setSidebarOpen(false); }}
              activeCategory={catSlug}
            />
          </div>
        </div>
      )}
    </div>
  );
}
