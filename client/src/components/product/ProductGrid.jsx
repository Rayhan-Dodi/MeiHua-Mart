import ProductCard from './ProductCard';
import { SkeletonGrid } from '../ui/Spinner';
import Pagination from '../ui/Pagination';
import { PackageSearch } from 'lucide-react';

export default function ProductGrid({ products, loading, total, page, pages, onPageChange }) {
  if (loading) return <SkeletonGrid count={12}/>;

  if (!products?.length) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <PackageSearch size={48} className="text-muted mb-4 opacity-40"/>
        <h3 className="text-base font-semibold text-[#E6EDF3] mb-1">No products found</h3>
        <p className="text-sm text-muted">Try adjusting your filters or search query</p>
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
        {products.map(p => <ProductCard key={p._id} product={p}/>)}
      </div>
      {pages > 1 && (
        <Pagination page={page} pages={pages} onPageChange={onPageChange}/>
      )}
    </div>
  );
}
