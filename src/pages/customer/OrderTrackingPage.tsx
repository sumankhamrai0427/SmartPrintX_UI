import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, Clock, Printer } from 'lucide-react';
import { api } from '../../services/api';

export function OrderTrackingPage() {
  const { storeSlug, orderNumber } = useParams<{ storeSlug: string; orderNumber: string }>();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  const trackQuery = useQuery({
    queryKey: ['track-order', storeSlug, orderNumber, token],
    queryFn: async () =>
      (await api.get(`/public/stores/${storeSlug}/orders/${orderNumber}/track?token=${encodeURIComponent(token)}`)).data
        .data,
    refetchInterval: 5000,
    enabled: Boolean(storeSlug && orderNumber && token),
  });

  if (trackQuery.isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  if (trackQuery.isError || !trackQuery.data) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center">
          <h1 className="text-xl font-bold text-rose-600">Order Not Found</h1>
          <p className="mt-2 text-sm text-slate-500">Check your tracking link or order number.</p>
        </div>
      </div>
    );
  }

  const order = trackQuery.data;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-8 px-4">
      <div className="max-w-xl mx-auto space-y-5">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs uppercase tracking-wider text-indigo-600 font-semibold">
                {order.store_name}
              </span>
              <h1 className="text-xl font-bold font-mono">{order.order_number}</h1>
            </div>
            <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600">
              <Printer className="h-6 w-6" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-500">Order Status</div>
              <div className="font-semibold mt-0.5 flex items-center gap-1.5 capitalize">
                {order.status === 'ready' || order.status === 'delivered' ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                ) : (
                  <Clock className="h-4 w-4 text-amber-500" />
                )}
                {order.status.replace('_', ' ')}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-500">Total Amount</div>
              <div className="font-bold mt-0.5">
                ₹{order.total_amount} <span className="text-xs font-normal uppercase">({order.payment_status})</span>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-2">
            <h2 className="text-sm font-semibold">Documents ({order.items.length})</h2>
            {order.items.map((item: any) => (
              <div
                key={item.id}
                className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950"
              >
                <div>
                  <div className="font-medium text-sm">{item.filename}</div>
                  <div className="text-slate-500">
                    {item.paper_size} · {item.color_mode.toUpperCase()} · {item.duplex_mode} · {item.copies} copy/copies
                    ({item.physical_sheets_count} sheets)
                  </div>
                </div>
                <div className="font-mono font-semibold text-sm">₹{item.line_total}</div>
              </div>
            ))}
          </div>

          <Link
            to={`/s/${storeSlug}`}
            className="block text-center py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Print More Documents
          </Link>
        </div>
      </div>
    </div>
  );
}
