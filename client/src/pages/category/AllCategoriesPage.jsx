import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { categoryService } from '../../services/productService';
import { SkeletonGrid } from '../../components/ui/Spinner';

const MEGA = [
  { icon:'⚡', label:'Electronics',             slug:'electronics',            count:'14.2k+', color:'#F0B429' },
  { icon:'🏠', label:'Home & Living',            slug:'home-living',            count:'8.7k+',  color:'#378ADD' },
  { icon:'👗', label:'Apparel & Fashion',         slug:'apparel-fashion',        count:'11.3k+', color:'#D42B2B' },
  { icon:'💄', label:'Beauty & Personal Care',    slug:'beauty-personal-care',   count:'5.8k+',  color:'#EC4899' },
  { icon:'⚙️', label:'Industrial Machinery',      slug:'industrial-machinery',   count:'6.1k+',  color:'#8B949E' },
  { icon:'🚗', label:'Vehicle Parts',             slug:'vehicle-parts',          count:'4.5k+',  color:'#7F77DD' },
  { icon:'🏗️', label:'Construction Materials',    slug:'construction-materials', count:'5.2k+',  color:'#6B7280' },
  { icon:'🏥', label:'Medical Equipment',         slug:'medical-equipment',      count:'2.9k+',  color:'#1DB884' },
  { icon:'🌾', label:'Agriculture & Food',        slug:'agriculture-food',       count:'4.2k+',  color:'#2EA043' },
  { icon:'📦', label:'Packaging & Printing',      slug:'packaging-printing',     count:'3.1k+',  color:'#F59E0B' },
  { icon:'🧪', label:'Chemicals & Raw Materials', slug:'chemicals-raw-materials',count:'4.8k+',  color:'#A78BFA' },
  { icon:'☀️', label:'Renewable Energy',          slug:'renewable-energy',       count:'2.4k+',  color:'#FCD34D' },
  { icon:'🔒', label:'Security & Surveillance',   slug:'security-surveillance',  count:'2.1k+',  color:'#60A5FA' },
  { icon:'🚚', label:'Logistics & Warehousing',   slug:'logistics-warehousing',  count:'1.8k+',  color:'#34D399' },
  { icon:'💼', label:'Business Services',         slug:'business-services',      count:'1.2k+',  color:'#94A3B8' },
];

export default function AllCategoriesPage() {
  const { t } = useTranslation();
  const [tree, setTree]     = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    categoryService.getAll()
      .then(cats => setTree(cats))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="section container">
      {/* Header */}
      <div className="mb-8">
        <p className="text-sm text-muted mb-1">MeiHua Mart 美华</p>
        <h1 className="text-3xl font-bold text-[#E6EDF3]">All Categories</h1>
        <p className="text-muted mt-2">Browse 15 mega-categories with 100,000+ products from verified suppliers worldwide</p>
      </div>

      {/* Mega category grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-12">
        {MEGA.map(cat => (
          <Link key={cat.slug} to={`/c/${cat.slug}`}
            className="card-hover text-center group cursor-pointer">
            <div className="text-4xl mb-3 group-hover:scale-110 transition-transform duration-200">
              {cat.icon}
            </div>
            <h3 className="text-sm font-semibold text-[#E6EDF3] mb-1 leading-tight">
              {cat.label}
            </h3>
            <p className="text-[10px] text-muted">{cat.count} products</p>
          </Link>
        ))}
      </div>

      {/* Deep category tree from API */}
      {!loading && tree.length > 0 && (
        <div>
          <h2 className="text-xl font-bold text-[#E6EDF3] mb-6">Browse Deep Categories</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tree.map(l1 => (
              <div key={l1._id} className="card">
                <div className="flex items-center gap-2 mb-4 pb-3 border-b border-border">
                  <span className="text-xl">{MEGA.find(m => m.slug === l1.slug)?.icon || '📦'}</span>
                  <Link to={`/c/${l1.slug}`} className="font-bold text-[#E6EDF3] hover:text-brand-gold transition-colors">
                    {l1.name?.en}
                  </Link>
                  {l1.productCount > 0 && (
                    <span className="ml-auto text-[10px] text-muted bg-brand-dark3 px-2 py-0.5 rounded">
                      {l1.productCount.toLocaleString()}
                    </span>
                  )}
                </div>
                <div className="space-y-1">
                  {l1.children?.slice(0, 6).map(l2 => (
                    <div key={l2._id}>
                      <Link to={`/c/${l1.slug}/${l2.slug}`}
                        className="flex items-center justify-between py-1 text-sm text-muted hover:text-brand-gold transition-colors group">
                        <span className="group-hover:translate-x-0.5 transition-transform">{l2.name?.en}</span>
                        {l2.children?.length > 0 && (
                          <span className="text-[10px] text-border">{l2.children.length} types</span>
                        )}
                      </Link>
                    </div>
                  ))}
                  {l1.children?.length > 6 && (
                    <Link to={`/c/${l1.slug}`} className="text-xs text-brand-gold hover:text-yellow-400 mt-1 block transition-colors">
                      +{l1.children.length - 6} more sub-categories →
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {loading && <SkeletonGrid count={15}/>}
    </div>
  );
}
