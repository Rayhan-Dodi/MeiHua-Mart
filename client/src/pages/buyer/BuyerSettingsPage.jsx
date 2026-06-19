import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import { User, Lock, Bell, Globe, Building2, Camera } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { setUser } from '../../store/authSlice';
import api from '../../services/api';
import { uploadService } from '../../services/orderService';
import toast from 'react-hot-toast';

const TABS = [
  { key:'profile',  icon:<User size={15}/>,      label:'Profile' },
  { key:'company',  icon:<Building2 size={15}/>,  label:'Company' },
  { key:'security', icon:<Lock size={15}/>,       label:'Security' },
  { key:'notifs',   icon:<Bell size={15}/>,       label:'Notifications' },
  { key:'locale',   icon:<Globe size={15}/>,      label:'Language & Currency' },
];
const LANGS   = [['en','English'],['bn','বাংলা'],['zh','中文'],['ar','العربية'],['hi','हिन्दी']];
const CURS    = ['USD','BDT','CNY','EUR','GBP','AED','SAR','INR','JPY'];
const COUNTRIES = ['BD','CN','IN','AE','SA','US','GB','DE','PK','VN'];

export default function BuyerSettingsPage() {
  const { user }   = useAuth();
  const dispatch   = useDispatch();
  const [tab, setTab]       = useState('profile');
  const [saving, setSaving] = useState(false);
  const [avatar, setAvatar] = useState(user?.profile?.avatar || null);

  const { register: regProfile, handleSubmit: submitProfile } = useForm({
    defaultValues: {
      firstName: user?.profile?.firstName || '',
      lastName:  user?.profile?.lastName  || '',
      phone:     user?.profile?.phone     || '',
      bio:       user?.profile?.bio       || '',
    },
  });

  const { register: regSec, handleSubmit: submitSec, reset: resetSec } = useForm();
  const { register: regLoc, handleSubmit: submitLoc } = useForm({
    defaultValues: { language: user?.profile?.language || 'en', currency: user?.profile?.currency || 'USD' },
  });

  const save = async (data) => {
    setSaving(true);
    try {
      const res = await api.patch('/auth/me', data);
      dispatch(setUser(res.data.data.user));
      toast.success('Settings saved.');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save'); }
    finally { setSaving(false); }
  };

  const changePassword = async (data) => {
    if (data.newPassword !== data.confirmPassword) { toast.error('Passwords do not match'); return; }
    setSaving(true);
    try {
      await api.patch('/auth/me/password', data);
      toast.success('Password changed.');
      resetSec();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const handleAvatar = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { url } = await uploadService.avatar(file);
      setAvatar(url);
      dispatch(setUser({ ...user, profile: { ...user.profile, avatar: url } }));
      toast.success('Avatar updated!');
    } catch { toast.error('Upload failed'); }
  };

  return (
    <div className="min-h-screen bg-brand-dark p-6">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-xl font-bold text-[#E6EDF3] mb-6">Account Settings</h1>
        <div className="flex flex-col sm:flex-row gap-6">
          {/* Sidebar */}
          <nav className="sm:w-44 shrink-0">
            <div className="flex sm:flex-col gap-1 overflow-x-auto sm:overflow-visible scrollbar-hide">
              {TABS.map(t => (
                <button key={t.key} onClick={() => setTab(t.key)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm whitespace-nowrap transition-colors w-full text-left ${tab===t.key?'bg-brand-dark2 text-brand-gold border border-border font-semibold':'text-muted hover:text-[#E6EDF3] hover:bg-brand-dark3'}`}>
                  {t.icon}{t.label}
                </button>
              ))}
            </div>
          </nav>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {tab === 'profile' && (
              <form onSubmit={submitProfile(save)} className="card space-y-4">
                <h2 className="font-semibold text-[#E6EDF3]">Personal Profile</h2>
                {/* Avatar */}
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="w-16 h-16 rounded-xl bg-brand-red flex items-center justify-center text-white font-black text-2xl overflow-hidden">
                      {avatar ? <img src={avatar} alt="" className="w-full h-full object-cover"/> : (user?.profile?.firstName?.[0] || 'U')}
                    </div>
                    <label className="absolute -bottom-1 -right-1 w-6 h-6 bg-brand-dark2 border border-border rounded-full flex items-center justify-center cursor-pointer hover:bg-brand-dark3 transition-colors">
                      <Camera size={11} className="text-muted"/>
                      <input type="file" accept="image/*" className="hidden" onChange={handleAvatar}/>
                    </label>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#E6EDF3]">{user?.email}</p>
                    <p className="text-xs text-muted capitalize">{user?.role} account</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="label">First Name</label><input {...regProfile('firstName')} className="input"/></div>
                  <div><label className="label">Last Name</label><input {...regProfile('lastName')} className="input"/></div>
                </div>
                <div><label className="label">Phone</label><input {...regProfile('phone')} className="input" placeholder="+880 17…"/></div>
                <div><label className="label">Bio</label><textarea {...regProfile('bio')} rows={3} className="input resize-none" placeholder="Brief description about your business…"/></div>
                <button type="submit" disabled={saving} className="btn-primary w-full py-2.5">{saving ? 'Saving…' : 'Save Changes'}</button>
              </form>
            )}

            {tab === 'company' && (
              <form onSubmit={submitProfile(data => save({ company: data.company, country: data.country }))} className="card space-y-4">
                <h2 className="font-semibold text-[#E6EDF3]">Company Info</h2>
                <div>
                  <label className="label">Company Name</label>
                  <input defaultValue={user?.profile?.company} {...regProfile('company')} className="input"/>
                </div>
                <div>
                  <label className="label">Country</label>
                  <select defaultValue={user?.profile?.country} {...regProfile('country')} className="input">
                    {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <button type="submit" disabled={saving} className="btn-primary w-full py-2.5">{saving ? 'Saving…' : 'Save'}</button>
              </form>
            )}

            {tab === 'security' && (
              <form onSubmit={submitSec(changePassword)} className="card space-y-4">
                <h2 className="font-semibold text-[#E6EDF3]">Change Password</h2>
                <div><label className="label">Current Password</label><input {...regSec('currentPassword')} type="password" className="input"/></div>
                <div><label className="label">New Password</label><input {...regSec('newPassword')} type="password" className="input" placeholder="Min. 8 characters"/></div>
                <div><label className="label">Confirm New Password</label><input {...regSec('confirmPassword')} type="password" className="input"/></div>
                <button type="submit" disabled={saving} className="btn-primary w-full py-2.5">{saving ? 'Updating…' : 'Update Password'}</button>
                <div className="pt-2 border-t border-border">
                  <h3 className="text-sm font-semibold text-[#E6EDF3] mb-3">Two-Factor Authentication</h3>
                  <p className="text-xs text-muted mb-3">Add an extra layer of security to your account.</p>
                  <button type="button" className="btn-ghost btn-sm">Enable 2FA</button>
                </div>
              </form>
            )}

            {tab === 'notifs' && (
              <div className="card space-y-4">
                <h2 className="font-semibold text-[#E6EDF3]">Notification Preferences</h2>
                {[['Order Updates','Get notified when order status changes'],['New Quote Received','When a supplier responds to your RFQ'],['Message Received','When you receive a new chat message'],['Promotional Emails','Platform updates, deals, trade news']].map(([title, desc], i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <div>
                      <p className="text-sm font-medium text-[#E6EDF3]">{title}</p>
                      <p className="text-xs text-muted">{desc}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" defaultChecked={i < 3} className="sr-only peer"/>
                      <div className="w-10 h-5 bg-brand-dark3 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-5 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-muted peer-checked:after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-brand-gold border border-border"/>
                    </label>
                  </div>
                ))}
                <button className="btn-primary w-full py-2.5">Save Preferences</button>
              </div>
            )}

            {tab === 'locale' && (
              <form onSubmit={submitLoc(save)} className="card space-y-4">
                <h2 className="font-semibold text-[#E6EDF3]">Language & Currency</h2>
                <div>
                  <label className="label">Display Language</label>
                  <select {...regLoc('language')} className="input">
                    {LANGS.map(([code, label]) => <option key={code} value={code}>{label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Display Currency</label>
                  <select {...regLoc('currency')} className="input">
                    {CURS.map(c => <option key={c}>{c}</option>)}
                  </select>
                  <p className="text-xs text-muted mt-1">Prices shown in your selected currency at live exchange rates</p>
                </div>
                <button type="submit" disabled={saving} className="btn-primary w-full py-2.5">{saving ? 'Saving…' : 'Save'}</button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
