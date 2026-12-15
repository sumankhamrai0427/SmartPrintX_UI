import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Cpu,
  FileText,
  IndianRupee,
  Lock,
  Moon,
  Printer,
  QrCode,
  ShieldCheck,
  Smartphone,
  Sun,
  UploadCloud,
  Zap,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const steps = [
  {
    step: '01',
    title: 'Scan Shop QR Code',
    desc: 'Customers scan the print shop QR poster with any phone camera — no app download or login required.',
    icon: QrCode,
  },
  {
    step: '02',
    title: 'Upload & Preview Files',
    desc: 'Upload PDF, JPG, PNG, DOCX, XLSX, PPTX, or TXT. Automatic page count & live preview.',
    icon: UploadCloud,
  },
  {
    step: '03',
    title: 'Configure & See Live Price',
    desc: 'Choose B&W/Colour, Single/Double side, A4/A3/Photo, copies, and page range with instant pricing.',
    icon: IndianRupee,
  },
  {
    step: '04',
    title: 'Pay & Collect Prints',
    desc: 'Pay via Razorpay or Counter Cash. Windows Print Agent prints automatically and tracks live status.',
    icon: Printer,
  },
];

const pillars = [
  {
    title: 'Zero-Login Customer QR App',
    badge: 'For Walk-In Customers',
    icon: Smartphone,
    points: [
      'Opens directly from shop QR URL (/s/store-slug)',
      'Multi-file upload with per-document print settings',
      'Only shows options supported by the shop printer',
      'Live job tracking number without creating an account',
    ],
  },
  {
    title: 'Multi-Store Admin Dashboard',
    badge: 'For Print Shop Owners',
    icon: Building2,
    points: [
      'Strict store-level data isolation & staff RBAC',
      'Dynamic pricing per paper size, duplex, colour & quality',
      'Live print queue with Pause, Retry, Reprint & Audit logs',
      'QR poster generator, scan analytics & revenue reports',
    ],
  },
  {
    title: 'Windows Desktop Print Agent',
    badge: 'SmartPrintX.Agent (.NET)',
    icon: Cpu,
    points: [
      'Outbound HTTPS only — no router port forwarding needed',
      'Detects real Windows driver & PrintCapabilities XML',
      'Idempotent job leasing prevents duplicate physical prints',
      'Monitors Windows Print Spooler until physical completion',
    ],
  },
];

export function LandingPage() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Navbar */}
      <header className="sticky top-0 z-30 backdrop-blur bg-white/85 dark:bg-slate-900/85 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-600 text-white">
              <Printer className="h-5 w-5" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight">SmartPrintX</span>
              <span className="hidden sm:inline text-xs text-slate-500 dark:text-slate-400 ml-2">
                By Smart Computer &amp; Photography
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#how-it-works" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              How It Works
            </a>
            <a href="#platform" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              Platform
            </a>
            <a href="#security" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              Security &amp; Printing
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
            <Link
              to="/login"
              className="px-3.5 py-2 rounded-lg text-sm font-medium border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 rounded-lg text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              Register Store
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 sm:py-24 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300 mb-5">
              <Zap className="h-3.5 w-3.5" />
              QR-Based Smart Printing &amp; Multi-Store SaaS
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Print Smarter.{' '}
              <span className="text-indigo-600 dark:text-indigo-400">Manage Everything.</span>
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              Turn any print or xerox shop into an automated smart print studio. Customers scan your shop QR code,
              upload documents without logging in, see live pricing, and collect prints executed directly by your
              Windows Print Agent.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-sm transition-colors"
              >
                Start Your Print Store
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-sm"
              >
                Admin / Staff Login
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> No customer app or login needed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Real Windows Spooler integration
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Multi-store tenant isolation
              </span>
            </div>
          </div>

          {/* Right Visual Summary Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <p className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
                  End-to-End Print Flow
                </p>
                <h2 className="text-lg font-bold mt-0.5">Smart Computer &amp; Photography</h2>
              </div>
              <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
                <QrCode className="h-6 w-6" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400">Supported Formats</div>
                <div className="font-semibold mt-1">PDF, JPG, PNG, DOCX, XLSX, PPTX, TXT</div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400">Paper &amp; Colour</div>
                <div className="font-semibold mt-1">A4, A3, A5, Legal, 4x6 Photo · B&amp;W / Colour</div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400">Pricing Engine</div>
                <div className="font-semibold mt-1">Backend-Verified Duplex &amp; Sheet Math</div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400">Job Protection</div>
                <div className="font-semibold mt-1">Idempotent Lease · Zero Duplicate Prints</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-16 px-4 sm:px-6 bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold tracking-tight">How Walk-In QR Printing Works</h2>
            <p className="mt-2 text-slate-600 dark:text-slate-400">
              Customers go from scanning your shop QR code to collecting their printed pages in four simple steps — no
              signup required.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-2.5 rounded-xl bg-indigo-600 text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="font-bold text-base mb-2">{item.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3 Core Pillars */}
      <section id="platform" className="py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold tracking-tight">Complete Printing Business Ecosystem</h2>
            <p className="mt-2 text-slate-600 dark:text-slate-400">
              Built as a multi-store SaaS combining customer self-service, shop administration, and local Windows
              printer automation.
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        {pillar.badge}
                      </span>
                      <h3 className="font-bold text-lg">{pillar.title}</h3>
                    </div>
                  </div>
                  <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                    {pillar.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Security & Engineering Guarantees */}
      <section id="security" className="py-14 px-4 sm:px-6 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-6">
          <div className="flex items-start gap-3">
            <Lock className="h-5 w-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-1" />
            <div>
              <h4 className="font-semibold">Private Document Storage</h4>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Customer files are never public, never modified, and served only via short-lived signed URLs.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-1" />
            <div>
              <h4 className="font-semibold">Backend-Verified Pricing &amp; Payments</h4>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Every order total and Razorpay webhook signature is verified server-side before queuing print jobs.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <FileText className="h-5 w-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-1" />
            <div>
              <h4 className="font-semibold">Explicit Print State Machine</h4>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Tracks Pending → Paid → Queued → Assigned → Downloading → Printing → Completed with full audit logs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 sm:px-6 border-t border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
        © {new Date().getFullYear()} SmartPrintX · By Smart Computer &amp; Photography · Print Smarter. Manage Everything.
      </footer>
    </div>
  );
}
