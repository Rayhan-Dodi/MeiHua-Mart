import { useEffect, useState } from 'react';
import { Search, Ban, CheckCircle, MoreVertical } from 'lucide-react';
import api from '../../services/api';
import DashboardSidebar from '../../components/layout/DashboardSidebar';
import Badge from '../../components/ui/Badge';
import Pagination from '../../components/ui/Pagination';
import { PageSpinner } from '../../components/ui/Spinner';
import toast from 'react-hot-toast';

const ROLES    = ['','buyer','supplier','admin'];
const STATUSES = ['','active','suspended','banned','pending_verification'];

export default function UserManagementPage() {
  const [users,  setUsers]  = useState([]);
  const [total,  setTotal]  = useState(0);
  const [pages,  setPages]  = useState(1);
  const [page,   setPage]   = useState(1);
  const [role,   setRole]   = useState('');
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get('/admin/users', { params: { page, limit: 30, role: role || undefined, status: status || undefined, search: search || undefined } })
      .then(r => { setUsers(r.data.data || []); setTotal(r.data.meta?.total || 0); setPages(r.data.meta?.pages || 1); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [page, role, status]);
  useEffect(() => { const t = setTimeout(() => { setPage(1); load(); }, 400); return () => clearTimeout(t); }, [search]);

  const toggleStatus = async (user) => {
    const newStatus = user.status === 'banned' ? 'active' : 'banned';
    const reason = newStatus === 'banned' ? window.prompt('Ban reason:') : undefined;
    if (newStatus === 'banned' && !reason) return;
    try {
      await api.patch(`/admin/users/${user._id}/status`, { status: newStatus, reason });
      toast.success(`User ${newStatus}.`);
      load();
    } catch { toast.error('Action failed'); }
  };

  return (
    <div className="flex min-h-[calc(100vh-56px)]">
      <DashboardSidebar/>
      <main className="flex-1 p-6 bg-brand-dark overflow-auto">
        <div className="max-w-6xl mx-auto">
          <div className="mb-6">
            <h1 className="text-xl font-bold text-[#E6EDF3]">User Management</h1>
            <p className="text-muted text-sm">{total.toLocaleString()} total users</p>
          </div>

          {/* Filters */}
          <div className="flex gap-3 mb-5 flex-wrap">
            <div className="relative flex-1 min-w-[220px]">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"/>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, email, company…" className="input pl-9 py-2 text-sm w-full"/>
            </div>
            <select value={role} onChange={e => { setRole(e.target.value); setPage(1); }} className="input w-auto">
              {ROLES.map(r => <option key={r} value={r}>{r || 'All Roles'}</option>)}
            </select>
            <select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }} className="input w-auto">
              {STATUSES.map(s => <option key={s} value={s}>{s || 'All Statuses'}</option>)}
            </select>
          </div>

          {loading ? <PageSpinner/> : (
            <>
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>User</th><th>Role</th><th>Country</th><th>Status</th><th>Joined</th><th>Action</th></tr></thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u._id}>
                        <td>
                          <div>
                            <p className="text-sm font-medium text-[#E6EDF3]">{u.profile?.company || `${u.profile?.firstName} ${u.profile?.lastName}`}</p>
                            <p className="text-xs text-muted">{u.email}</p>
                          </div>
                        </td>
                        <td><Badge variant={u.role==='supplier'?'gold':u.role==='admin'?'ta':'default'}>{u.role}</Badge></td>
                        <td><span className="text-sm">{u.profile?.country}</span></td>
                        <td><Badge variant={u.status==='active'?'active':u.status==='banned'?'rejected':'pending'}>{u.status?.replace(/_/g,' ')}</Badge></td>
                        <td><span className="text-xs text-muted">{new Date(u.createdAt).toLocaleDateString()}</span></td>
                        <td>
                          <button onClick={() => toggleStatus(u)} className="text-muted hover:text-brand-red transition-colors" title={u.status==='banned'?'Unban':'Ban'}>
                            {u.status === 'banned' ? <CheckCircle size={15}/> : <Ban size={15}/>}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={page} pages={pages} onPageChange={setPage}/>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
