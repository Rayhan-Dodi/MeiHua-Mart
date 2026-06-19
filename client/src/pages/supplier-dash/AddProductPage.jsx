import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { productService } from '../../services/productService';
import ProductForm from '../../components/forms/ProductForm';
import DashboardSidebar from '../../components/layout/DashboardSidebar';
import toast from 'react-hot-toast';

export default function AddProductPage() {
  const navigate    = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (data) => {
    setLoading(true);
    try {
      const product = await productService.create(data);
      toast.success('Product listed successfully!');
      navigate(`/supplier-dash/products/${product._id}/edit`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create product');
    } finally {
      setLoading(false);
    }
  };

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
              <h1 className="text-xl font-bold text-[#E6EDF3]">Add New Product</h1>
              <p className="text-muted text-sm">Fill in product details, pricing and shipping information</p>
            </div>
          </div>
          <ProductForm onSubmit={handleSubmit} loading={loading}/>
        </div>
      </main>
    </div>
  );
}
