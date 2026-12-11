# webstatic

Platform for building and hosting multiple **client static websites** on AWS:

- **Next.js** (static export) + **TypeScript** + **Tailwind CSS v4** — one app per client in `sites/`
- **AWS CDK** — one S3 bucket, per-site CloudFront (public + preview) and Route53 records
- **Preview flow** — build once, push to a password-protected preview for the client to review, then *promote* the exact same files to the public site
- **Deploy** — GitHub Actions (OIDC, no stored keys) with identical local npm scripts as fallback

```
                        ┌────────────────────────── one S3 bucket ─────────────────────────┐
                        │  sites/centralpointrealty/preview/   sites/centralpointrealty/public/  │
                        └───────▲──────────────────────────────────────────────▲───────────┘
                                │ origin path .../preview                      │ origin path .../public
   npm run preview ─────────────┘                                              │
   (or push to preview/<site> branch)            npm run promote ──────────────┘
                                                 (or GitHub Actions "promote" workflow)
        │                                                                       │
        ▼                                                                       ▼
 preview.<domain>  ── basic auth (CloudFront Function) + noindex      <domain> + www.<domain>
 (client reviews here)                                                (live site, invisible auth)
```

## Repository layout

| Path | Purpose |
|---|---|
| `config/root.json` | AWS account, region (must be `us-east-1`), bucket name, GitHub repo for OIDC |
| `config/sites.json` | **Site registry** — one entry per client (domain, hosted zone ID, price class) |
| `sites/<name>/` | One Next.js app per client (`src/app/`, Tailwind v4) |
| `infrastructure/` | CDK app: `storage-stack`, `functions-stack`, `ci-stack`, `site-stack` (per site) |
| `scripts/` | Node tooling invoked by the npm scripts below |
| `.github/workflows/` | `preview.yml` (push to `preview/**`), `promote.yml` (manual dispatch) |

## Prerequisites

- Node.js 20+ and AWS CLI v2 (`aws --version` must work)
- AWS credentials configured locally (`aws configure` / SSO / profile) with admin-ish rights for deploys
- Route53 **hosted zones already exist** for each client domain (created in the console)

## One-time setup

1. `npm install` (repo root — installs all workspaces)
2. Check `config/root.json` — account and bucket are pre-filled; set `githubRepo` to
   `your-github-username/webstatic` once the repo exists on GitHub (placeholder warning is expected until then).
3. `npm run infra:bootstrap` (once per AWS account — creates CDK bootstrap roles/bucket)
4. `npm run auth:set -- --site centralpointrealty` — choose the preview username/password (e.g. `client` + a random password). Only a SHA-256 **hash** is stored, in SSM under `/webstatic/<site>/basic-auth-hash`.
5. `npm run site:deploy -- --site centralpointrealty`
   - First run takes **5–30 minutes** (waits for the ACM certificate to issue; DNS validation records are created automatically in your existing zone).
   - Later runs take 1–3 minutes.
   - ⚠️ Certificate *change* warns: changing `includeWww` replaces the cert (downtime-free for the old domain, but re-approval takes minutes).

## Day-to-day workflow

```bash
npm run dev -- --site centralpointrealty     # local dev at localhost:3000
npm run build -- --site centralpointrealty   # build only, verify out/
npm run preview -- --site centralpointrealty # build + upload to preview/ + invalidate
npm run promote -- --site centralpointrealty [--dry-run]   # client approved -> copy preview/ to public/
```

Client review loop:

1. `npm run preview -- --site <name>` — deploys to `https://preview.<domain>` (basic auth + `X-Robots-Tag: noindex`)
2. Send the client the **preview URL + the username/password** you set in step 4
3. Client approves (request changes → edit → re-run `preview`)
4. `npm run promote -- --site <name> --dry-run` to sanity-check, then without `--dry-run`

### The same flow via GitHub Actions (no local AWS creds needed)

- Push your changes to a branch named `preview/<site>` (e.g. `preview/centralpointrealty`) →
  the `preview` workflow builds and deploys **only the sites whose files changed**
- After client approval → **Actions → promote → Run workflow**, pick the site
- Requires (one-time): `githubRepo` set in `config/root.json`, the CI stack deployed
  (`npm run infra:deploy`), and repo **variable** `AWS_ACCOUNT_ID = 795171260307`
  (Settings → Secrets and variables → Actions → Variables). If your account already has a
  GitHub OIDC provider, set `createOidcProvider: false` first.
- If you run out of Actions minutes, everything above also works from your machine.

## Adding a new client site

1. Copy `sites/centralpointrealty` → `sites/<newname>` (name: lowercase, letters/digits/dashes); update content + `globals.css` tokens
2. Add an entry to `config/sites.json`:
   ```json
   { "name": "<newname>", "domain": "<newdomain>", "hostedZoneId": "Z...", "includeWww": true, "priceClass": "PRICE_CLASS_ALL" }
   ```
   (Get the zone ID from `aws route53 list-hosted-zones` — the zone must already exist.)
3. `npm run auth:set -- --site <newname>`
4. `npm run site:deploy -- --site <newname>`
5. `npm run preview -- --site <newname>` → review → promote

Removing a client: delete its folder + registry entry + `cdk destroy webstatic-<name>` + clear `sites/<name>/` prefixes in S3. The shared bucket and zones stay.

## How it works (details that matter)

- **One bucket, prefixes per site.** Each CloudFront distribution has `originPath: sites/<name>/public|preview`, so distributions cannot see each other's content. Promotion is a server-side S3 copy within the same bucket.
- **`index.html` rewrite.** S3 REST origins don't resolve index documents, so a shared CloudFront Function maps `/` and `/about/` → `.../index.html`. It runs as viewer-request, before caching.
- **Preview auth.** A per-site CloudFront Function (runtime `cloudfront-js-2.0`) checks the `Authorization` header against the stored SHA-256 hash. Cached pages stay protected (auth runs before the cache). Password rotation: `auth:set` then re-run `site:deploy` (edge propagation takes a few minutes).
- **404s.** Missing objects on an OAC origin return **403**, so both 403 and 404 map to `/404.html`.
- **Caching.** `CachingOptimized` ignores origin headers, so every deploy ends with exactly one `/*` invalidation (counts as 1 of 1,000 free monthly paths). `_next/static/*` files are content-hashed and uploaded with `immutable` year-long browser caching.
- **Promote safety.** Preview deploys always exact-mirror the build (`--delete`), so promoting with `--delete` can never leave stale pages in public.
- **Static export limits** (per site): no middleware/API routes/server-side rendering; dynamic routes need `generateStaticParams`; use `next/image` only because `images.unoptimized: true` is set; `next/font` is fine.

## Costs (approx)

CloudFront 1 TB + 10 M HTTPS requests/month always-free tier; CloudFront Functions 2 M invocations free; ACM free; invalidations ~free (1 wildcard each); S3 ≈ $0.10–1/month; Route53 $0.50/zone (already paid). **Marginal cost per site ≈ $0–2/month.** `PRICE_CLASS_ALL` is set because the audience is Australian — `PRICE_CLASS_100` would serve them from US/EU edges only.

## Useful checks

```bash
npx tsc --noEmit -p infrastructure                 # typecheck CDK code
npx tsc --noEmit                                   # typecheck scripts
npm run infra:diff                                 # preview infra changes
curl -I https://preview.<domain>/                  # expect 401 + www-authenticate
curl -sI https://preview.<domain>/ -u user:pass | grep -i robots   # expect noindex
curl -sI https://<domain>/ | grep -i robots        # expect nothing (public site)
```
