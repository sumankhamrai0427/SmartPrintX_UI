import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Shield, UserPlus } from 'lucide-react';
import { api } from '../../services/api';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { storeNav } from './StoreDashboardPage';

const staffSchema = z.object({
  full_name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(7),
  password: z.string().min(8),
  role_code: z.enum(['store_manager', 'print_operator', 'cashier']),
});

type StaffForm = z.infer<typeof staffSchema>;

export function StaffManagementPage() {
  const qc = useQueryClient();
  const [selectedMember, setSelectedMember] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const staffQuery = useQuery({
    queryKey: ['store-staff'],
    queryFn: async () => (await api.get('/store/staff')).data.data,
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<StaffForm>({
    resolver: zodResolver(staffSchema),
    defaultValues: { role_code: 'print_operator' },
  });

  const createStaff = useMutation({
    mutationFn: (values: StaffForm) => api.post('/store/staff', values),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['store-staff'] });
      reset();
      setErrorMsg(null);
    },
    onError: (err: any) => setErrorMsg(err.response?.data?.message || 'Failed to add staff'),
  });

  const updateMember = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Record<string, unknown> }) =>
      api.patch(`/store/staff/${id}/permissions`, payload),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ['store-staff'] });
      setSelectedMember(res.data.data);
    },
  });

  const members = staffQuery.data?.members || [];
  const availablePermissions = staffQuery.data?.available_permissions || [];

  return (
    <DashboardLayout title="Store Admin" navItems={storeNav}>
      <div className="max-w-5xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Staff &amp; Access Control</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Add store employees and customize their granular permissions.
          </p>
        </div>

        {/* Add Staff Form */}
        <form
          onSubmit={handleSubmit((v) => createStaff.mutate(v))}
          className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-4"
        >
          <div className="flex items-center gap-2 font-semibold">
            <UserPlus className="h-5 w-5 text-indigo-600" />
            Add Employee
          </div>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-sm text-rose-700 dark:text-rose-300">
              {errorMsg}
            </div>
          )}

          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div>
              <input
                {...register('full_name')}
                placeholder="Full Name"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
              {errors.full_name && <p className="text-xs text-rose-600 mt-1">{errors.full_name.message}</p>}
            </div>
            <div>
              <input
                {...register('email')}
                placeholder="Email"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
              {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <input
                {...register('phone')}
                placeholder="Phone"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>
            <div>
              <input
                type="password"
                {...register('password')}
                placeholder="Min 8-char password"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>
            <div className="flex gap-2">
              <select
                {...register('role_code')}
                className="flex-1 px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              >
                <option value="store_manager">Store Manager</option>
                <option value="print_operator">Print Operator</option>
                <option value="cashier">Cashier</option>
              </select>
              <button
                type="submit"
                disabled={createStaff.isPending}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
              >
                Add
              </button>
            </div>
          </div>
        </form>

        {/* Staff List */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3 font-semibold">Employee</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {members.map((m: any) => (
                <tr key={m.id}>
                  <td className="px-4 py-3">
                    <div className="font-medium">{m.full_name}</div>
                    <div className="text-xs text-slate-500">{m.email}</div>
                  </td>
                  <td className="px-4 py-3">{m.role_name}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        m.is_active
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      {m.is_active ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    {m.role_code !== 'store_owner' && (
                      <>
                        <button
                          onClick={() => setSelectedMember(m)}
                          className="px-3 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          Permissions
                        </button>
                        <button
                          onClick={() => updateMember.mutate({ id: m.id, payload: { is_active: !m.is_active } })}
                          className="px-3 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          {m.is_active ? 'Disable' : 'Enable'}
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Custom Permissions Editor */}
        {selectedMember && (
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-indigo-200 dark:border-indigo-900 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-semibold">
                <Shield className="h-5 w-5 text-indigo-600" />
                Permissions for {selectedMember.full_name}
              </div>
              <button
                onClick={() => setSelectedMember(null)}
                className="text-xs text-slate-500 hover:text-slate-800"
              >
                Close
              </button>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-sm">
              {availablePermissions.map((p: any) => {
                const enabled = selectedMember.effective_permissions.includes(p.code);
                return (
                  <label
                    key={p.code}
                    className="flex items-start gap-2 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={enabled}
                      onChange={(e) => {
                        const nextCustom = {
                          ...(selectedMember.custom_permissions || {}),
                          [p.code]: e.target.checked,
                        };
                        updateMember.mutate({
                          id: selectedMember.id,
                          payload: { custom_permissions: nextCustom },
                        });
                      }}
                    />
                    <div>
                      <div className="font-mono text-xs font-semibold">{p.code}</div>
                      <div className="text-xs text-slate-500">{p.description}</div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
