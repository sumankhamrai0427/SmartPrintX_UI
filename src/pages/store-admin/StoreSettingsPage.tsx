import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Building2, Save, Sliders } from 'lucide-react';
import { api } from '../../services/api';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { storeNav } from './StoreDashboardPage';

const profileSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(7),
  address: z.string().optional().nullable(),
  gst_number: z.string().optional().nullable(),
  timezone: z.string().min(2),
});

const settingsSchema = z.object({
  allow_cash_payment: z.boolean(),
  allow_online_payment: z.boolean(),
  allow_customer_printer_selection: z.boolean(),
  auto_approve_paid_orders: z.boolean(),
  auto_queue_cash_orders: z.boolean(),
  retention_hours: z.coerce.number().min(1).max(720),
});

type ProfileForm = z.infer<typeof profileSchema>;
type SettingsForm = z.infer<typeof settingsSchema>;

export function StoreSettingsPage() {
  const qc = useQueryClient();
  const [toast, setToast] = useState<string | null>(null);

  const profileQuery = useQuery({
    queryKey: ['store-profile'],
    queryFn: async () => (await api.get('/store/profile')).data.data,
  });

  const settingsQuery = useQuery({
    queryKey: ['store-settings'],
    queryFn: async () => (await api.get('/store/settings')).data.data,
  });

  const profileForm = useForm<ProfileForm>({ resolver: zodResolver(profileSchema) });
  const settingsForm = useForm<SettingsForm>({ resolver: zodResolver(settingsSchema) });

  useEffect(() => {
    if (profileQuery.data) profileForm.reset(profileQuery.data);
  }, [profileQuery.data]);

  useEffect(() => {
    if (settingsQuery.data) settingsForm.reset(settingsQuery.data);
  }, [settingsQuery.data]);

  const updateProfile = useMutation({
    mutationFn: (values: ProfileForm) => api.put('/store/profile', values),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['store-profile'] });
      setToast('Store profile saved.');
    },
  });

  const updateSettings = useMutation({
    mutationFn: (values: SettingsForm) => api.put('/store/settings', values),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['store-settings'] });
      setToast('Store settings saved.');
    },
  });

  return (
    <DashboardLayout title="Store Admin" navItems={storeNav}>
      <div className="max-w-4xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Store Profile &amp; Settings</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Configure your shop identity, payment methods, and document retention policy.
          </p>
        </div>

        {toast && (
          <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-sm text-emerald-700 dark:text-emerald-300">
            {toast}
          </div>
        )}

        <form
          onSubmit={profileForm.handleSubmit((v) => updateProfile.mutate(v))}
          className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-4"
        >
          <div className="flex items-center gap-2 font-semibold">
            <Building2 className="h-5 w-5 text-indigo-600" />
            Store Profile
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Store Name</label>
              <input
                {...profileForm.register('name')}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Contact Email</label>
              <input
                {...profileForm.register('email')}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Phone</label>
              <input
                {...profileForm.register('phone')}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">GST Number (Optional)</label>
              <input
                {...profileForm.register('gst_number')}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium mb-1">Address</label>
              <textarea
                rows={2}
                {...profileForm.register('address')}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={updateProfile.isPending}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
          >
            <Save className="h-4 w-4" />
            {updateProfile.isPending ? 'Saving...' : 'Save Profile'}
          </button>
        </form>

        <form
          onSubmit={settingsForm.handleSubmit((v) => updateSettings.mutate(v))}
          className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-4"
        >
          <div className="flex items-center gap-2 font-semibold">
            <Sliders className="h-5 w-5 text-indigo-600" />
            Operational Settings
          </div>

          <div className="grid sm:grid-cols-2 gap-3 text-sm">
            <label className="flex items-center gap-2.5 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
              <input type="checkbox" {...settingsForm.register('allow_cash_payment')} />
              <span>Allow Counter Cash Payment</span>
            </label>
            <label className="flex items-center gap-2.5 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
              <input type="checkbox" {...settingsForm.register('allow_online_payment')} />
              <span>Allow Online Payment (Razorpay)</span>
            </label>
            <label className="flex items-center gap-2.5 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
              <input type="checkbox" {...settingsForm.register('allow_customer_printer_selection')} />
              <span>Allow Customer Printer Selection</span>
            </label>
            <label className="flex items-center gap-2.5 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
              <input type="checkbox" {...settingsForm.register('auto_approve_paid_orders')} />
              <span>Auto-Queue Paid Orders</span>
            </label>
            <label className="flex items-center gap-2.5 p-3 rounded-lg border border-indigo-200 dark:border-indigo-900 bg-indigo-50/50 dark:bg-indigo-950/20 sm:col-span-2">
              <input type="checkbox" {...settingsForm.register('auto_queue_cash_orders')} />
              <span>Auto-Print Cash Orders Immediately (Skip &ldquo;Confirm Cash&rdquo; click)</span>
            </label>
          </div>

          <div className="max-w-xs">
            <label className="block text-sm font-medium mb-1">File Retention (Hours)</label>
            <input
              type="number"
              {...settingsForm.register('retention_hours')}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={updateSettings.isPending}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
          >
            <Save className="h-4 w-4" />
            {updateSettings.isPending ? 'Saving...' : 'Save Settings'}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}
