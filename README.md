# SmartPrintX UI (Frontend)

**By Smart Computer & Photography** — *Print Smarter. Manage Everything.*

React + TypeScript + Vite + Tailwind CSS frontend for SmartPrintX, including:
- **Public Landing Page** (`/`)
- **Zero-Login Customer QR Print App** (`/s/:storeSlug` & `/s/:storeSlug/track/:orderNumber`)
- **Store Admin Dashboard** (`/admin/*` — Print Queue, Printers & Agents, Dynamic Pricing, QR Management, Staff RBAC, Audit Logs, Settings)
- **Super Admin Control Plane** (`/super-admin`)

## Tech Stack
- React 19, TypeScript, Vite 6
- Tailwind CSS v4 (Light & Dark mode)
- React Router, TanStack Query, Axios (with JWT refresh-token rotation)
- React Hook Form + Zod, Lucide Icons, Recharts

## Local Setup

1. Install dependencies:
   ```powershell
   npm install
   ```
2. Start the development server:
   ```powershell
   npm run dev
   ```
   App runs at `http://localhost:5173` (proxies `/api` requests to `http://127.0.0.1:5000`).

## Production Build
```powershell
npm run build
```
Outputs static assets to `dist/` (ready for Cloudflare Pages).
