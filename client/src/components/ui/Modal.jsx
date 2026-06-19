import { useEffect } from 'react';
import { X } from 'lucide-react';
import { clsx } from 'clsx';

export default function Modal({ open, onClose, title, children, size = 'md' }) {
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden';
    else      document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  if (!open) return null;

  const sizes = { sm:'max-w-sm', md:'max-w-lg', lg:'max-w-2xl', xl:'max-w-4xl', full:'max-w-[95vw]' };

  return (
    <div className="fixed inset-0 z-[200] flex items-start justify-center p-4 pt-16 overflow-y-auto"
      onClick={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose}/>
      <div className={clsx('relative bg-brand-dark2 border border-border rounded-xl w-full shadow-2xl animate-slide-up', sizes[size])}>
        {/* Header */}
        {title && (
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <h2 className="font-semibold text-[#E6EDF3] text-base">{title}</h2>
            <button onClick={onClose} className="text-muted hover:text-[#E6EDF3] transition-colors p-1">
              <X size={18}/>
            </button>
          </div>
        )}
        {!title && (
          <button onClick={onClose} className="absolute top-3 right-3 text-muted hover:text-[#E6EDF3] z-10 transition-colors bg-brand-dark3 rounded-full p-1">
            <X size={16}/>
          </button>
        )}
        {/* Body */}
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}
