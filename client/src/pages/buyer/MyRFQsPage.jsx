import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Plus, ChevronRight, MessageSquare } from 'lucide-react';
import { rfqService } from '../../services/orderService';
import Pagination from '../../components/ui/Pagination';
import { formatCurrency } from '../../utils/formatCurrency';
import { PageSpinner } from '../../components/ui/Spinner';

const STATUS_COLOR = { open:'text-teal-400 bg-teal-900/30', quoted:'text-blue-400 bg-blue-900/20', closed:'text-muted bg-brand-dark3', converted:'text-brand-gold bg-brand-gold/10', cancelled:'text-brand-red bg-brand-red/10' };

export default function MyRFQsPage() {
  const [rfqs,    setRFQs]    = useState([]);
  const [total,   setTotal]   = useState(0);
  const [pages,   setPages]   = useState(1);
  const [page,    setPage]    = useState(1);
  const [status,  setStatus]  = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    rfqService.getAll({ page, limit: 20, status: status || undefined })
      .then(r => { setRFQs(r.data || []); setTotal(r.meta?.total || 0); setPages(r.meta?.pages || 1); })
      .finally(() => setLoading(false));
  }, [page, status]);

  if (loading) return <PageSpinner/>;

  return (
    <div className="min-h-screen bg-brand-dark p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#E6EDF3]">My RFQs</h1>
            <p className="text-muted text-sm">{total} requests for quotation</p>
          </div>
          <Link to="/buyer/rfqs/create" className="btn-primary btn-sm flex items-center gap-1.5">
            <Plus size={14}/> New RFQ
          </Link>
        </div>

        {/* Status filter */}
        <div className="flex gap-1 bg-brand-dark3 p-1 rounded-lg mb-5 w-fit overflow-x-auto scrollbar-hide">
          {['','open','quoted','closed','converted','cancelled'].map(s => (
            <button key={s} onClick={() => { setStatus(s); setPage(1); }}
              className={`text-xs px-3 py-1.5 rounded whitespace-nowrap transition-colors capitalize ${status===s?'bg-brand-dark2 text-[#E6EDF3] font-semibold':'text-muted hover:text-[#E6EDF3]'}`}>
              {s || 'All'}
            </button>
          ))}
        </div>

        {rfqs.length === 0 ? (
          <div className="card text-center py-16">
            <FileText size={48} className="text-muted mx-auto mb-3 opacity-40"/>
            <p className="text-[#E6EDF3] font-semibold mb-1">No RFQs yet</p>
            <p className="text-muted text-sm mb-4">Request quotes from verified suppliers worldwide</p>
            <Link to="/buyer/rfqs/create" className="btn-primary btn-sm inline-flex items-center gap-1.5"><Plus size={13}/> Create RFQ</Link>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              {rfqs.map(rfq => (
                <Link key={rfq._id} to={`/buyer/rfqs/${rfq._id}`}
                  className="card-hover flex items-start gap-4 p-4">
                  <div className="w-10 h-10 bg-brand-dark3 rounded-lg flex items-center justify-center text-blue-400 shrink-0">
                    <FileText size={18}/>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-sm font-semibold text-[#E6EDF3]">{rfq.title}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded capitalize ${STATUS_COLOR[rfq.status] || 'text-muted bg-brand-dark3'}`}>
                        {rfq.status}
                      </span>
                    </div>
                    <p className="text-xs text-muted font-mono mb-1">{rfq.rfqNumber}</p>
                    <div className="flex items-center gap-4 text-xs text-muted flex-wrap">
                      <span>Qty: {rfq.quantity?.toLocaleString()} {rfq.unit}</span>
                      {rfq.targetPrice && <span>Target: {formatCurrency(rfq.targetPrice, 'USD')}/unit</span>}
                      {rfq.destCountry && <span>Dest: {rfq.destCountry}</span>}
                      <span>{new Date(rfq.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    {rfq.quotes?.length > 0 && (
                      <span className="text-xs bg-brand-gold/10 border border-brand-gold/30 text-brand-gold px-2 py-1 rounded font-semibold">
                        {rfq.quotes.length} quote{rfq.quotes.length > 1 ? 's' : ''}
                      </span>
                    )}
                    <div className="mt-2"><ChevronRight size={16} className="text-muted ml-auto"/></div>
                  </div>
                </Link>
              ))}
            </div>
            <Pagination page={page} pages={pages} onPageChange={setPage}/>
          </>
        )}
      </div>
    </div>
  );
}
