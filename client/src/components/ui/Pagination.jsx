import { ChevronLeft, ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';

export default function Pagination({ page, pages, onPageChange }) {
  if (pages <= 1) return null;

  const range = [];
  const delta = 2;
  for (let i = Math.max(1, page - delta); i <= Math.min(pages, page + delta); i++) range.push(i);

  return (
    <div className="flex items-center justify-center gap-1.5 mt-8">
      <button onClick={() => onPageChange(page - 1)} disabled={page === 1}
        className="p-2 rounded-lg bg-brand-dark2 border border-border text-muted hover:text-[#E6EDF3] hover:border-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
        <ChevronLeft size={16}/>
      </button>

      {range[0] > 1 && (
        <>
          <PageBtn n={1} cur={page} onClick={onPageChange}/>
          {range[0] > 2 && <span className="text-muted text-sm px-1">…</span>}
        </>
      )}

      {range.map(n => <PageBtn key={n} n={n} cur={page} onClick={onPageChange}/>)}

      {range[range.length - 1] < pages && (
        <>
          {range[range.length - 1] < pages - 1 && <span className="text-muted text-sm px-1">…</span>}
          <PageBtn n={pages} cur={page} onClick={onPageChange}/>
        </>
      )}

      <button onClick={() => onPageChange(page + 1)} disabled={page === pages}
        className="p-2 rounded-lg bg-brand-dark2 border border-border text-muted hover:text-[#E6EDF3] hover:border-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
        <ChevronRight size={16}/>
      </button>
    </div>
  );
}

function PageBtn({ n, cur, onClick }) {
  return (
    <button onClick={() => onClick(n)}
      className={clsx('w-9 h-9 rounded-lg text-sm font-medium transition-colors border', n === cur
        ? 'bg-brand-gold/10 border-brand-gold text-brand-gold'
        : 'bg-brand-dark2 border-border text-muted hover:text-[#E6EDF3] hover:border-muted')}>
      {n}
    </button>
  );
}
