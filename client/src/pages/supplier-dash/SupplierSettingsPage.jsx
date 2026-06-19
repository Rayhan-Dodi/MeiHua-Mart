import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Building2, Globe, Phone, Lock } from 'lucide-react';
import { supplierService } from '../../services/orderService';
import DashboardSidebar from '../../components/layout/DashboardSidebar';
import { PageSpinner } from '../../components/ui/Spinner';
import toast from 'react-hot-toast';

const TABS = [
  { key:'company', icon:<Building2 size={15}/>, label:'Company Profile' },
  { key:'contact',  icon:<Phone size={15}/>,      label:'Contact Info' },
  { key:'security', icon:<Lock size={15}/>,       label:'Security' },
];
const COUNTRIES = ['CN','BD','IN','VN','TH','MY','KR','JP','DE','US'];
const COMPANY_TYPES = ['manufacturer','trading','distributor','wholesaler','agent'];

export default function SupplierSettingsPage() {
  const [supplier, setSupplier] = useState(null);
  const [tab, setTab]           = useState('company');
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);

  const { register, handleSubmit, reset } = useForm();
  const { register: regContact, handleSubmit: submitContact } = useForm();

  useEffect(() => {
    supplierService.getMyProfile().then(sup => {
      setSupplier(sup);
      reset({
        name:        sup.company?.name,
        type:        sup.company?.type,
        country:     sup.company?.country,
        city:        sup.company?.city,
        website:     sup.company?.website,
        founded:     sup.company?.founded,
        description: sup.company?.description?.en,
        mainPort:    sup.company?.mainPort,
      });
    }).finally(() => setLoading(false));
  }, [reset]);

  const saveCompany = async (data) => {
    setSaving(true);
    try {
      const updated = await supplierService.updateProfile({
        company: {
          ...supplier.company,
          name: data.name, type: data.type, country: data.country, city: data.city,
          website: data.website, founded: +data.founded, mainPort: data.mainPort,
          description: { en: data.description },
        },
      });
      setSupplier(updated);
      toast.success('Company profile updated.');
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed'); }
    finally { setSaving(false); }
  };

  const saveContact = async (data) => {
    setSaving(true);
    try {
      const updated = await supplierService.updateProfile({ contact: data });
      setSupplier(updated);
      toast.success('Contact info updated.');
    } catch { toast.error('Update failed'); }
    finally { setSaving(false); }
  };

  if (loading) return (
    <div className="flex min-h-[calc(100vh-56px)]">
      <DashboardSidebar/>
      <main className="flex-1"><PageSpinner/></main>
    </div>
  );

  return (
    <div className="flex min-h-[calc(100vh-56px)]">
      <DashboardSidebar supplier={supplier}/>
      <main className="flex-1 p-6 bg-brand-dark overflow-auto">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-xl font-bold text-[#E6EDF3] mb-6">Supplier Settings</h1>

          <div className="tabs w-fit mb-6">
            {TABS.map(t => (
              <button key={t.key} onClick={() => setTab(t.key)} className={tab===t.key?'tab-active':'tab'}>
                <span className="flex items-center gap-1.5">{t.icon}{t.label}</span>
              </button>
            ))}
          </div>

          {tab === 'company' && (
            <form onSubmit={handleSubmit(saveCompany)} className="card space-y-4">
              <div>
                <label className="label">Company Name</label>
                <input {...register('name')} className="input"/>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Company Type</label>
                  <select {...register('type')} className="input capitalize">
                    {COMPANY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Country</label>
                  <select {...register('country')} className="input">
                    {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">City</label><input {...register('city')} className="input"/></div>
                <div><label className="label">Founded Year</label><input {...register('founded')} type="number" className="input"/></div>
              </div>
              <div><label className="label">Website</label><input {...register('website')} placeholder="https://" className="input"/></div>
              <div><label className="label">Main Export Port</label><input {...register('mainPort')} placeholder="e.g. Shanghai" className="input"/></div>
              <div>
                <label className="label">Company Description</label>
                <textarea {...register('description')} rows={4} className="input resize-none"
                  placeholder="Tell buyers about your company, experience, and specialties…"/>
              </div>
              <button type="submit" disabled={saving} className="btn-primary w-full py-2.5">{saving ? 'Saving…' : 'Save Company Profile'}</button>
            </form>
          )}

          {tab === 'contact' && (
            <form onSubmit={submitContact(saveContact)} className="card space-y-4">
              <div><label className="label">Sales Email</label><input {...regContact('salesEmail')} type="email" className="input"/></div>
              <div><label className="label">WeChat ID</label><input {...regContact('wechat')} className="input"/></div>
              <div><label className="label">WhatsApp Number</label><input {...regContact('whatsapp')} className="input"/></div>
              <div><label className="label">Trade Manager Link</label><input {...regContact('tradeManager')} className="input"/></div>
              <button type="submit" disabled={saving} className="btn-primary w-full py-2.5">{saving ? 'Saving…' : 'Save Contact Info'}</button>
            </form>
          )}

          {tab === 'security' && (
            <div className="card space-y-4">
              <h2 className="font-semibold text-[#E6EDF3]">Account Security</h2>
              <p className="text-sm text-muted">Manage password and two-factor authentication from your account settings.</p>
              <button className="btn-ghost btn-sm">Change Password</button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
