import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Activity, Building2, CreditCard, LayoutDashboard, ShieldCheck, Trash2 } from 'lucide-react';
import { DashboardLayout, type NavItem } from '../../layouts/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

const superNav: NavItem[] = [
  { label: 'Platform Control', to: '/super-admin', icon: LayoutDashboard },
];

export function SuperAdminDashboardPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [tab, setTab] = useState<'stores' | 'agents' | 'plans' | 'logs'>('stores');
  const [cleanupMsg, setCleanupMsg] = useState<string | null>(null);

  const dashQuery = useQuery({
    queryKey: ['sa-dashboard'],
    queryFn: async () => (await api.get('/super-admin/dashboard')).data.data,
  });

  const storesQuery = useQuery({
    queryKey: ['sa-stores'],
    queryFn: async () => (await api.get('/super-admin/stores')).data.data,
  });

  const agentsQuery = useQuery({
    queryKey: ['sa-agents'],
    queryFn: async () => (await api.get('/super-admin/agents')).data.data,
  });

  const plansQuery = useQuery({
    queryKey: ['sa-plans'],
    queryFn: async () => (await api.get('/super-admin/plans')).data.data,
  });

  const logsQuery = useQuery({
    queryKey: ['sa-logs'],
    queryFn: async () => (await api.get('/super-admin/audit-logs')).data.data,
  });

  const toggleStore = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      api.patch(`/super-admin/stores/${id}/status`, { status }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['sa-stores'] });
      qc.invalidateQueries({ queryKey: ['sa-dashboard'] });
    },
  });

  const runCleanup = useMutation({
    mutationFn: () => api.post('/super-admin/maintenance/cleanup'),
    onSuccess: (res) => {
      setCleanupMsg(`Purged ${res.data.data.purged_files} expired document(s).`);
      qc.invalidateQueries({ queryKey: ['sa-dashboard'] });
    },
  });

  const d = dashQuery.data;

  return (
    <DashboardLayout title="Super Admin" navItems={superNav}>
      <div className="max-w-7xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Super Admin Control Plane</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Platform Owner: <span className="font-medium">{user?.email}</span>
            </p>
          </div>
          <button
            onClick={() => runCleanup.mutate()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Trash2 className="h-4 w-4" /> Purge Expired Files
          </button>
        </div>

        {cleanupMsg && (
          <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-sm text-emerald-700 dark:text-emerald-300">
            {cleanupMsg}
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="text-xs text-slate-500">Total Stores</div>
            <div className="text-2xl font-bold mt-1">{d?.total_stores ?? 0}</div>
          </div>
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="text-xs text-slate-500">Active Stores</div>
            <div className="text-2xl font-bold mt-1 text-emerald-600">{d?.active_stores ?? 0}</div>
          </div>
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="text-xs text-slate-500">Suspended</div>
            <div className="text-2xl font-bold mt-1 text-rose-600">{d?.suspended_stores ?? 0}</div>
          </div>
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="text-xs text-slate-500">Total Print Jobs</div>
            <div className="text-2xl font-bold mt-1">{d?.total_jobs ?? 0}</div>
          </div>
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="text-xs text-slate-500">Online Agents</div>
            <div className="text-2xl font-bold mt-1">{d?.active_agents ?? 0}</div>
          </div>
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="text-xs text-slate-500">Platform Revenue</div>
            <div className="text-2xl font-bold mt-1 text-indigo-600">₹{d?.total_revenue ?? '0.00'}</div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'stores', label: 'Stores', icon: Building2 },
            { id: 'agents', label: 'Agents', icon: Activity },
            { id: 'plans', label: 'Plans', icon: CreditCard },
            { id: 'logs', label: 'Audit Logs', icon: ShieldCheck },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id as any)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium ${
                  tab === t.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700'
                }`}
              >
                <Icon className="h-4 w-4" /> {t.label}
              </button>
            );
          })}
        </div>

        {tab === 'stores' && (
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3 font-semibold">Store</th>
                  <th className="px-4 py-3 font-semibold">Slug</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {(storesQuery.data || []).map((s: any) => (
                  <tr key={s.id}>
                    <td className="px-4 py-3">
                      <div className="font-medium">{s.name}</div>
                      <div className="text-xs text-slate-500">{s.email}</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{s.slug}</td>
                    <td className="px-4 py-3 capitalize">{s.status}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() =>
                          toggleStore.mutate({ id: s.id, status: s.status === 'active' ? 'suspended' : 'active' })
                        }
                        className="px-3 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium"
                      >
                        {s.status === 'active' ? 'Suspend' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'agents' && (
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3 font-semibold">Store</th>
                  <th className="px-4 py-3 font-semibold">Hostname</th>
                  <th className="px-4 py-3 font-semibold">Version</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {(agentsQuery.data || []).map((a: any) => (
                  <tr key={a.id}>
                    <td className="px-4 py-3">{a.store_name}</td>
                    <td className="px-4 py-3 font-mono text-xs">{a.hostname}</td>
                    <td className="px-4 py-3 text-xs">{a.agent_version}</td>
                    <td className="px-4 py-3 capitalize">{a.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'plans' && (
          <div className="grid sm:grid-cols-2 gap-4">
            {(plansQuery.data || []).map((p: any) => (
              <div key={p.id} className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <div className="font-bold text-lg">{p.name}</div>
                <div className="text-indigo-600 font-semibold mt-1">₹{p.monthly_price} / month</div>
                <div className="mt-3 text-xs text-slate-500 space-y-1">
                  <div>Max Printers: {p.max_printers}</div>
                  <div>Max Agents: {p.max_agents}</div>
                  <div>Max Monthly Jobs: {p.max_monthly_jobs}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'logs' && (
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3 font-semibold">Action</th>
                  <th className="px-4 py-3 font-semibold">Store ID</th>
                  <th className="px-4 py-3 font-semibold">Entity</th>
                  <th className="px-4 py-3 font-semibold">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {(logsQuery.data || []).map((l: any) => (
                  <tr key={l.id}>
                    <td className="px-4 py-3 font-mono text-xs">{l.action}</td>
                    <td className="px-4 py-3 text-xs">{l.store_id ?? 'Platform'}</td>
                    <td className="px-4 py-3 text-xs">
                      {l.entity_type} #{l.entity_id || '-'}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">{new Date(l.created_at).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
