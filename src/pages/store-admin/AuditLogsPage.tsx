import { useQuery } from '@tanstack/react-query';
import { ShieldCheck } from 'lucide-react';
import { api } from '../../services/api';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { storeNav } from './StoreDashboardPage';

export function AuditLogsPage() {
  const logsQuery = useQuery({
    queryKey: ['store-audit-logs'],
    queryFn: async () => (await api.get('/store/audit-logs')).data.data,
  });

  const logs = logsQuery.data || [];

  return (
    <DashboardLayout title="Store Admin" navItems={storeNav}>
      <div className="max-w-5xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-indigo-600" />
            Store Activity &amp; Audit Logs
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Immutable trail of staff, printer, pricing, payment, and reprint actions.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3 font-semibold">Action</th>
                <th className="px-4 py-3 font-semibold">Entity</th>
                <th className="px-4 py-3 font-semibold">IP</th>
                <th className="px-4 py-3 font-semibold">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {logs.map((l: any) => (
                <tr key={l.id}>
                  <td className="px-4 py-3 font-mono text-xs font-semibold">{l.action}</td>
                  <td className="px-4 py-3 text-xs">
                    {l.entity_type} #{l.entity_id || '-'}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">{l.ip_address || '-'}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">{new Date(l.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
