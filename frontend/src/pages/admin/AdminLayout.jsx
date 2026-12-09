import { useCallback, useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useStore } from '../../context/StoreContext.jsx';
import { api } from '../../lib/api.js';
import { Spinner, btn, inputCls, labelCls } from '../../components/ui.jsx';

function AdminLogin() {
  const { saveAdmin, toast } = useStore();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const session = await api('/auth/admin/login', { method: 'POST', body: { username, password } });
      saveAdmin(session);
      toast(`Welcome, ${session.username}!`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <form onSubmit={submit} className="space-y-5 rounded-3xl border border-stone-200 bg-white p-8 shadow-xl">
        <div className="space-y-1 text-center">
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold uppercase text-amber-900">Staff only</span>
          <h1 className="pt-2 font-serif text-2xl font-bold">V-CraftHub Management</h1>
          <p className="text-sm text-stone-500">Sign in to manage products, orders and analytics.</p>
        </div>
        <div>
          <label htmlFor="ad-user" className={labelCls}>
            Username
          </label>
          <input id="ad-user" autoComplete="username" required value={username} onChange={(e) => setUsername(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="ad-pass" className={labelCls}>
            Password
          </label>
          <input id="ad-pass" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} />
        </div>
        {error && (
          <p className="text-sm font-medium text-red-700" role="alert">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className={`${btn.primary} w-full py-3`}>
          {busy && <Spinner className="h-4 w-4" />} Sign in
        </button>
        <p className="text-center text-[11px] text-stone-500">Demo account: admin / 123456. The password is checked on the server and sessions expire after 8 hours.</p>
      </form>
    </div>
  );
}

export default function AdminLayout() {
  const { admin, saveAdmin, toast } = useStore();

  // Calls an admin API; an expired session signs the admin out.
  const adminApi = useCallback(
    async (path, options = {}) => {
      try {
        return await api(path, { ...options, token: admin?.token });
      } catch (err) {
        if (err.status === 401) {
          saveAdmin(null);
          toast('Your admin session expired. Please sign in again.', 'error');
        }
        throw err;
      }
    },
    [admin, saveAdmin, toast]
  );

  const [checked, setChecked] = useState(false);
  useEffect(() => {
    if (!admin) return;
    adminApi('/auth/admin/me')
      .catch(() => {})
      .finally(() => setChecked(true));
  }, [admin, adminApi]);

  if (!admin) return <AdminLogin />;
  if (!checked)
    return (
      <div className="flex justify-center py-32 text-clay">
        <Spinner className="h-8 w-8" />
      </div>
    );

  const tab = ({ isActive }) => `rounded-xl px-4 py-2 text-xs font-bold transition ${isActive ? 'bg-clay text-white' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'}`;
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-stone-200 bg-white p-3 shadow-sm">
        <span className="px-2 font-serif font-bold">Admin</span>
        <NavLink to="/admin" end className={tab}>
          📊 Analytics & BEP
        </NavLink>
        <NavLink to="/admin/products" className={tab}>
          📦 Products & stock
        </NavLink>
        <NavLink to="/admin/orders" className={tab}>
          🚚 Orders & payments
        </NavLink>
        <span className="ml-auto text-xs text-stone-500">Signed in as {admin.username}</span>
      </div>
      <Outlet context={{ adminApi }} />
    </div>
  );
}
