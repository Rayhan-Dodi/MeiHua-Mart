import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { ArrowLeft, Send, Plus, X } from 'lucide-react';
import { rfqService } from '../../services/orderService';
import { rfqSchema } from '../../utils/validators';
import toast from 'react-hot-toast';

const COUNTRIES = ['BD','CN','IN','AE','SA','US','GB','DE','PK','VN','MY','TH','ID','PH','JP','KR','AU'];
const INCOTERMS = ['FOB','CIF','EXW','DDP','CNF','DAP'];
const UNITS = ['units','pcs','kg','MT','m','CBM','dozen','set','pair','roll'];

export default function CreateRFQPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [specs, setSpecs] = useState([{ key: '', value: '' }]);

  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    resolver: yupResolver(rfqSchema),
    defaultValues: { destCountry: 'BD', unit: 'units', incoterms: 'FOB' },
  });

  const addSpec = () => setSpecs(s => [...s, { key: '', value: '' }]);
  const removeSpec = (i) => setSpecs(s => s.filter((_, idx) => idx !== i));
  const updateSpec = (i, field, val) => setSpecs(s => s.map((sp, idx) => idx === i ? { ...sp, [field]: val } : sp));

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const payload = {
        ...data,
        specifications: specs.filter(s => s.key && s.value),
        ...(params.get('product') && { product: params.get('product') }),
        ...(params.get('supplier') && { invitedSuppliers: [params.get('supplier')] }),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      };
      const rfq = await rfqService.create(payload);
      toast.success('RFQ submitted! Suppliers will respond shortly.');
      navigate(`/buyer/rfqs/${rfq._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit RFQ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-dark p-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Link to="/buyer/rfqs" className="text-muted hover:text-[#E6EDF3] transition-colors"><ArrowLeft size={18}/></Link>
          <div>
            <h1 className="text-xl font-bold text-[#E6EDF3]">Create RFQ</h1>
            <p className="text-muted text-sm">Request for Quotation — suppliers will respond with quotes</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Product info */}
          <div className="card space-y-4">
            <h2 className="font-semibold text-[#E6EDF3]">Product Information</h2>
            <div>
              <label className="label">Product / Item Name *</label>
              <input {...register('title')} placeholder="e.g. Cotton T-Shirts 180GSM Plain White"
                className={`input ${errors.title ? 'input-error' : ''}`}/>
              {errors.title && <p className="error-msg">{errors.title.message}</p>}
            </div>
            <div>
              <label className="label">Description & Specifications *</label>
              <textarea {...register('description')} rows={4}
                placeholder="Describe the product in detail: material, size, color, quality standard, certifications needed…"
                className={`input resize-none ${errors.description ? 'input-error' : ''}`}/>
              {errors.description && <p className="error-msg">{errors.description.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Quantity *</label>
                <input {...register('quantity', { valueAsNumber: true })} type="number" min={1} placeholder="500"
                  className={`input ${errors.quantity ? 'input-error' : ''}`}/>
                {errors.quantity && <p className="error-msg">{errors.quantity.message}</p>}
              </div>
              <div>
                <label className="label">Unit</label>
                <select {...register('unit')} className="input">
                  {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Target Price (USD/unit)</label>
                <input {...register('targetPrice', { valueAsNumber: true })} type="number" step="0.01" placeholder="1.50"
                  className="input"/>
              </div>
              <div>
                <label className="label">Total Budget (USD)</label>
                <input {...register('budget', { valueAsNumber: true })} type="number" placeholder="1000"
                  className="input"/>
              </div>
            </div>
            <div>
              <label className="label">HS Code (optional)</label>
              <input {...register('hsCode')} placeholder="e.g. 610910" maxLength={6} className="input font-mono"/>
            </div>
          </div>

          {/* Custom specs */}
          <div className="card space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-[#E6EDF3]">Custom Specifications</h2>
              <button type="button" onClick={addSpec} className="btn-ghost btn-sm flex items-center gap-1 text-xs">
                <Plus size={12}/> Add Row
              </button>
            </div>
            {specs.map((sp, i) => (
              <div key={i} className="flex gap-2">
                <input value={sp.key} onChange={e => updateSpec(i, 'key', e.target.value)}
                  placeholder="Key (e.g. Color)" className="input text-sm w-0 flex-1"/>
                <input value={sp.value} onChange={e => updateSpec(i, 'value', e.target.value)}
                  placeholder="Value (e.g. White)" className="input text-sm w-0 flex-1"/>
                <button type="button" onClick={() => removeSpec(i)} className="text-muted hover:text-brand-red transition-colors px-2">
                  <X size={14}/>
                </button>
              </div>
            ))}
          </div>

          {/* Shipping */}
          <div className="card space-y-4">
            <h2 className="font-semibold text-[#E6EDF3]">Shipping Requirements</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Destination Country *</label>
                <select {...register('destCountry')} className={`input ${errors.destCountry ? 'input-error' : ''}`}>
                  {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Destination Port</label>
                <input {...register('destPort')} placeholder="e.g. Chittagong" className="input"/>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Preferred Incoterms</label>
                <select {...register('incoterms')} className="input">
                  {INCOTERMS.map(i => <option key={i} value={i}>{i}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Required By Date</label>
                <input {...register('requiredByDate')} type="date" className="input"/>
              </div>
            </div>
          </div>

          {/* Submit */}
          <button type="submit" disabled={loading}
            className="btn-primary w-full py-3 flex items-center justify-center gap-2 text-base">
            {loading
              ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/> Submitting…</>
              : <><Send size={16}/> Submit RFQ</>}
          </button>
        </form>
      </div>
    </div>
  );
}
