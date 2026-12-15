import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Banknote, CheckCircle2, Printer, RefreshCw, RotateCcw, XCircle } from 'lucide-react';
import { api } from '../../services/api';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { storeNav } from './StoreDashboardPage';

export function PrintQueuePage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<'queue' | 'orders'>('queue');

  const queueQuery = useQuery({
    queryKey: ['store-queue'],
    queryFn: async () => (await api.get('/store/queue')).data.data,
    refetchInterval: 5000,
  });

  const ordersQuery = useQuery({
    queryKey: ['store-orders'],
    queryFn: async () => (await api.get('/store/orders')).data.data,
    refetchInterval: 5000,
  });

  const printersQuery = useQuery({
    queryKey: ['store-printers'],
    queryFn: async () => (await api.get('/store/printers')).data.data,
  });

  const refreshAll = () => {
    qc.invalidateQueries({ queryKey: ['store-queue'] });
    qc.invalidateQueries({ queryKey: ['store-orders'] });
  };

  const act = useMutation({
    mutationFn: ({ url, body }: { url: string; body?: any }) => api.post(url, body || {}),
    onSuccess: refreshAll,
  });

  const jobs = queueQuery.data || [];
  const orders = ordersQuery.data || [];
  const printers = printersQuery.data || [];

  return (
    <DashboardLayout title="Store Admin" navItems={storeNav}>
      <div className="max-w-7xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Orders &amp; Print Job Queue</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Confirm cash payments, route printers, and monitor live Windows Spooler execution.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setTab('queue')}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${
                tab === 'queue'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700'
              }`}
            >
              Print Queue ({jobs.length})
            </button>
            <button
              onClick={() => setTab('orders')}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${
                tab === 'orders'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700'
              }`}
            >
              Customer Orders ({orders.length})
            </button>
          </div>
        </div>

        {tab === 'queue' ? (
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3 font-semibold">Order / Document</th>
                  <th className="px-4 py-3 font-semibold">Specs</th>
                  <th className="px-4 py-3 font-semibold">Printer</th>
                  <th className="px-4 py-3 font-semibold">Job Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {jobs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                      No print jobs in queue yet.
                    </td>
                  </tr>
                ) : (
                  jobs.map((j: any) => (
                    <tr key={j.id}>
                      <td className="px-4 py-3">
                        <div className="font-mono text-xs text-indigo-600">{j.order_number}</div>
                        <div className="font-medium">{j.filename}</div>
                        <div className="text-xs text-slate-500">{j.customer_name}</div>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {j.paper_size} · {j.color_mode.toUpperCase()} · {j.duplex_mode}
                        <div className="text-slate-500">
                          {j.pages}p × {j.copies} copies · ₹{j.amount}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={j.printer_id || ''}
                          disabled={j.status === 'Printing' || j.status === 'Completed'}
                          onChange={(e) =>
                            act.mutate({
                              url: `/store/jobs/${j.id}/assign-printer`,
                              body: { printer_id: Number(e.target.value) },
                            })
                          }
                          className="px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                        >
                          <option value="">Unassigned</option>
                          {printers.map((p: any) => (
                            <option key={p.id} value={p.id}>
                              {p.display_name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800">
                          {j.status}
                        </span>
                        {j.is_reprint && (
                          <span className="ml-1.5 text-[10px] font-semibold text-amber-600">REPRINT</span>
                        )}
                        {j.last_error && <div className="text-xs text-rose-600 mt-1">{j.last_error}</div>}
                      </td>
                      <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                        {(j.status === 'Failed' || j.status === 'Requires Attention') && (
                          <button
                            onClick={() => act.mutate({ url: `/store/jobs/${j.id}/retry` })}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-amber-600 text-white text-xs"
                          >
                            <RefreshCw className="h-3 w-3" /> Retry
                          </button>
                        )}
                        {j.status === 'Completed' && (
                          <button
                            onClick={() => act.mutate({ url: `/store/jobs/${j.id}/reprint` })}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 text-xs"
                          >
                            <RotateCcw className="h-3 w-3" /> Reprint
                          </button>
                        )}
                        {j.status !== 'Completed' && j.status !== 'Cancelled' && (
                          <button
                            onClick={() => act.mutate({ url: `/store/jobs/${j.id}/cancel` })}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-rose-600 border border-rose-200 dark:border-rose-900 text-xs"
                          >
                            <XCircle className="h-3 w-3" /> Cancel
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3 font-semibold">Order</th>
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Payment</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {orders.map((o: any) => (
                  <tr key={o.id}>
                    <td className="px-4 py-3">
                      <div className="font-mono font-semibold text-xs">{o.order_number}</div>
                      <div className="text-xs text-slate-500">{o.items_count} item(s) · ₹{o.total_amount}</div>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <div className="font-medium text-sm">{o.customer_name}</div>
                      {o.customer_phone}
                    </td>
                    <td className="px-4 py-3 text-xs uppercase">
                      {o.payment_method} · <span className="font-semibold">{o.payment_status}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 capitalize">
                        {o.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                      {o.payment_status !== 'paid' && o.payment_status !== 'refunded' && (
                        <button
                          onClick={() => act.mutate({ url: `/store/orders/${o.id}/mark-cash-paid` })}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600 text-white text-xs"
                        >
                          <Banknote className="h-3 w-3" /> Confirm Cash
                        </button>
                      )}
                      {o.status === 'paid' && (
                        <button
                          onClick={() => act.mutate({ url: `/store/orders/${o.id}/approve` })}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-indigo-600 text-white text-xs"
                        >
                          <Printer className="h-3 w-3" /> Queue Print
                        </button>
                      )}
                      {o.status === 'processing' && (
                        <button
                          onClick={() => act.mutate({ url: `/store/orders/${o.id}/mark-ready` })}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 text-xs"
                        >
                          <CheckCircle2 className="h-3 w-3" /> Mark Ready
                        </button>
                      )}
                      {o.status === 'ready' && (
                        <button
                          onClick={() => act.mutate({ url: `/store/orders/${o.id}/mark-delivered` })}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-indigo-600 text-white text-xs"
                        >
                          Delivered
                        </button>
                      )}
                      {o.payment_status === 'paid' && (
                        <button
                          onClick={() => act.mutate({ url: `/store/orders/${o.id}/refund`, body: { reason: 'Customer request' } })}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-rose-600 border border-rose-200 dark:border-rose-900 text-xs"
                        >
                          Refund
                        </button>
                      )}
                    </td>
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
