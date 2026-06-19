import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { Plus, X, Upload, Loader } from 'lucide-react';
import { uploadService } from '../../services/orderService';
import toast from 'react-hot-toast';

const INCOTERMS  = ['FOB','CIF','EXW','DDP','CNF','DAP','FAS'];
const CURRENCIES = ['USD','CNY','EUR','BDT','GBP','AED'];
const ORIGINS    = ['CN','BD','IN','VN','TH','MY','KR','JP','DE','US'];
const CERTS      = ['CE','FCC','RoHS','ISO 9001','ISO 14001','FDA','BSTI','SGS','BIS','UL'];

export default function ProductForm({ defaultValues = {}, onSubmit, loading }) {
  const [images,   setImages]   = useState(defaultValues.media?.images || []);
  const [imgLoading, setImgLoading] = useState(false);

  const { register, handleSubmit, control, watch, formState: { errors } } = useForm({
    defaultValues: {
      'title.en':          defaultValues.title?.en || '',
      'title.bn':          defaultValues.title?.bn || '',
      'title.zh':          defaultValues.title?.zh || '',
      'description.en':    defaultValues.description?.en || '',
      brand:               defaultValues.brand || '',
      hsCode:              defaultValues.hsCode || '',
      countryOrigin:       defaultValues.countryOrigin || 'CN',
      'pricing.basePrice': defaultValues.pricing?.basePrice || '',
      'pricing.currency':  defaultValues.pricing?.currency || 'USD',
      'pricing.moq':       defaultValues.pricing?.moq || 1,
      'shipping.incoterms':defaultValues.shipping?.incoterms || 'FOB',
      'shipping.originPort':defaultValues.shipping?.originPort || '',
      'shipping.leadTimeDays':defaultValues.shipping?.leadTimeDays || 30,
      'shipping.sampleAvailable':defaultValues.shipping?.sampleAvailable || false,
    },
  });

  const { fields: specFields, append: addSpec, remove: removeSpec } = useFieldArray({ control, name:'specifications' });
  const { fields: tierFields, append: addTier, remove: removeTier } = useFieldArray({ control, name:'pricing.tiers' });

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setImgLoading(true);
    try {
      const uploaded = await Promise.all(files.map(f => uploadService.productImage(f)));
      setImages(prev => [...prev, ...uploaded.map(u => ({ url: u.url, alt: '' }))]);
      toast.success(`${files.length} image${files.length > 1 ? 's' : ''} uploaded`);
    } catch { toast.error('Image upload failed'); }
    finally { setImgLoading(false); }
  };

  const removeImage = (idx) => setImages(prev => prev.filter((_, i) => i !== idx));

  const handleFormSubmit = (data) => {
    // Reconstruct nested structure from flat form keys
    const payload = {
      title:       { en: data['title.en'], bn: data['title.bn'], zh: data['title.zh'] },
      description: { en: data['description.en'] },
      brand:       data.brand,
      hsCode:      data.hsCode,
      countryOrigin: data.countryOrigin,
      pricing: {
        basePrice: +data['pricing.basePrice'],
        currency:  data['pricing.currency'],
        moq:       +data['pricing.moq'],
        tiers:     (data['pricing.tiers'] || []).map(t => ({ minQty:+t.minQty, price:+t.price, maxQty: t.maxQty ? +t.maxQty : undefined })),
      },
      shipping: {
        incoterms:    data['shipping.incoterms'],
        originPort:   data['shipping.originPort'],
        leadTimeDays: +data['shipping.leadTimeDays'],
        sampleAvailable: data['shipping.sampleAvailable'],
      },
      specifications: (data.specifications || []).filter(s => s.key && s.value),
      media: { images },
    };
    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">

      {/* ── BASIC INFO ─────────────────────────────────────────── */}
      <div className="card space-y-4">
        <h2 className="font-semibold text-[#E6EDF3]">Basic Information</h2>

        <div>
          <label className="label">Product Title (English) *</label>
          <input {...register('title.en', { required:'Title required', minLength:{ value:5, message:'Min 5 chars' } })}
            placeholder="e.g. Cotton T-Shirts 180GSM Plain White Wholesale"
            className={`input ${errors['title.en'] ? 'input-error' : ''}`}/>
          {errors['title.en'] && <p className="error-msg">{errors['title.en'].message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Title (Bengali)</label>
            <input {...register('title.bn')} placeholder="বাংলা শিরোনাম" className="input"/>
          </div>
          <div>
            <label className="label">Title (Chinese)</label>
            <input {...register('title.zh')} placeholder="中文标题" className="input"/>
          </div>
        </div>

        <div>
          <label className="label">Description (English) *</label>
          <textarea {...register('description.en', { required:'Description required', minLength:{ value:20, message:'Min 20 chars' } })}
            rows={4} placeholder="Detailed product description including material, quality standard, application…"
            className={`input resize-none ${errors['description.en'] ? 'input-error' : ''}`}/>
          {errors['description.en'] && <p className="error-msg">{errors['description.en'].message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Brand</label>
            <input {...register('brand')} placeholder="e.g. Xiaomi, Samsung, OEM" className="input"/>
          </div>
          <div>
            <label className="label">HS Code (6-digit) *</label>
            <input {...register('hsCode', { required:'HS Code required', pattern:{ value:/^\d{6}$/, message:'Must be 6 digits' } })}
              placeholder="e.g. 851713" maxLength={6} className={`input font-mono ${errors.hsCode ? 'input-error' : ''}`}/>
            {errors.hsCode && <p className="error-msg">{errors.hsCode.message}</p>}
          </div>
        </div>

        <div>
          <label className="label">Country of Origin</label>
          <select {...register('countryOrigin')} className="input w-48">
            {ORIGINS.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {/* ── PRICING ────────────────────────────────────────────── */}
      <div className="card space-y-4">
        <h2 className="font-semibold text-[#E6EDF3]">Pricing & MOQ</h2>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="label">Base Price *</label>
            <input {...register('pricing.basePrice', { required:'Price required', min:{ value:0.01, message:'Must be > 0' } })}
              type="number" step="0.01" placeholder="1.20"
              className={`input ${errors['pricing.basePrice'] ? 'input-error' : ''}`}/>
            {errors['pricing.basePrice'] && <p className="error-msg">{errors['pricing.basePrice'].message}</p>}
          </div>
          <div>
            <label className="label">Currency</label>
            <select {...register('pricing.currency')} className="input">
              {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="label">MOQ (Min Order Qty) *</label>
            <input {...register('pricing.moq', { required:true, min:1 })}
              type="number" min={1} placeholder="100"
              className={`input ${errors['pricing.moq'] ? 'input-error' : ''}`}/>
          </div>
        </div>

        {/* Price tiers */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="label mb-0">Price Tiers (Volume Discounts)</label>
            <button type="button" onClick={() => addTier({ minQty:'', price:'', maxQty:'' })}
              className="btn-ghost btn-sm flex items-center gap-1 text-xs">
              <Plus size={11}/> Add Tier
            </button>
          </div>
          {tierFields.map((field, i) => (
            <div key={field.id} className="flex gap-2 mb-2">
              <input {...register(`pricing.tiers.${i}.minQty`)} type="number" placeholder="Min Qty" className="input text-sm w-0 flex-1"/>
              <input {...register(`pricing.tiers.${i}.maxQty`)} type="number" placeholder="Max Qty (opt)" className="input text-sm w-0 flex-1"/>
              <input {...register(`pricing.tiers.${i}.price`)} type="number" step="0.01" placeholder="Price/unit" className="input text-sm w-0 flex-1"/>
              <button type="button" onClick={() => removeTier(i)} className="text-muted hover:text-brand-red transition-colors px-1"><X size={13}/></button>
            </div>
          ))}
          {tierFields.length === 0 && <p className="text-xs text-muted">No volume tiers set. Add tiers to offer bulk discounts.</p>}
        </div>
      </div>

      {/* ── SHIPPING ───────────────────────────────────────────── */}
      <div className="card space-y-4">
        <h2 className="font-semibold text-[#E6EDF3]">Shipping & Logistics</h2>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Incoterms</label>
            <select {...register('shipping.incoterms')} className="input">
              {INCOTERMS.map(i => <option key={i} value={i}>{i}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Port of Origin</label>
            <input {...register('shipping.originPort')} placeholder="e.g. Shanghai, Ningbo" className="input"/>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Lead Time (days)</label>
            <input {...register('shipping.leadTimeDays')} type="number" min={1} placeholder="30" className="input"/>
          </div>
          <div className="flex items-center gap-3 mt-6">
            <input {...register('shipping.sampleAvailable')} type="checkbox" id="sample" className="w-4 h-4 accent-brand-gold"/>
            <label htmlFor="sample" className="text-sm text-muted cursor-pointer">Sample available</label>
          </div>
        </div>
      </div>

      {/* ── SPECIFICATIONS ─────────────────────────────────────── */}
      <div className="card space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-[#E6EDF3]">Specifications</h2>
          <button type="button" onClick={() => addSpec({ key:'', value:'' })}
            className="btn-ghost btn-sm flex items-center gap-1 text-xs">
            <Plus size={11}/> Add Row
          </button>
        </div>
        {specFields.map((field, i) => (
          <div key={field.id} className="flex gap-2">
            <input {...register(`specifications.${i}.key`)} placeholder="Key (e.g. Material)" className="input text-sm w-0 flex-1"/>
            <input {...register(`specifications.${i}.value`)} placeholder="Value (e.g. 100% Cotton)" className="input text-sm w-0 flex-1"/>
            <input {...register(`specifications.${i}.unit`)} placeholder="Unit (opt)" className="input text-sm w-24"/>
            <button type="button" onClick={() => removeSpec(i)} className="text-muted hover:text-brand-red transition-colors px-1"><X size={13}/></button>
          </div>
        ))}
        {specFields.length === 0 && <p className="text-xs text-muted">Add product specifications like material, dimensions, weight, color, etc.</p>}
      </div>

      {/* ── IMAGES ─────────────────────────────────────────────── */}
      <div className="card space-y-3">
        <h2 className="font-semibold text-[#E6EDF3]">Product Images</h2>
        <div className="grid grid-cols-4 gap-3">
          {images.map((img, i) => (
            <div key={i} className="relative aspect-square bg-brand-dark3 rounded-lg overflow-hidden group">
              <img src={img.url} alt="" className="w-full h-full object-cover"/>
              <button type="button" onClick={() => removeImage(i)}
                className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <X size={11}/>
              </button>
              {i === 0 && <span className="absolute bottom-1 left-1 text-[9px] bg-brand-gold text-brand-dark font-bold px-1.5 py-0.5 rounded">Main</span>}
            </div>
          ))}
          {/* Upload button */}
          <label className="aspect-square bg-brand-dark3 border-2 border-dashed border-border rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-brand-gold transition-colors group">
            {imgLoading
              ? <Loader size={20} className="text-muted animate-spin"/>
              : <><Upload size={20} className="text-muted group-hover:text-brand-gold transition-colors mb-1"/><span className="text-[10px] text-muted">Upload</span></>}
            <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} disabled={imgLoading}/>
          </label>
        </div>
        <p className="text-[10px] text-muted">First image is the main product image. Max 10MB per image. JPG, PNG, WebP supported.</p>
      </div>

      {/* ── SUBMIT ─────────────────────────────────────────────── */}
      <button type="submit" disabled={loading}
        className="btn-primary w-full py-3 flex items-center justify-center gap-2 text-base">
        {loading
          ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/> Saving…</>
          : 'Save Product'}
      </button>
    </form>
  );
}
