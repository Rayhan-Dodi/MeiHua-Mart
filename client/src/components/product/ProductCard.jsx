import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, MessageSquare, FileText, Star } from 'lucide-react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { clsx } from 'clsx';
import { selectCurrency } from '../../store/uiSlice';
import { formatCurrency } from '../../utils/formatCurrency';
import { useAuth } from '../../hooks/useAuth';
import Badge, { SupplierTierBadge } from '../ui/Badge';
import toast from 'react-hot-toast';

const CDN = import.meta.env.VITE_CDN_URL || '';

export default function ProductCard({ product }) {
  const { t }      = useTranslation();
  const currency   = useSelector(selectCurrency);
  const { isAuth } = useAuth();
  const navigate   = useNavigate();
  const [fav, setFav] = useState(false);

  if (!product) return null;

  const { title, pricing, shipping, media, supplier, stats, tradeAssurance, slug, hsCode, brand, countryOrigin } = product;
  const imgUrl = media?.images?.[0]?.url || `${CDN}/placeholder-product.webp`;
  const displayTitle = title?.en || title?.bn || title?.zh || 'Product';

  const handleRFQ = (e) => {
    e.preventDefault();
    if (!isAuth) { navigate('/login?redirect=/buyer/rfqs/create'); return; }
    navigate(`/buyer/rfqs/create?product=${product._id}`);
  };

  const handleFav = (e) => {
    e.preventDefault();
    if (!isAuth) { toast.error('Please login to save products'); return; }
    setFav(!fav);
    toast.success(fav ? 'Removed from saved' : 'Saved to favourites');
  };

  return (
    <Link to={`/p/${slug || product._id}`}
      className="card-hover flex flex-col group overflow-hidden relative">

      {/* Image */}
      <div className="relative h-40 bg-brand-dark3 flex items-center justify-center overflow-hidden">
        <img
          src={imgUrl}
          alt={displayTitle}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={e => { e.target.src = `${CDN}/placeholder-product.webp`; }}
          loading="lazy"
        />

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {supplier?.supplierProfile?.tier === 'gold'           && <Badge variant="gold">Gold Supplier</Badge>}
          {supplier?.supplierProfile?.tier === 'trade_assurance' || tradeAssurance?.enabled
            ? <Badge variant="ta">Trade Assured</Badge> : null}
          {supplier?.supplierProfile?.tier === 'verified'       && <Badge variant="verified">Verified</Badge>}
        </div>

        {/* Fav button */}
        <button onClick={handleFav}
          className="absolute top-2 right-2 w-7 h-7 bg-black/50 rounded-full flex items-center justify-center text-muted hover:text-red-400 transition-colors">
          <Heart size={13} fill={fav ? '#ef4444' : 'none'} className={fav ? 'text-red-400' : ''}/>
        </button>
      </div>

      {/* Body */}
      <div className="flex flex-col flex-1 p-3">
        {/* Category path */}
        <p className="text-[9px] text-muted mb-1 truncate">{product.category?.path || ''}</p>

        {/* Title */}
        <h3 className="text-sm font-semibold text-[#E6EDF3] leading-snug mb-2 line-clamp-2 flex-1">
          {displayTitle}
        </h3>

        {/* Price */}
        <div className="mb-1">
          <span className="text-lg font-extrabold text-brand-gold">
            {formatCurrency(pricing?.basePrice, 'USD')}
          </span>
          <span className="text-[10px] text-muted ml-1">{t('product.unitPrice')}</span>
        </div>
        {pricing?.tiers?.length > 0 && (
          <p className="text-[10px] text-muted mb-1">
            {formatCurrency(pricing.tiers[pricing.tiers.length-1].price, 'USD')} for {pricing.tiers[pricing.tiers.length-1].minQty}+
          </p>
        )}

        {/* Meta chips */}
        <div className="flex flex-wrap gap-1 mb-2">
          <span className="text-[9px] bg-brand-dark3 px-1.5 py-0.5 rounded text-muted">
            MOQ: {pricing?.moq?.toLocaleString()}
          </span>
          {hsCode && (
            <span className="text-[9px] bg-blue-900/20 text-blue-400 px-1.5 py-0.5 rounded">
              HS: {hsCode}
            </span>
          )}
          {shipping?.incoterms && (
            <span className="text-[9px] bg-teal-900/20 text-teal-400 px-1.5 py-0.5 rounded">
              {shipping.incoterms}
            </span>
          )}
        </div>

        {/* Supplier */}
        <div className="flex items-center gap-1.5 pt-2 border-t border-brand-dark3 mb-2">
          <span className="text-xs">{countryOrigin === 'CN' ? '🇨🇳' : countryOrigin === 'BD' ? '🇧🇩' : countryOrigin === 'IN' ? '🇮🇳' : '🌍'}</span>
          <span className="text-[10px] text-muted flex-1 truncate">
            {supplier?.profile?.company || 'Supplier'}
          </span>
          {stats?.orders > 0 && (
            <span className="text-[9px] text-muted flex items-center gap-0.5">
              <Star size={9} fill="#F0B429" className="text-brand-gold"/> {stats.orders}
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-1.5">
          <button onClick={handleRFQ}
            className="flex-1 btn-primary btn-sm text-[11px] flex items-center justify-center gap-1">
            <FileText size={11}/> {t('product.sendRFQ')}
          </button>
          <Link to={`/buyer/messages?supplier=${supplier?._id}&product=${product._id}`}
            onClick={e => { e.preventDefault(); if (!isAuth){ navigate('/login'); } else navigate(`/buyer/messages?supplier=${supplier?._id}&product=${product._id}`); }}
            className="btn-ghost btn-sm px-2.5 flex items-center gap-1 text-[11px]">
            <MessageSquare size={11}/>
          </Link>
        </div>
      </div>
    </Link>
  );
}
