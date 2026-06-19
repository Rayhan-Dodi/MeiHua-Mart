import { useEffect, useState } from 'react';
import { FileText, Send, X } from 'lucide-react';
import { rfqService } from '../../services/orderService';
import DashboardSidebar from '../../components/layout/DashboardSidebar';
import Modal from '../../components/ui/Modal';
import { formatCurrency } from '../../utils/formatCurrency';
import { PageSpinner } from '../../components/ui/Spinner';
import toast from 'react-hot-toast';

const INCOTERMS = ['FOB','CIF','EXW','DDP','CNF'];

export default function RFQInboxPage() {
  const [rfqs,    setRFQs]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [status,  setStatus]  = useState('');
  const [quoteFor, setQuoteFor] = useState(null);
  const [quoteForm, setQuoteForm] = useState({ unitPrice:'', moq:'', incoterms:'FOB', originPort:'', leadTimeDays:'', notes:'' });
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    rfqService.getAll({ limit: 30, status: status || undefined })
      .then(r => setRFQs(r.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [status]);

  const openQuote = (rfq) => {
    setQuoteFor(rfq);
    setQuoteForm({ unitPrice: rfq.targetPrice || '', moq: rfq.quantity || '', incoterms: rfq.incoterms || 'FOB', originPort: '', leadTimeDays: '', notes: '' });
  };

  const submitQuote = async () => {
    if (!quoteForm.unitPrice) { toast.error('Unit price required'); return; }
    setSubmitting(true);
    try {
      await rfqService.submitQuote(quoteFor._id, {
        ...quoteForm,
        unitPrice: +quoteForm.unitPrice,
        moq: +quoteForm.moq,
        leadTimeDays: +quoteForm.leadTimeDays,
        totalPrice: +quoteForm.unitPrice * +quoteForm.moq,
      });
      toast.success('Quote submitted to buyer!');
      setQuoteFor(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit quote');
    } finally { setSubmitting(false); }
  };

  return (
    <div className="flex min-h-[calc(100vh-56px)]">
      <DashboardSidebar/>
      <main className="flex-1 p-6 bg-brand-dark overflow-auto">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <h1 className="text-xl font-bold text-[#E6EDF3]">RFQ Inbox</h1>
            <p className="text-muted text-sm">Buyer requests for quotation — respond to win orders</p>
          </div>

          <div className="flex gap-1 bg-brand-dark3 p-1 rounded-lg mb-5 w-fit">
            {['','open','quoted'].map(s => (
              <button key={s} onClick={() => setStatus(s)}
                className={`text-xs px-3 py-1.5 rounded transition-colors capitalize ${status===s?'bg-brand-dark2 text-[#E6EDF3] font-semibold':'text-muted hover:text-[#E6EDF3]'}`}>
                {s || 'All'}
              </button>
            ))}
          </div>

          {loading ? <PageSpinner/> : rfqs.length === 0 ? (
            <div className="card text-center py-16">
              <FileText size={48} className="text-muted mx-auto mb-3 opacity-40"/>
              <p className="text-[#E6EDF3] font-semibold mb-1">No RFQs yet</p>
              <p className="text-muted text-sm">Buyer requests will appear here once your products gain visibility</p>
            </div>
          ) : (
            <div className="space-y-3">
              {rfqs.map(rfq => {
                const alreadyQuoted = rfq.quotes?.some(q => true); // simplified — check if my supplier id in quotes in real app
                return (
                  <div key={rfq._id} className="card">
                    <div className="flex items-start justify-between gap-4 flex-wrap">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <h3 className="font-semibold text-[#E6EDF3]">{rfq.title}</h3>
                          <span className="text-[10px] font-mono text-muted">{rfq.rfqNumber}</span>
                        </div>
                        <p className="text-sm text-muted mb-3 line-clamp-2">{rfq.description}</p>
                        <div className="flex flex-wrap gap-4 text-xs text-muted">
                          <span>📦 Qty: <strong className="text-[#E6EDF3]">{rfq.quantity?.toLocaleString()} {rfq.unit}</strong></span>
                          {rfq.targetPrice && <span>💰 Target: <strong className="text-brand-gold">{formatCurrency(rfq.targetPrice,'USD')}/unit</strong></span>}
                          <span>🌍 Dest: <strong className="text-[#E6EDF3]">{rfq.destCountry}</strong></span>
                          <span>🏢 Buyer: <strong className="text-[#E6EDF3]">{rfq.buyer?.profile?.company || rfq.buyer?.profile?.firstName}</strong></span>
                          {rfq.hsCode && <span>🏷️ HS: <strong className="font-mono text-blue-400">{rfq.hsCode}</strong></span>}
                        </div>
                      </div>
                      <button onClick={() => openQuote(rfq)} className="btn-primary btn-sm flex items-center gap-1.5 shrink-0">
                        <Send size={13}/> Send Quote
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Quote modal */}
      <Modal open={!!quoteFor} onClose={() => setQuoteFor(null)} title={`Quote for: ${quoteFor?.title}`} size="md">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Unit Price (USD) *</label>
              <input type="number" step="0.01" value={quoteForm.unitPrice}
                onChange={e => setQuoteForm(f => ({ ...f, unitPrice: e.target.value }))} className="input"/>
            </div>
            <div>
              <label className="label">MOQ</label>
              <input type="number" value={quoteForm.moq}
                onChange={e => setQuoteForm(f => ({ ...f, moq: e.target.value }))} className="input"/>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Incoterms</label>
              <select value={quoteForm.incoterms} onChange={e => setQuoteForm(f => ({ ...f, incoterms: e.target.value }))} className="input">
                {INCOTERMS.map(i => <option key={i}>{i}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Lead Time (days)</label>
              <input type="number" value={quoteForm.leadTimeDays}
                onChange={e => setQuoteForm(f => ({ ...f, leadTimeDays: e.target.value }))} className="input" placeholder="30"/>
            </div>
          </div>
          <div>
            <label className="label">Origin Port</label>
            <input value={quoteForm.originPort} onChange={e => setQuoteForm(f => ({ ...f, originPort: e.target.value }))}
              className="input" placeholder="e.g. Shanghai"/>
          </div>
          <div>
            <label className="label">Notes to Buyer</label>
            <textarea value={quoteForm.notes} onChange={e => setQuoteForm(f => ({ ...f, notes: e.target.value }))}
              rows={3} className="input resize-none" placeholder="Additional terms, sample availability, etc."/>
          </div>
          {quoteForm.unitPrice && quoteForm.moq && (
            <div className="bg-brand-dark3 rounded-lg p-3 text-center">
              <p className="text-xs text-muted">Total Quote Value</p>
              <p className="text-xl font-black text-brand-gold">{formatCurrency(quoteForm.unitPrice * quoteForm.moq, 'USD')}</p>
            </div>
          )}
          <button onClick={submitQuote} disabled={submitting} className="btn-primary w-full py-2.5">
            {submitting ? 'Submitting…' : 'Submit Quote'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
