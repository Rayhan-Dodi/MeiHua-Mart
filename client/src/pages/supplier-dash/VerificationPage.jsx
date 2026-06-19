import { useEffect, useState } from 'react';
import { Upload, CheckCircle, Clock, XCircle, FileText } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { supplierService, uploadService } from '../../services/orderService';
import DashboardSidebar from '../../components/layout/DashboardSidebar';
import { PageSpinner } from '../../components/ui/Spinner';
import toast from 'react-hot-toast';

const DOC_TYPES = [
  { type:'business_license',   label:'Business License',      required:true,  desc:'Trade license / business registration certificate' },
  { type:'export_license',     label:'Export License',        required:true,  desc:'Export registration certificate (EPB / Foreign Trade Operator)' },
  { type:'tax_document',       label:'Tax Certificate',        required:true,  desc:'TIN certificate or equivalent tax registration' },
  { type:'bank_statement',     label:'Bank Statement',         required:false, desc:'Last 6 months bank statement' },
  { type:'owner_id',           label:'Owner ID / Passport',    required:true,  desc:'Government-issued ID of business owner' },
  { type:'factory_cert',       label:'Factory Certificate',     required:false, desc:'Factory inspection or ownership certificate' },
  { type:'iso_cert',           label:'ISO Certification',       required:false, desc:'ISO 9001 / 14001 / other quality certifications' },
];

export default function VerificationPage() {
  const { user } = useAuth();
  const [supplier, setSupplier] = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [uploading, setUploading] = useState('');

  useEffect(() => {
    supplierService.getMyProfile().then(setSupplier).finally(() => setLoading(false));
  }, []);

  const getDocStatus = (type) => supplier?.documents?.find(d => d.type === type);

  const handleUpload = async (type, file) => {
    if (!file) return;
    setUploading(type);
    try {
      const { url, filename } = await uploadService.document(file);
      const updated = await supplierService.uploadDoc({ type, url, name: filename });
      setSupplier(prev => ({ ...prev, documents: updated.documents }));
      toast.success('Document uploaded for review.');
    } catch { toast.error('Upload failed'); }
    finally { setUploading(''); }
  };

  if (loading) return (
    <div className="flex min-h-[calc(100vh-56px)]">
      <DashboardSidebar/>
      <main className="flex-1"><PageSpinner/></main>
    </div>
  );

  const kycStatus = user?.verification?.kycStatus || 'none';
  const requiredDocs = DOC_TYPES.filter(d => d.required);
  const uploadedRequired = requiredDocs.filter(d => getDocStatus(d.type)).length;
  const progress = Math.round((uploadedRequired / requiredDocs.length) * 100);

  return (
    <div className="flex min-h-[calc(100vh-56px)]">
      <DashboardSidebar supplier={supplier}/>
      <main className="flex-1 p-6 bg-brand-dark overflow-auto">
        <div className="max-w-2xl mx-auto">
          <div className="mb-6">
            <h1 className="text-xl font-bold text-[#E6EDF3]">Supplier Verification (KYC)</h1>
            <p className="text-muted text-sm">Upload required documents to become a Verified Supplier</p>
          </div>

          {/* Status banner */}
          <div className={`flex items-center gap-3 rounded-xl px-4 py-3 mb-6 border ${
            kycStatus === 'verified' ? 'bg-teal-900/20 border-teal-700/40'
            : kycStatus === 'submitted' ? 'bg-blue-900/20 border-blue-700/40'
            : kycStatus === 'rejected' ? 'bg-red-900/20 border-red-700/40'
            : 'bg-yellow-900/20 border-yellow-700/40'
          }`}>
            {kycStatus === 'verified' && <CheckCircle size={20} className="text-teal-400 shrink-0"/>}
            {kycStatus === 'submitted' && <Clock size={20} className="text-blue-400 shrink-0"/>}
            {kycStatus === 'rejected' && <XCircle size={20} className="text-red-400 shrink-0"/>}
            {kycStatus === 'none' && <FileText size={20} className="text-yellow-400 shrink-0"/>}
            <div className="flex-1">
              <p className="text-sm font-semibold capitalize">
                {kycStatus === 'verified' ? 'Verified Supplier ✅' : kycStatus === 'submitted' ? 'Under Review' : kycStatus === 'rejected' ? 'Verification Rejected' : 'Not Verified Yet'}
              </p>
              <p className="text-xs text-muted mt-0.5">
                {kycStatus === 'verified' ? 'Your account is fully verified. You can list unlimited products.'
                  : kycStatus === 'submitted' ? 'Documents submitted. Review usually takes 24–48 hours.'
                  : kycStatus === 'rejected' ? user?.verification?.kycRejectedReason || 'Please re-upload corrected documents.'
                  : 'Upload all required documents below to start the verification process.'}
              </p>
            </div>
          </div>

          {/* Progress */}
          <div className="card mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-[#E6EDF3]">Document Completion</span>
              <span className="text-sm text-brand-gold font-bold">{progress}%</span>
            </div>
            <div className="h-2 bg-brand-dark3 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-brand-red to-brand-gold transition-all duration-500" style={{ width: `${progress}%` }}/>
            </div>
            <p className="text-xs text-muted mt-2">{uploadedRequired} of {requiredDocs.length} required documents uploaded</p>
          </div>

          {/* Documents list */}
          <div className="space-y-3">
            {DOC_TYPES.map(doc => {
              const status = getDocStatus(doc.type);
              return (
                <div key={doc.type} className="card flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${status?.verified?'bg-teal-900/30 text-teal-400':status?'bg-blue-900/30 text-blue-400':'bg-brand-dark3 text-muted'}`}>
                    {status?.verified ? <CheckCircle size={18}/> : status ? <Clock size={18}/> : <FileText size={18}/>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-[#E6EDF3]">{doc.label}</p>
                      {doc.required && <span className="text-[9px] bg-brand-red/20 text-brand-red px-1.5 py-0.5 rounded font-bold">REQUIRED</span>}
                    </div>
                    <p className="text-xs text-muted">{doc.desc}</p>
                    {status && <p className="text-[10px] text-blue-400 mt-1">{status.name || 'Uploaded'} {status.verified && '· Verified'}</p>}
                  </div>
                  <label className={`btn-ghost btn-sm shrink-0 cursor-pointer flex items-center gap-1.5 text-xs ${uploading===doc.type?'opacity-50 pointer-events-none':''}`}>
                    <Upload size={12}/> {status ? 'Replace' : 'Upload'}
                    <input type="file" accept="application/pdf,image/*" className="hidden"
                      onChange={e => handleUpload(doc.type, e.target.files?.[0])}/>
                  </label>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
