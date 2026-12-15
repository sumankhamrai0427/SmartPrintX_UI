import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, ExternalLink, Power, Printer, RefreshCw } from 'lucide-react';
import { api } from '../../services/api';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { storeNav } from './StoreDashboardPage';

export function QrManagementPage() {
  const qc = useQueryClient();
  const [svgPreview, setSvgPreview] = useState<string | null>(null);

  const qrQuery = useQuery({
    queryKey: ['store-qrs'],
    queryFn: async () => (await api.get('/store/qr')).data.data,
  });

  const qrs = qrQuery.data || [];
  const activeQr = qrs.find((q: any) => q.is_active) || qrs[0];

  useEffect(() => {
    if (!activeQr) return;
    api
      .get(`/store/qr/${activeQr.id}/download?format=svg`, { responseType: 'text' })
      .then((res) => setSvgPreview(res.data))
      .catch(() => setSvgPreview(null));
  }, [activeQr?.id]);

  const regenerate = useMutation({
    mutationFn: () => api.post('/store/qr/regenerate'),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['store-qrs'] }),
  });

  const toggleQr = useMutation({
    mutationFn: (id: number) => api.patch(`/store/qr/${id}/toggle`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['store-qrs'] }),
  });

  const handleDownload = async (id: number, format: 'png' | 'svg') => {
    const res = await api.get(`/store/qr/${id}/download?format=${format}`, { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smartprintx-qr-${id}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout title="Store Admin" navItems={storeNav}>
      <div className="max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Store QR Code Management</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Print and display this QR at your shop counter so customers can print without logging in.
            </p>
          </div>
          <button
            onClick={() => regenerate.mutate()}
            disabled={regenerate.isPending}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
          >
            <RefreshCw className="h-4 w-4" />
            {regenerate.isPending ? 'Regenerating...' : 'Regenerate QR'}
          </button>
        </div>

        {activeQr && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 grid md:grid-cols-2 gap-6 items-center">
            <div className="flex flex-col items-center justify-center p-6 rounded-xl bg-white border border-slate-200">
              {svgPreview ? (
                <div className="w-52 h-52 [&>svg]:w-full [&>svg]:h-full" dangerouslySetInnerHTML={{ __html: svgPreview }} />
              ) : (
                <div className="w-52 h-52 flex items-center justify-center text-xs text-slate-400">Loading QR...</div>
              )}
              <p className="mt-3 text-xs font-semibold text-slate-700">Scan to Print · SmartPrintX</p>
            </div>

            <div className="space-y-4">
              <div>
                <div className="text-xs uppercase tracking-wider text-slate-500">Status</div>
                <span
                  className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    activeQr.is_active
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                  }`}
                >
                  {activeQr.is_active ? 'Active' : 'Deactivated'}
                </span>
              </div>

              <div>
                <div className="text-xs uppercase tracking-wider text-slate-500">Customer URL</div>
                <a
                  href={activeQr.target_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-flex items-center gap-1.5 text-sm text-indigo-600 dark:text-indigo-400 break-all hover:underline"
                >
                  {activeQr.target_url}
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                </a>
              </div>

              <div className="text-sm">
                <span className="text-slate-500">Total Scans:</span>{' '}
                <span className="font-bold">{activeQr.scan_count}</span>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <button
                  onClick={() => handleDownload(activeQr.id, 'png')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Download className="h-4 w-4" /> PNG
                </button>
                <button
                  onClick={() => handleDownload(activeQr.id, 'svg')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Download className="h-4 w-4" /> SVG
                </button>
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Printer className="h-4 w-4" /> Print Poster
                </button>
                <button
                  onClick={() => toggleQr.mutate(activeQr.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Power className="h-4 w-4" /> {activeQr.is_active ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
