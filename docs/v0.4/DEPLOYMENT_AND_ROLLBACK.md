# v0.4 deployment and rollback

## Where things are (22 Dec 2026)

| What | Value |
|---|---|
| Production (unchanged, v0.3.0) | https://wasl-dhafra.vercel.app — deployment `dpl_CDprWeHdp7E5RJ3M3toHYDGwBFnx` (`wasl-dhl6zjbkp-mam-e31b.vercel.app`), created 19 Dec 2026 |
| v0.4 preview | https://wasl-git-v04-experience-motion-mam-e31b.vercel.app (always the latest v0.4 build) (Vercel Authentication: open it while signed in to the Vercel team `mam-e31b`) |
| v0.4 source | branch `v0.4-experience-motion` on github.com/MayMourad/wasl |
| v0.3.0 safety copies | git tag `v0.3.0`; `baseline-v0.3/wasl-v0.3.0.bundle`; `baseline-v0.3/wasl-v0.3.0-source.zip` |

The submitted presentation, its QR code and the production URL all point at production. Production will not change until v0.4 is merged into `main`, and that is held until you confirm the organisers allow an update after judging.

## Each new v0.4 preview

Push to the branch. Vercel builds a fresh preview for every push and never touches production:

```powershell
git push origin v0.4-experience-motion
```

## Promote v0.4 to production (only after you say so)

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
