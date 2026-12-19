# Deployment (Vercel)

## Current production deployment

| | |
| --- | --- |
| Public URL | https://wasl-dhafra.vercel.app/ (also `wasl-iota-tawny.vercel.app`) |
| Vercel project | `wasl`, connected to GitHub `MayMourad/wasl`, production branch `main` |
| Settings | Framework Vite · build `npm run build` · output `dist` · Node 24.x (from `package.json` engines) |
| Behaviour | Every push to `main` redeploys production; other branches get preview URLs |
| SPA routing | `vercel.json` rewrites unknown paths to `/index.html` (deep links and refresh work) |
| Caching | `/assets/*` immutable for 1 year (hashed filenames); images 7 days |

To verify a deployment from the command line:

```powershell
$env:WASL_BASE_URL="https://wasl-dhafra.vercel.app"; npx playwright test --retries=1
```


WASL is a static single-page app. No environment variables, secrets or server functions are needed.

## Option A — Vercel dashboard

1. Push the repository to GitHub (or GitLab / Bitbucket).
2. In Vercel: **Add New → Project**, import the repository.
3. Framework preset: **Vite**. Build command `npm run build`, output directory `dist`, install command `npm ci`.
4. Node.js version: 22.x or later (Project Settings → General).
5. Deploy. `vercel.json` already rewrites all routes to `/index.html` so deep links such as `/insights/planner` work.

## Option B — Vercel CLI

```powershell
npm i -g vercel
```

```powershell
vercel
```

```powershell
vercel --prod
```

## Before deploying

```powershell
npm ci
```

```powershell
npm run build
```

```powershell
npm run test:e2e
```

## After deploying

- Open `/`, `/insights/planner` and `/hubs` directly (tests the SPA rewrite).
- Confirm the planner shows hybrid DSS 90.83 on a fresh browser.
- Keep the prototype notice visible; do not describe the deployment as production or institutionally adopted.
