# Tokenpage Admin UI

A production-quality admin dashboard for the **Tokenpage** Microsoft authentication service. Provides a secure, premium interface for managing tenants, users, identities, refresh tokens, and authentication audit events.

---

## Quick Start

```bash
cd admin-ui
npm install
cp .env.example .env
npm run dev
```

Then open: **http://localhost:5174**

---

## Connecting to the Backend

The backend should be running locally at:

```bash
# From project root
npm run dev
# Serves API at http://localhost:3000
```

On first load, the UI will present a secure setup screen. Enter:
- **API Base URL**: `http://localhost:3000` (or your staging/prod URL)
- **Admin API Key**: Your privileged admin key

The admin key is **never** stored in environment variables. It is held in memory (or optionally in localStorage if "Remember" is checked).

---

## Environment Configuration

Copy `.env.example` to `.env`:

```env
VITE_API_BASE_URL=http://localhost:3000
VITE_ADMIN_UI_PORT=5174
VITE_APP_NAME=Tokenpage Admin
VITE_APP_VERSION=1.0.0
VITE_USE_MOCKS=false
```

To enable mock data without a backend:

```env
VITE_USE_MOCKS=true
```

Mock mode is visually identical to live mode except for a small **"Mock Data"** badge in the topbar.

---

## Commands

```bash
npm install          # Install dependencies
npm run dev          # Start dev server on port 5174
npm run build        # Type-check and build for production
npm run preview      # Preview production build on port 4174
npm run lint         # Run ESLint
npm run typecheck    # Run TypeScript type-check
```

---

## Admin API Key Entry

1. Open the app — the **Secure Setup Screen** appears if no key is configured.
2. Enter the **API Base URL** and **Admin API Key**.
3. Optionally check **"Remember key for this browser"** — stores the key in localStorage. Only use on trusted admin machines.
4. Click **Access Console** — the key is validated against `/health`.
5. On `401`, the key is cleared and the setup screen re-appears.
6. To clear the key manually: **Settings → Clear Key & Lock Console** or **Cmd+K → Clear Admin Key**.

---

## Backend / CORS / Proxy Notes

In development, the Vite dev server proxies `/admin` and `/health` to the backend to avoid CORS issues:

```
/admin/* → http://localhost:3000/admin/*
/health  → http://localhost:3000/health
```

This is configured in `vite.config.ts`. No CORS configuration is needed on the backend when using the proxy.

For staging/production, configure the backend to allow requests from the admin UI domain.

---

## Pages

| Route | Description |
|-------|-------------|
| `/` | Dashboard overview — metrics, charts, recent events |
| `/users` | Identity Operations — user list, search, status management |
| `/users/:userId` | User detail — identity, tokens, auth timeline |
| `/tenants` | Tenant Registry — tenant list and detail drawer |
| `/auth-events` | Auth Events Log — immutable audit trail |
| `/settings` | Console settings — API config, theme, key management |

---

## Build for Production

```bash
npm run build
npm run preview
```

The built output is in `dist/public/`. Serve it from any static host.

---

## Security Notes

- The admin API key grants full read/write access to all tenants and users.
- Never embed the API key in `.env` files committed to source control.
- Only run the admin UI from a trusted device on a trusted network.
- The UI never prints the API key to the browser console.
- Refresh token secrets are intentionally never returned by the backend and are never displayed.
- URL query params never contain the admin API key.

---

## File Structure

```
src/
  lib/
    api-client.ts       Custom typed admin API client
    mock-data.ts        MSW-style mock data for VITE_USE_MOCKS=true
    format.ts           Date/number formatters (date-fns)
    storage.ts          localStorage helpers
  context/
    AdminKeyContext.tsx Admin key state management
    ThemeContext.tsx    Theme (light/dark/system)
  components/
    auth/AdminKeyGate.tsx     Secure setup screen
    layout/AppShell.tsx       Sidebar + topbar + mobile nav
    shared/CommandPalette.tsx Cmd+K command palette
    shared/DataTable.tsx      Reusable table wrapper
    shared/StatusBadge.tsx    Color-coded status chips
    shared/JsonViewer.tsx     Collapsible JSON viewer
    shared/CopyButton.tsx     Copy-to-clipboard button
    shared/Pagination.tsx     Limit/offset pagination
    shared/ConfirmDialog.tsx  Destructive action confirmation
  pages/
    DashboardPage.tsx
    UsersPage.tsx
    UserDetailPage.tsx
    TenantsPage.tsx
    AuthEventsPage.tsx
    SettingsPage.tsx
    NotFoundPage.tsx
```
