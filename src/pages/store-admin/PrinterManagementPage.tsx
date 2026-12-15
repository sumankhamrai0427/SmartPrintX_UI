import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Cpu, KeyRound, Printer, Save, ShieldOff, Sliders } from 'lucide-react';
import { api } from '../../services/api';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { storeNav } from './StoreDashboardPage';

export function PrinterManagementPage() {
  const qc = useQueryClient();
  const [pairingInfo, setPairingInfo] = useState<{ pairing_code: string; expires_at: string } | null>(null);
  const [editingPrinter, setEditingPrinter] = useState<any | null>(null);
  const [formState, setFormState] = useState<any>(null);

  const agentsQuery = useQuery({
    queryKey: ['store-agents'],
    queryFn: async () => (await api.get('/store/agents')).data.data,
  });

  const printersQuery = useQuery({
    queryKey: ['store-printers'],
    queryFn: async () => (await api.get('/store/printers')).data.data,
  });

  const generatePairing = useMutation({
    mutationFn: () => api.post('/store/agents/pairing-token'),
    onSuccess: (res) => setPairingInfo(res.data.data),
  });

  const revokeAgent = useMutation({
    mutationFn: (id: number) => api.post(`/store/agents/${id}/revoke`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['store-agents'] }),
  });

  const saveConfig = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: any }) => api.put(`/store/printers/${id}/config`, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['store-printers'] });
      setEditingPrinter(null);
      setFormState(null);
    },
  });

  const openEditor = (p: any) => {
    setEditingPrinter(p);
    setFormState({
      display_name: p.display_name,
      category: p.category,
      priority: p.priority,
      is_default: p.is_default,
      is_enabled: p.is_enabled,
      default_paper_size: p.configuration?.default_paper_size || 'A4',
      default_orientation: p.configuration?.default_orientation || 'portrait',
      default_color_mode: p.configuration?.default_color_mode || 'bw',
      default_duplex_mode: p.configuration?.default_duplex_mode || 'single',
      default_quality: p.configuration?.default_quality || 'normal',
      density_mode: p.configuration?.density_mode || 'normal',
      toner_save: p.configuration?.toner_save || false,
      preprocessing_settings: p.configuration?.preprocessing_settings || { brightness: 0, contrast: 0, saturation: 0 },
      customer_allowed_options: p.configuration?.customer_allowed_options || {
        allow_color: Boolean(p.capabilities?.supports_color),
        allow_duplex: Boolean(p.capabilities?.supports_duplex),
        allow_page_range: true,
        allow_quality: true,
      },
    });
  };

  const agents = agentsQuery.data || [];
  const printers = printersQuery.data || [];

  return (
    <DashboardLayout title="Store Admin" navItems={storeNav}>
      <div className="max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Printers &amp; Windows Agents</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Pair your shop Windows PC, inspect real driver capabilities, and configure printer defaults.
            </p>
          </div>
          <button
            onClick={() => generatePairing.mutate()}
            disabled={generatePairing.isPending}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
          >
            <KeyRound className="h-4 w-4" />
            {generatePairing.isPending ? 'Generating...' : 'Generate Agent Pairing Code'}
          </button>
        </div>

        {pairingInfo && (
          <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900 space-y-1">
            <div className="text-sm font-semibold text-indigo-900 dark:text-indigo-200">
              Pairing Code: <span className="font-mono text-base select-all">{pairingInfo.pairing_code}</span>
            </div>
            <div className="text-xs text-indigo-700 dark:text-indigo-300">
              Run on shop Windows PC: <code className="font-mono">SmartPrintX.Agent.exe --pair {pairingInfo.pairing_code}</code>
            </div>
          </div>
        )}

        {/* Agents */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
          <div className="flex items-center gap-2 font-semibold text-sm">
            <Cpu className="h-4 w-4 text-indigo-600" /> Connected Print Agents
          </div>
          {agents.length === 0 ? (
            <p className="text-sm text-slate-500">No Windows Print Agents paired yet.</p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {agents.map((a: any) => (
                <div
                  key={a.id}
                  className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between"
                >
                  <div>
                    <div className="font-medium text-sm">{a.name}</div>
                    <div className="text-xs text-slate-500">
                      {a.hostname} · v{a.agent_version} · {a.printer_count} printers
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        a.status === 'online'
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                      }`}
                    >
                      {a.status}
                    </span>
                    {a.status !== 'revoked' && (
                      <button
                        onClick={() => revokeAgent.mutate(a.id)}
                        title="Revoke Agent"
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                      >
                        <ShieldOff className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Printers */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex items-center gap-2 font-semibold text-sm">
            <Printer className="h-4 w-4 text-indigo-600" /> Discovered Windows Printers
          </div>
          {printers.length === 0 ? (
            <p className="text-sm text-slate-500">Pair an agent to automatically discover Windows printers.</p>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {printers.map((p: any) => (
                <div key={p.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-semibold flex items-center gap-2">
                        {p.display_name}
                        {p.is_default && (
                          <span className="px-2 py-0.5 text-[10px] rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                            DEFAULT
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 font-mono">{p.physical_name}</div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        p.connection_status === 'online'
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                      }`}
                    >
                      {p.connection_status}
                    </span>
                  </div>

                  {p.capabilities && (
                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                      <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                        {p.capabilities.supports_color ? 'Colour + B&W' : 'B&W Only'}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                        {p.capabilities.supports_duplex ? 'Duplex Supported' : 'Single-Side Only'}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                        {p.capabilities.hardware_density_supported ? 'Hardware Density' : 'Software Density Fallback'}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                        Papers: {(p.capabilities.supported_paper_sizes || []).join(', ')}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-end">
                    <button
                      onClick={() => openEditor(p)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Sliders className="h-3.5 w-3.5" /> Configure
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Printer Config Panel */}
        {editingPrinter && formState && (
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-indigo-300 dark:border-indigo-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold">Configure: {editingPrinter.physical_name}</h2>
              <button onClick={() => setEditingPrinter(null)} className="text-xs text-slate-500">
                Cancel
              </button>
            </div>

            <div className="grid sm:grid-cols-3 gap-4 text-sm">
              <div>
                <label className="block text-xs font-medium mb-1">Display Name</label>
                <input
                  value={formState.display_name}
                  onChange={(e) => setFormState({ ...formState, display_name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Category</label>
                <select
                  value={formState.category}
                  onChange={(e) => setFormState({ ...formState, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  <option value="bw_laser">B&amp;W Laser</option>
                  <option value="colour_laser">Colour Laser</option>
                  <option value="inkjet">Inkjet</option>
                  <option value="photo">Photo Printer</option>
                  <option value="a3">A3 Printer</option>
                  <option value="a4">A4 Printer</option>
                  <option value="multifunction">Multifunction</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Default Paper</label>
                <select
                  value={formState.default_paper_size}
                  onChange={(e) => setFormState({ ...formState, default_paper_size: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  {(editingPrinter.capabilities?.supported_paper_sizes || ['A4']).map((s: string) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Default Colour</label>
                <select
                  value={formState.default_color_mode}
                  onChange={(e) => setFormState({ ...formState, default_color_mode: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  <option value="bw">Black &amp; White</option>
                  {editingPrinter.capabilities?.supports_color && <option value="color">Colour</option>}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Default Duplex</label>
                <select
                  value={formState.default_duplex_mode}
                  onChange={(e) => setFormState({ ...formState, default_duplex_mode: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  <option value="single">Single Side</option>
                  {editingPrinter.capabilities?.supports_duplex && (
                    <>
                      <option value="long_edge">Duplex (Long Edge)</option>
                      <option value="short_edge">Duplex (Short Edge)</option>
                    </>
                  )}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Density ({editingPrinter.capabilities?.hardware_density_supported ? 'Driver' : 'Software Fallback'})
                </label>
                <select
                  value={formState.density_mode}
                  onChange={(e) => setFormState({ ...formState, density_mode: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  <option value="light">Light</option>
                  <option value="normal">Normal</option>
                  <option value="dark">Dark</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formState.is_enabled}
                  onChange={(e) => setFormState({ ...formState, is_enabled: e.target.checked })}
                />
                Enabled
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formState.is_default}
                  onChange={(e) => setFormState({ ...formState, is_default: e.target.checked })}
                />
                Default Printer
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formState.toner_save}
                  onChange={(e) => setFormState({ ...formState, toner_save: e.target.checked })}
                />
                Toner Save
              </label>
            </div>

            <button
              onClick={() => saveConfig.mutate({ id: editingPrinter.id, payload: formState })}
              disabled={saveConfig.isPending}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
            >
              <Save className="h-4 w-4" /> {saveConfig.isPending ? 'Saving...' : 'Save Configuration'}
            </button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
