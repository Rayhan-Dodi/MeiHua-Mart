import { useEffect, useState } from 'react';
import { CheckCircle, XCircle, FileText, ExternalLink } from 'lucide-react';
import api from '../../services/api';
import DashboardSidebar from '../../components/layout/DashboardSidebar';
import Modal from '../../components/ui/Modal';
import { PageSpinner } from '../../components/ui/Spinner';
import toast from 'react-hot-toast';

export default function KYCQueuePage() {
  const [queue,   setQueue]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [review,  setReview]  = useState(null);
  const [processing, setProcessing] = useState(false);

  const load = () => {
    setLoading(true);
    api.get('/admin/kyc', { params: { limit: 30 } })
      .then(r => setQueue(r.data.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleDecision = async (decision) => {
    setProcessing(true);
    const reason = decision === 'rejected' ? window.prompt('Rejection reason:') : undefined;
    if (decision === 'rejected' && !reason) { setProcessing(false); return; }
    try {
      await api.patch(`/suppliers/${review._id}/verify`, {
        kycStatus: decision,
        rejectedReason: reason,
        tier: decision === 'verified' ? 'verified' : undefined,
      });
      toast.success(`Supplier ${decision}.`);
      setReview(null);
      load();
    } catch { toast.error('Action failed'); }
    finally { setProcessing(false); }
  };

  if (loading) return (
    <div className="flex min-h-[calc(100vh-56px)]">
      <DashboardSidebar/>
      <main className="flex-1"><PageSpinner/></main>
    </div>
  );

  return (
    <div className="flex min-h-[calc(100vh-56px)]">
      <DashboardSidebar/>
      <main className="flex-1 p-6 bg-brand-dark overflow-auto">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <h1 className="text-xl font-bold text-[#E6EDF3]">KYC Verification Queue</h1>
            <p className="text-muted text-sm">{queue.length} supplier{queue.length !== 1 ? 's' : ''} awaiting review</p>
          </div>

          {queue.length === 0 ? (
            <div className="card text-center py-16">
              <CheckCircle size={48} className="text-teal-400 mx-auto mb-3"/>
              <p className="text-[#E6EDF3] font-semibold">All caught up!</p>
              <p className="text-muted text-sm">No pending KYC verifications</p>
            </div>
          ) : (
            <div className="space-y-3">
              {queue.map(u => (
                <div key={u._id} className="card flex items-center justify-between gap-4 flex-wrap">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 bg-brand-red rounded-xl flex items-center justify-center text-white font-bold shrink-0">
                      {u.supplierProfile?.company?.name?.[0] || u.profile?.company?.[0] || 'S'}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#E6EDF3] truncate">{u.supplierProfile?.company?.name || u.profile?.company}</p>
                      <p className="text-xs text-muted">{u.email} · {u.profile?.country}</p>
                      <p className="text-xs text-blue-400 mt-0.5">{u.supplierProfile?.documents?.length || 0} document{u.supplierProfile?.documents?.length !== 1 ? 's' : ''} submitted</p>
                    </div>
                  </div>
                  <button onClick={() => setReview(u)} className="btn-primary btn-sm shrink-0">Review</button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Review modal */}
      <Modal open={!!review} onClose={() => setReview(null)} title={`Review: ${review?.supplierProfile?.company?.name || review?.profile?.company}`} size="lg">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><span className="text-muted">Email:</span> <span className="text-[#E6EDF3]">{review?.email}</span></div>
            <div><span className="text-muted">Country:</span> <span className="text-[#E6EDF3]">{review?.profile?.country}</span></div>
            <div><span className="text-muted">Submitted:</span> <span className="text-[#E6EDF3]">{review?.verification?.kycSubmittedAt ? new Date(review.verification.kycSubmittedAt).toLocaleDateString() : '—'}</span></div>
            <div><span className="text-muted">Company Type:</span> <span className="text-[#E6EDF3] capitalize">{review?.supplierProfile?.company?.type || '—'}</span></div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#E6EDF3] mb-2">Submitted Documents</h3>
            <div className="space-y-2">
              {review?.supplierProfile?.documents?.map((doc, i) => (
                <a key={i} href={doc.url} target="_blank" rel="noreferrer"
                  className="flex items-center gap-3 p-2.5 bg-brand-dark3 rounded-lg hover:bg-brand-dark3/70 transition-colors">
                  <FileText size={16} className="text-blue-400 shrink-0"/>
                  <div className="flex-1">
                    <p className="text-sm text-[#E6EDF3] capitalize">{doc.type?.replace(/_/g,' ')}</p>
                    <p className="text-xs text-muted">{doc.name}</p>
                  </div>
                  <ExternalLink size={13} className="text-muted shrink-0"/>
                </a>
              ))}
              {!review?.supplierProfile?.documents?.length && <p className="text-sm text-muted">No documents uploaded yet.</p>}
            </div>
          </div>

          <div className="flex gap-3 pt-2 border-t border-border">
            <button onClick={() => handleDecision('verified')} disabled={processing}
              className="btn-primary flex-1 py-2.5 flex items-center justify-center gap-2 bg-teal-700 hover:bg-teal-800 border-none">
              <CheckCircle size={15}/> Approve
            </button>
            <button onClick={() => handleDecision('rejected')} disabled={processing}
              className="btn-ghost flex-1 py-2.5 flex items-center justify-center gap-2 text-brand-red border-brand-red hover:bg-brand-red/10">
              <XCircle size={15}/> Reject
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
