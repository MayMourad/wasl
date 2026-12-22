# v0.4 deployment and rollback

## Where things are (22 Dec 2026)

| What | Value |
|---|---|
| Production — **v0.4.0, live since 22 Dec 2026** | https://wasl-dhafra.vercel.app — deployment `wasl-6cw4ygmnc-mam-e31b.vercel.app`, built from `main` at the v0.4 commits (fast-forward, history intact) |
| Previous production (v0.3.0, for rollback) | `wasl-dhl6zjbkp-mam-e31b.vercel.app` (`dpl_CDprWeHdp7E5RJ3M3toHYDGwBFnx`), created 19 Dec 2026 |
| Source | github.com/MayMourad/wasl — `main` (tag `v0.4.0`); the working branch `v0.4-experience-motion` is kept |
| v0.3.0 safety copies | git tag `v0.3.0`; `baseline-v0.3/wasl-v0.3.0.bundle`; `baseline-v0.3/wasl-v0.3.0-source.zip` |

v0.4 was promoted on the team's instruction on 22 Dec 2026. The domain, every route (including `/demo`, which the QR code opens) and the GitHub link printed in the slides are unchanged. The submitted PDF is unchanged, so its screenshots now show the earlier v0.3 look.

Verified after promotion: all 10 checked routes return 200, and the deployed Playwright suite passes 85, skips 3 (Chromium, Firefox, WebKit), matching the v0.3.0 baseline.

## Each new v0.4 preview

Push to the branch. Vercel builds a fresh preview for every push and never touches production:

```powershell
git push origin v0.4-experience-motion
```

## How v0.4 was promoted (for the next release)

1. Run the checks locally: `npm run build`, `npx vitest run`, `npm run test:e2e`, `npm run test:e2e:cross`.
2. Merge the branch into `main` and push. Vercel then deploys production to the same domain, so the QR code and links keep working.
3. Run the deployed suite against production: `WASL_URL=https://wasl-dhafra.vercel.app npx playwright test`.
4. Tag the release `v0.4.0`.

## Roll back production to v0.3.0

The fastest route needs no rebuild: in the Vercel dashboard, open the project, choose **Deployments**, pick `wasl-dhl6zjbkp-mam-e31b.vercel.app`, then **Promote to Production** (or **Instant Rollback**).

From the command line:

```powershell
npx vercel promote wasl-dhl6zjbkp-mam-e31b.vercel.app --scope mam-e31b
```

If `main` itself must return to v0.3.0, revert the merge commit and push. Don't force-push `main`.

## Restore the source from the offline copies

```powershell
git clone ..\baseline-v0.3\wasl-v0.3.0.bundle wasl-restore
```
