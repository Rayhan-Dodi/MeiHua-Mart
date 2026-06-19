import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { productService } from '../../services/productService';
import ProductForm from '../../components/forms/ProductForm';
import DashboardSidebar from '../../components/layout/DashboardSidebar';
import { PageSpinner } from '../../components/ui/Spinner';
import toast from 'react-hot-toast';

export default function EditProductPage() {
  const { id }      = useParams();
  const navigate    = useNavigate();
  const [product,  setProduct]  = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);

  useEffect(() => {
    productService.getProduct(id)
      .then(setProduct)
      .catch(() => toast.error('Product not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (data) => {
    setSaving(true);
    try {
      await productService.update(id, data);
      toast.success('Product updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="flex min-h-[calc(100vh-56px)]">
      <DashboardSidebar/>
      <main className="flex-1"><PageSpinner/></main>
    </div>
  );

  return (
    <div className="flex min-h-[calc(100vh-56px)]">
      <DashboardSidebar/>
      <main className="flex-1 p-6 bg-brand-dark overflow-auto">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <Link to="/supplier-dash/products" className="text-muted hover:text-[#E6EDF3] transition-colors">
              <ArrowLeft size={18}/>
            </Link>
            <div>
              <h1 className="text-xl font-bold text-[#E6EDF3]">Edit Product</h1>
              <p className="text-muted text-sm truncate max-w-sm">{product?.title?.en}</p>
            </div>
            <Link to={`/p/${product?.slug || id}`} className="ml-auto btn-ghost btn-sm text-xs">
              Preview →
            </Link>
          </div>
          {product && <ProductForm defaultValues={product} onSubmit={handleSubmit} loading={saving}/>}
        </div>
      </main>
    </div>
  );
}
