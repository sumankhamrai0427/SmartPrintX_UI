import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { CheckCircle2, FileText, MapPin, Phone, Printer, Trash2, UploadCloud } from 'lucide-react';
import { api } from '../../services/api';

interface UploadedItem {
  file_id: number;
  original_filename: string;
  file_size_bytes: number;
  page_count: number;
  upload_token: string;
  paper_size: string;
  color_mode: 'bw' | 'color';
  duplex_mode: 'single' | 'long_edge' | 'short_edge';
  orientation: 'portrait' | 'landscape';
  quality: 'draft' | 'normal' | 'high';
  copies: number;
  page_range: string;
}

export function CustomerStorePage() {
  const { storeSlug } = useParams<{ storeSlug: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const qrToken = searchParams.get('qr');

  const [items, setItems] = useState<UploadedItem[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'razorpay'>('cash');
  const [quote, setQuote] = useState<any | null>(null);

  const storeQuery = useQuery({
    queryKey: ['public-store', storeSlug, qrToken],
    queryFn: async () => {
      const qs = qrToken ? `?qr=${encodeURIComponent(qrToken)}` : '';
      return (await api.get(`/public/stores/${storeSlug}${qs}`)).data.data;
    },
    enabled: Boolean(storeSlug),
    retry: false,
  });

  useEffect(() => {
    if (items.length === 0) {
      setQuote(null);
      return;
    }
    api
      .post(`/public/stores/${storeSlug}/quote`, {
        items: items.map((i) => ({
          file_id: i.file_id,
          upload_token: i.upload_token,
          paper_size: i.paper_size,
          color_mode: i.color_mode,
          duplex_mode: i.duplex_mode,
          orientation: i.orientation,
          quality: i.quality,
          copies: i.copies,
          page_range: i.page_range,
        })),
      })
      .then((res) => {
        setQuote(res.data.data);
        setUploadError(null);
      })
      .catch((err) => setUploadError(err.response?.data?.message || 'Unable to calculate price'));
  }, [items, storeSlug]);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploading(true);
    setUploadError(null);
    try {
      for (const file of Array.from(fileList)) {
        const fd = new FormData();
        fd.append('file', file);
        const res = await api.post(`/public/stores/${storeSlug}/upload`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        const d = res.data.data;
        setItems((prev) => [
          ...prev,
          {
            ...d,
            paper_size: 'A4',
            color_mode: 'bw',
            duplex_mode: 'single',
            orientation: 'portrait',
            quality: 'normal',
            copies: 1,
            page_range: 'all',
          },
        ]);
      }
    } catch (err: any) {
      setUploadError(err.response?.data?.message || 'File upload failed');
    } finally {
      setUploading(false);
    }
  };

  const submitOrder = useMutation({
    mutationFn: () =>
      api.post(`/public/stores/${storeSlug}/orders`, {
        customer_name: customerName || undefined,
        customer_phone: customerPhone || undefined,
        payment_method: paymentMethod,
        items: items.map((i) => ({
          file_id: i.file_id,
          upload_token: i.upload_token,
          paper_size: i.paper_size,
          color_mode: i.color_mode,
          duplex_mode: i.duplex_mode,
          orientation: i.orientation,
          quality: i.quality,
          copies: i.copies,
          page_range: i.page_range,
        })),
      }),
    onSuccess: (res) => {
      const order = res.data.data;
      navigate(`/s/${storeSlug}/track/${order.order_number}?token=${encodeURIComponent(order.tracking_token)}`);
    },
    onError: (err: any) => setUploadError(err.response?.data?.message || 'Failed to place order'),
  });

  if (storeQuery.isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  if (storeQuery.isError || !storeQuery.data) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center">
          <h1 className="text-xl font-bold text-rose-600">Store or QR Unavailable</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            This print shop QR code is invalid, deactivated, or the store is currently inactive.
          </p>
        </div>
      </div>
    );
  }

  const { store, payment_methods, capabilities } = storeQuery.data;

  const updateItem = (idx: number, patch: Partial<UploadedItem>) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-6 px-4">
      <div className="max-w-2xl mx-auto space-y-5">
        {/* Store Header */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-600 text-white">
              <Printer className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                SmartPrintX · No-Login QR Print
              </span>
              <h1 className="text-lg font-bold">{store.name}</h1>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500 dark:text-slate-400">
            {store.address && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" /> {store.address}
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <Phone className="h-3.5 w-3.5" /> {store.phone}
            </span>
            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
              <CheckCircle2 className="h-3.5 w-3.5" /> Instant Guest Print
            </span>
          </div>
        </div>

        {/* File Upload Dropzone */}
        <label className="block bg-white dark:bg-slate-900 rounded-2xl border-2 border-dashed border-indigo-300 dark:border-indigo-800 p-7 text-center cursor-pointer hover:border-indigo-500 transition-colors">
          <input
            type="file"
            multiple
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
          <UploadCloud className="h-9 w-9 text-indigo-600 mx-auto mb-2" />
          <div className="font-semibold text-sm">
            {uploading ? 'Uploading & inspecting document...' : 'Tap to upload or drag & drop documents'}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Supported: {(capabilities?.supported_formats || ['pdf', 'jpg', 'png', 'txt']).join(', ').toUpperCase()}
          </p>
        </label>

        {uploadError && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-sm text-rose-700 dark:text-rose-300">
            {uploadError}
          </div>
        )}

        {/* Per-Document Configuration */}
        {items.map((item, idx) => (
          <div
            key={item.file_id}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={`/api/v1/public/stores/${storeSlug}/files/${item.file_id}/preview?page=1&token=${encodeURIComponent(
                    item.upload_token
                  )}`}
                  alt={item.original_filename}
                  className="w-14 h-16 object-cover rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100"
                />
                <div>
                  <div className="font-semibold text-sm flex items-center gap-1.5">
                    <FileText className="h-4 w-4 text-indigo-600" />
                    {item.original_filename}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {item.page_count} page{item.page_count > 1 ? 's' : ''} ·{' '}
                    {Math.max(1, Math.round(item.file_size_bytes / 1024))} KB
                  </div>
                </div>
              </div>
              <button
                onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block font-medium mb-1">Paper Size</label>
                <select
                  value={item.paper_size}
                  onChange={(e) => updateItem(idx, { paper_size: e.target.value })}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  {(capabilities?.supported_paper_sizes || ['A4']).map((s: string) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">Colour</label>
                <select
                  value={item.color_mode}
                  onChange={(e) => updateItem(idx, { color_mode: e.target.value as 'bw' | 'color' })}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  <option value="bw">Black &amp; White</option>
                  {capabilities?.supports_color && <option value="color">Colour</option>}
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">Sides</label>
                <select
                  value={item.duplex_mode}
                  onChange={(e) => updateItem(idx, { duplex_mode: e.target.value as any })}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  <option value="single">Single Side</option>
                  {capabilities?.supports_duplex && (
                    <>
                      <option value="long_edge">Double Side (Long)</option>
                      <option value="short_edge">Double Side (Short)</option>
                    </>
                  )}
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">Copies</label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={item.copies}
                  onChange={(e) => updateItem(idx, { copies: Math.max(1, Number(e.target.value) || 1) })}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Page Range</label>
                <input
                  value={item.page_range}
                  onChange={(e) => updateItem(idx, { page_range: e.target.value })}
                  placeholder="all or 1-3, 5"
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Quality</label>
                <select
                  value={item.quality}
                  onChange={(e) => updateItem(idx, { quality: e.target.value as any })}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  <option value="draft">Draft</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>
          </div>
        ))}

        {/* Summary & Checkout */}
        {items.length > 0 && quote && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-indigo-200 dark:border-indigo-900 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Estimated Total</span>
              <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                ₹{quote.total_amount}
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              <input
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your Name (optional)"
                className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <input
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Phone Number (optional)"
                className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>

            <div className="flex flex-wrap gap-3 text-sm">
              {payment_methods.cash && (
                <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 cursor-pointer">
                  <input
                    type="radio"
                    checked={paymentMethod === 'cash'}
                    onChange={() => setPaymentMethod('cash')}
                  />
                  Pay Cash at Counter
                </label>
              )}
              {payment_methods.online && (
                <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 cursor-pointer">
                  <input
                    type="radio"
                    checked={paymentMethod === 'razorpay'}
                    onChange={() => setPaymentMethod('razorpay')}
                  />
                  Pay Online (Razorpay)
                </label>
              )}
            </div>

            <button
              onClick={() => submitOrder.mutate()}
              disabled={submitOrder.isPending}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition-colors"
            >
              {submitOrder.isPending ? 'Submitting Order...' : `Submit Print Order · ₹${quote.total_amount}`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
