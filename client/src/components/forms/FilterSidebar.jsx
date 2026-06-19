import { useState } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { clsx } from 'clsx';
import CategoryTree from '../category/CategoryTree';

const COUNTRIES  = [['🇨🇳','CN','China'],['🇧🇩','BD','Bangladesh'],['🇻🇳','VN','Vietnam'],['🇮🇳','IN','India'],['🇰🇷','KR','South Korea'],['🇯🇵','JP','Japan'],['🇦🇪','AE','UAE'],['🇩🇪','DE','Germany'],['🇺🇸','US','USA']];
const INCOTERMS  = ['FOB','CIF','EXW','DDP','CNF','DAP','FAS'];
const TIERS      = [['gold','🏅 Gold Supplier'],['verified','✅ Verified'],['trade_assurance','🛡️ Trade Assurance'],['basic','Basic']];
const MOQ_OPTS   = [[1,'Any'],[10,'≤ 10'],[50,'≤ 50'],[100,'≤ 100'],[500,'≤ 500'],[1000,'≤ 1,000']];
const SORT_OPTS  = [['createdAt,desc','Newest First'],['stats.orders,desc','Most Ordered'],['pricing.basePrice,asc','Price: Low → High'],['pricing.basePrice,desc','Price: High → Low'],['stats.views,desc','Most Viewed']];

function Section({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-border">
      <button onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 text-xs font-bold text-muted uppercase tracking-wider hover:text-[#E6EDF3] transition-colors">
        {title}
        <ChevronDown size={13} className={clsx('transition-transform', open && 'rotate-180')}/>
      </button>
      {open && <div className="px-4 pb-4">{children}</div>}
    </div>
  );
}

export default function FilterSidebar({ filters, onChange, onClear, activeCategory }) {
  const active = Object.entries(filters).filter(([k,v]) => v && k !== 'sort' && k !== 'order').length;

  const set = (key, val) => onChange({ ...filters, [key]: val });
  const toggle = (key, val) => set(key, filters[key] === val ? '' : val);

  return (
    <aside className="bg-brand-dark2 border border-border rounded-xl overflow-hidden sticky top-[70px]">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <span className="text-sm font-semibold text-[#E6EDF3]">
          Filters {active > 0 && <span className="ml-1 bg-brand-red text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">{active}</span>}
        </span>
        {active > 0 && (
          <button onClick={onClear} className="text-xs text-brand-red hover:text-red-400 flex items-center gap-1 transition-colors">
            <X size={11}/> Clear all
          </button>
        )}
      </div>

      {/* Sort */}
      <Section title="Sort By">
        <select
          value={`${filters.sort || 'createdAt'},${filters.order || 'desc'}`}
          onChange={e => { const [s,o] = e.target.value.split(','); onChange({ ...filters, sort:s, order:o }); }}
          className="input text-xs py-2">
          {SORT_OPTS.map(([v,l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </Section>

      {/* Category */}
      <Section title="Category">
        <div className="max-h-72 overflow-y-auto scrollbar-hide -mx-1">
          <CategoryTree activeSlug={activeCategory} onSelect={slug => set('category', slug)}/>
        </div>
      </Section>

      {/* Price Range */}
      <Section title="Price Range (USD)">
        <div className="flex gap-2">
          <input type="number" placeholder="Min" value={filters.minPrice || ''}
            onChange={e => set('minPrice', e.target.value)}
            className="input text-xs py-2 w-0 flex-1"/>
          <input type="number" placeholder="Max" value={filters.maxPrice || ''}
            onChange={e => set('maxPrice', e.target.value)}
            className="input text-xs py-2 w-0 flex-1"/>
        </div>
      </Section>

      {/* MOQ */}
      <Section title="Min. Order Qty">
        <div className="flex flex-wrap gap-1.5">
          {MOQ_OPTS.map(([val, label]) => (
            <button key={val} onClick={() => toggle('moq', val === 1 ? '' : String(val))}
              className={clsx('text-xs px-2.5 py-1 rounded border transition-colors',
                (val === 1 ? !filters.moq : filters.moq === String(val))
                  ? 'border-brand-gold bg-brand-gold/10 text-brand-gold'
                  : 'border-border text-muted hover:text-[#E6EDF3] hover:border-muted')}>
              {label}
            </button>
          ))}
        </div>
      </Section>

      {/* Country of Origin */}
      <Section title="Supplier Country">
        <div className="space-y-1.5">
          {COUNTRIES.map(([flag, code, name]) => (
            <label key={code} className="flex items-center gap-2 cursor-pointer group">
              <input type="checkbox" checked={filters.country === code}
                onChange={() => toggle('country', code)}
                className="w-3.5 h-3.5 accent-brand-gold"/>
              <span className="text-sm">{flag}</span>
              <span className={clsx('text-xs transition-colors', filters.country === code ? 'text-brand-gold' : 'text-muted group-hover:text-[#E6EDF3]')}>
                {name}
              </span>
            </label>
          ))}
        </div>
      </Section>

      {/* Incoterms */}
      <Section title="Incoterms" defaultOpen={false}>
        <div className="flex flex-wrap gap-1.5">
          {INCOTERMS.map(inc => (
            <button key={inc} onClick={() => toggle('incoterms', inc)}
              className={clsx('text-xs px-2.5 py-1 rounded border transition-colors',
                filters.incoterms === inc
                  ? 'border-brand-gold bg-brand-gold/10 text-brand-gold'
                  : 'border-border text-muted hover:text-[#E6EDF3]')}>
              {inc}
            </button>
          ))}
        </div>
      </Section>

      {/* Supplier Tier */}
      <Section title="Supplier Type" defaultOpen={false}>
        <div className="space-y-1.5">
          {TIERS.map(([val, label]) => (
            <label key={val} className="flex items-center gap-2 cursor-pointer group">
              <input type="checkbox" checked={filters.supplierTier === val}
                onChange={() => toggle('supplierTier', val)}
                className="w-3.5 h-3.5 accent-brand-gold"/>
              <span className={clsx('text-xs transition-colors',
                filters.supplierTier === val ? 'text-brand-gold' : 'text-muted group-hover:text-[#E6EDF3]')}>
                {label}
              </span>
            </label>
          ))}
        </div>
      </Section>

      {/* Trade Assurance */}
      <Section title="Trade Assurance" defaultOpen={false}>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={filters.tradeAssurance === 'true'}
            onChange={() => toggle('tradeAssurance', 'true')}
            className="w-3.5 h-3.5 accent-brand-gold"/>
          <span className="text-xs text-muted">🛡️ Trade Assured Only</span>
        </label>
      </Section>

      {/* HS Code */}
      <Section title="HS Code" defaultOpen={false}>
        <input type="text" placeholder="e.g. 851713" maxLength={6}
          value={filters.hsCode || ''}
          onChange={e => set('hsCode', e.target.value.replace(/\D/g,''))}
          className="input text-xs py-2 font-mono"/>
        <p className="text-[10px] text-muted mt-1">Enter 6-digit HS code to filter</p>
      </Section>
    </aside>
  );
}
