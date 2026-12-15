import { useQuery } from '@tanstack/react-query';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Bell, IndianRupee, LayoutDashboard, ListOrdered, Printer, QrCode, Settings, ShieldCheck, Users } from 'lucide-react';
import { DashboardLayout, type NavItem } from '../../layouts/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

export const storeNav: NavItem[] = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard },
  { label: 'Print Queue', to: '/admin/queue', icon: ListOrdered },
  { label: 'Printers & Agents', to: '/admin/printers', icon: Printer },
  { label: 'Pricing Rules', to: '/admin/pricing', icon: IndianRupee },
  { label: 'QR Code', to: '/admin/qr', icon: QrCode },
  { label: 'Staff & RBAC', to: '/admin/staff', icon: Users },
  { label: 'Audit Logs', to: '/admin/logs', icon: ShieldCheck },
  { label: 'Store Settings', to: '/admin/settings', icon: Settings },
];

export function StoreDashboardPage() {
  const { user } = useAuth();

  const reportQuery = useQuery({
    queryKey: ['store-reports'],
    queryFn: async () => (await api.get('/store/reports/overview')).data.data,
  });

  const notifQuery = useQuery({
    queryKey: ['store-notifications'],
    queryFn: async () => (await api.get('/store/notifications')).data.data,
  });

  const r = reportQuery.data;
  const notifs = notifQuery.data || [];
  const chartData = [
    { name: 'B&W Pages', pages: r?.bw_pages || 0 },
    { name: 'Colour Pages', pages: r?.color_pages || 0 },
  ];

  return (
    <DashboardLayout title="Store Admin" navItems={storeNav}>
      <div className="max-w-6xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Store Overview</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Signed in as <span className="font-medium text-slate-700 dark:text-slate-200">{user?.email}</span> · Store ID:{' '}
            <span className="font-mono">{user?.store_id}</span>
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="text-xs text-slate-500">Orders Today</div>
            <div className="text-2xl font-bold mt-1">{r?.orders_today ?? 0}</div>
          </div>
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="text-xs text-slate-500">Pending Orders</div>
            <div className="text-2xl font-bold mt-1">{r?.pending_orders ?? 0}</div>
          </div>
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="text-xs text-slate-500">Completed Orders</div>
            <div className="text-2xl font-bold mt-1 text-emerald-600">{r?.completed_orders ?? 0}</div>
          </div>
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="text-xs text-slate-500">Failed / Attention</div>
            <div className="text-2xl font-bold mt-1 text-rose-600">{r?.failed_jobs ?? 0}</div>
          </div>
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="text-xs text-slate-500">Total Revenue</div>
            <div className="text-2xl font-bold mt-1 text-indigo-600">₹{r?.total_revenue ?? '0.00'}</div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <h2 className="font-semibold text-sm mb-4">Pages Printed (B&amp;W vs Colour)</h2>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" fontSize={12} />
                  <YAxis fontSize={12} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="pages" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center gap-2 font-semibold text-sm">
              <Bell className="h-4 w-4 text-indigo-600" /> Recent Store Notifications
            </div>
            {notifs.length === 0 ? (
              <p className="text-sm text-slate-500">No notifications yet.</p>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto">
                {notifs.slice(0, 8).map((n: any) => (
                  <div key={n.id} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 text-xs">
                    <div className="font-semibold">{n.title}</div>
                    <div className="text-slate-500 mt-0.5">{n.body}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
