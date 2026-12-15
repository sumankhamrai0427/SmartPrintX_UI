import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { IndianRupee, Plus, Trash2 } from 'lucide-react';
import { api } from '../../services/api';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { storeNav } from './StoreDashboardPage';

export function PricingManagementPage() {
  const qc = useQueryClient();
  const [paperSize, setPaperSize] = useState('A4');
  const [colorMode, setColorMode] = useState<'bw' | 'color'>('bw');
  const [duplexMode, setDuplexMode] = useState<'single' | 'double'>('single');
  const [quality, setQuality] = useState<'draft' | 'normal' | 'high'>('normal');
  const [rate, setRate] = useState('2.00');

  const pricingQuery = useQuery({
    queryKey: ['store-pricing'],
    queryFn: async () => (await api.get('/store/pricing')).data.data,
  });

  const addRule = useMutation({
    mutationFn: () =>
      api.post('/store/pricing/rules', {
        paper_size: paperSize,
        color_mode: colorMode,
        duplex_mode: duplexMode,
        quality,
        rate_per_page_side: rate,
        sheet_surcharge: '0.00',
        is_active: true,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['store-pricing'] }),
  });

  const deleteRule = useMutation({
    mutationFn: (id: number) => api.delete(`/store/pricing/rules/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['store-pricing'] }),
  });

  const rules = pricingQuery.data?.rules || [];

  return (
    <DashboardLayout title="Store Admin" navItems={storeNav}>
      <div className="max-w-5xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dynamic Pricing Rules</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Configure per-side rates by paper size, colour mode, duplex, and quality. Backend always enforces these
            rates.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex items-center gap-2 font-semibold text-sm">
            <IndianRupee className="h-4 w-4 text-indigo-600" /> Add Pricing Rule
          </div>
          <div className="grid sm:grid-cols-6 gap-3 text-sm">
            <select
              value={paperSize}
              onChange={(e) => setPaperSize(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            >
              <option value="A4">A4</option>
              <option value="A3">A3</option>
              <option value="A5">A5</option>
              <option value="LEGAL">LEGAL</option>
              <option value="LETTER">LETTER</option>
              <option value="4X6">4X6 Photo</option>
            </select>
            <select
              value={colorMode}
              onChange={(e) => setColorMode(e.target.value as 'bw' | 'color')}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            >
              <option value="bw">B&amp;W</option>
              <option value="color">Colour</option>
            </select>
            <select
              value={duplexMode}
              onChange={(e) => setDuplexMode(e.target.value as 'single' | 'double')}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            >
              <option value="single">Single Side</option>
              <option value="double">Double Side</option>
            </select>
            <select
              value={quality}
              onChange={(e) => setQuality(e.target.value as 'draft' | 'normal' | 'high')}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            >
              <option value="draft">Draft</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
            </select>
            <input
              type="number"
              step="0.50"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              placeholder="Rate/side"
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <button
              onClick={() => addRule.mutate()}
              disabled={addRule.isPending}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium"
            >
              <Plus className="h-4 w-4" /> Add
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3 font-semibold">Paper Size</th>
                <th className="px-4 py-3 font-semibold">Colour</th>
                <th className="px-4 py-3 font-semibold">Duplex</th>
                <th className="px-4 py-3 font-semibold">Quality</th>
                <th className="px-4 py-3 font-semibold">Rate / Side</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {rules.map((r: any) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-medium">{r.paper_size}</td>
                  <td className="px-4 py-3">{r.color_mode === 'bw' ? 'B&W' : 'Colour'}</td>
                  <td className="px-4 py-3 capitalize">{r.duplex_mode}</td>
                  <td className="px-4 py-3 capitalize">{r.quality}</td>
                  <td className="px-4 py-3 font-mono">₹{r.rate_per_page_side}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => deleteRule.mutate(r.id)}
                      className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
