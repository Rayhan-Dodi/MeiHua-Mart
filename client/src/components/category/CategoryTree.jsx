import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';
import { categoryService } from '../../services/productService';

// ── Static 15 mega-categories (icons + slugs) ─────────────────────────────────
const MEGA = [
  { icon:'⚡', label:'Electronics',              slug:'electronics' },
  { icon:'🏠', label:'Home & Living',             slug:'home-living' },
  { icon:'👗', label:'Apparel & Fashion',          slug:'apparel-fashion' },
  { icon:'💄', label:'Beauty & Personal Care',     slug:'beauty-personal-care' },
  { icon:'⚙️', label:'Industrial Machinery',       slug:'industrial-machinery' },
  { icon:'🚗', label:'Vehicle Parts',              slug:'vehicle-parts' },
  { icon:'🏗️', label:'Construction Materials',     slug:'construction-materials' },
  { icon:'🏥', label:'Medical Equipment',          slug:'medical-equipment' },
  { icon:'🌾', label:'Agriculture & Food',         slug:'agriculture-food' },
  { icon:'📦', label:'Packaging & Printing',       slug:'packaging-printing' },
  { icon:'🧪', label:'Chemicals & Raw Materials',  slug:'chemicals-raw-materials' },
  { icon:'☀️', label:'Renewable Energy',           slug:'renewable-energy' },
  { icon:'🔒', label:'Security & Surveillance',    slug:'security-surveillance' },
  { icon:'🚚', label:'Logistics & Warehousing',    slug:'logistics-warehousing' },
  { icon:'💼', label:'Business Services',          slug:'business-services' },
];

export default function CategoryTree({ activeSlug, onSelect }) {
  const navigate      = useNavigate();
  const [params]      = useSearchParams();
  const [tree, setTree]       = useState([]);
  const [expanded, setExpanded] = useState({});
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    categoryService.getAll().then(cats => {
      setTree(cats);
      setLoading(false);
      // Auto-expand active category
      if (activeSlug) {
        const active = cats.find(c => c.slug === activeSlug);
        if (active) setExpanded(prev => ({ ...prev, [active._id]: true }));
      }
    }).catch(() => setLoading(false));
  }, [activeSlug]);

  const toggle = (id) => setExpanded(prev => ({ ...prev, [id]: !prev[id] }));

  const handleSelect = (slug) => {
    if (onSelect) onSelect(slug);
    else navigate(`/c/${slug}`);
  };

  if (loading) {
    return (
      <div className="space-y-2 p-2">
        {MEGA.map(c => (
          <div key={c.slug} className="skeleton h-8 w-full rounded-lg"/>
        ))}
      </div>
    );
  }

  // Merge static icons with API tree
  const enriched = tree.length
    ? tree.map(cat => ({ ...cat, icon: MEGA.find(m => m.slug === cat.slug)?.icon || '📦' }))
    : MEGA.map(m => ({ slug: m.slug, name: { en: m.label }, icon: m.icon, children: [], _id: m.slug }));

  return (
    <nav className="text-sm">
      {enriched.map(cat => (
        <CatItem
          key={cat._id || cat.slug}
          cat={cat}
          level={0}
          active={activeSlug}
          expanded={expanded}
          onToggle={toggle}
          onSelect={handleSelect}
        />
      ))}
    </nav>
  );
}

function CatItem({ cat, level, active, expanded, onToggle, onSelect }) {
  const hasChildren = cat.children?.length > 0;
  const isOpen      = expanded[cat._id];
  const isActive    = active === cat.slug;
  const name        = cat.name?.en || cat.name || cat.label || '';

  return (
    <div>
      <button
        onClick={() => {
          if (hasChildren) onToggle(cat._id);
          else onSelect(cat.slug);
        }}
        className={clsx(
          'w-full flex items-center gap-2 px-3 py-2 text-left transition-colors rounded-lg',
          level === 0 ? 'font-medium' : level === 1 ? 'font-normal' : 'font-light text-xs',
          isActive
            ? 'bg-brand-gold/10 text-brand-gold'
            : 'text-muted hover:text-[#E6EDF3] hover:bg-brand-dark3',
        )}
        style={{ paddingLeft: `${12 + level * 14}px` }}
      >
        {level === 0 && cat.icon && (
          <span className="text-base w-5 text-center shrink-0">{cat.icon}</span>
        )}
        {level > 0 && (
          <span className={clsx('w-1.5 h-1.5 rounded-full shrink-0 mt-0.5',
            isActive ? 'bg-brand-gold' : 'bg-border')}/>
        )}

        <span className="flex-1 truncate">{name}</span>

        {cat.productCount > 0 && (
          <span className="text-[9px] bg-brand-dark3 border border-border text-muted px-1.5 py-0.5 rounded shrink-0">
            {cat.productCount > 999 ? `${(cat.productCount/1000).toFixed(1)}k` : cat.productCount}
          </span>
        )}

        {hasChildren && (
          <ChevronRight size={12} className={clsx('shrink-0 transition-transform text-muted', isOpen && 'rotate-90')}/>
        )}
      </button>

      {/* Children */}
      {hasChildren && isOpen && (
        <div>
          {cat.children.map(child => (
            <CatItem
              key={child._id || child.slug}
              cat={child}
              level={level + 1}
              active={active}
              expanded={expanded}
              onToggle={onToggle}
              onSelect={onSelect}
            />
          ))}
        </div>
      )}
    </div>
  );
}
