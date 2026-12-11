# webstatic

Platform for building and hosting multiple **client static websites** on AWS:

- **Next.js** (static export) + **TypeScript** + **Tailwind CSS v4** — one app per client in `sites/`
- **AWS CDK** — one S3 bucket, per-site CloudFront (public + preview) and Route53 records
- **Preview flow** — build once, push to a password-protected preview for the client to review, then *promote* the exact same files to the public site
- **Deploy** — GitHub Actions (OIDC, no stored keys) with identical local npm scripts as fallback
- **AU-first regions** — bucket/SSM/CI in Sydney; only the per-site certificate stacks live in us-east-1 (an ACM requirement)

```
                          ┌──────────── S3 bucket (Sydney) ────────────┐
                          │ sites/<site>/preview/  sites/<site>/public/│
                          └──────▲─────────────────────────▲───────────┘
                                 │ origin path .../preview │ origin path .../public
  npm run preview ───────────────┘                         │
  (or push to preview/<site> branch)     npm run promote ──┘
                                         (or GitHub Actions "promote" workflow)
       │                                                        │
       ▼                                                        ▼
 preview.<domain> ── basic auth (CloudFront Function) + noindex   <domain> + www.<domain>
 (client reviews here)                                            (live site)
```

## Repository layout

| Path | Purpose |
|---|---|
| `config/root.json` | AWS account, main region (Sydney), bucket name, GitHub repo for OIDC |
| `config/sites.json` | **Site registry** — one entry per client (domain, hosted zone ID, price class) |
| `sites/<name>/` | One Next.js app per client (`src/app/`, Tailwind v4) |
| `infrastructure/` | CDK app: `storage-stack` (Sydney), `ci-stack` (Sydney), `site-stack` (us-east-1, one per site) |
| `scripts/` | Node tooling invoked by the npm scripts below |
| `.github/workflows/` | `preview.yml` (push to `preview/**`), `promote.yml` (manual dispatch) |
| `AGENTS.md` / `CLAUDE.md` | Coding standards (CLAUDE.md imports AGENTS.md — edit AGENTS.md only) |

## Region architecture

| Resource | Region | Why |
|---|---|---|
| S3 bucket (`webstatic-storage`) | ap-southeast-2 | AU viewers get same-region cache misses; no cross-Pacific transfer |
| SSM parameter (preview auth hash) | ap-southeast-2 | Read at synth time by the CDK app |
| CI IAM role + OIDC (`webstatic-ci`) | ap-southeast-2 | IAM is global; stack lives with the team |
| Site stacks (cert + distributions + functions + DNS) | **us-east-1** | ACM certificates for CloudFront are only valid there. The resources are global — nothing runs "in America" |

Scripts pin `--region` automatically from `config/root.json`, so your local AWS CLI
profile's default region doesn't matter.

## One-time setup (new engineer runbook)

Prerequisites: Node.js 20+, AWS CLI v2 (`aws --version` works), AWS credentials with
deploy rights (`aws sts get-caller-identity` shows the right account), and the client's
Route53 hosted zone must already exist (created in the console).

```bash
npm install                                      # installs all workspaces

# 1. Preview credentials (pick your own username + password)
npm run auth:set -- --site <name>

# 2. Deploy infrastructure: bucket (Sydney) + cert & distributions (us-east-1)
npm run site:deploy -- --site <name>             # FIRST run: 5-30 min (ACM issuance)

# 3. Upload the site to the preview URL
npm run preview -- --site <name>
```

Check `config/root.json` once: set `githubRepo` to `your-username/webstatic` before
enabling GitHub Actions (a placeholder warning prints until you do).

## Managing the preview password (basic auth)

The preview at `https://preview.<domain>` is protected by HTTP basic auth. **The
plaintext password exists nowhere in AWS** — only a SHA-256 hash of `user:password`,
stored in SSM Parameter Store (Sydney) at:

```
/webstatic/<site>/basic-auth-hash        # type: String
```

The hash is baked into the site's CloudFront Function at deploy time.

| Task | How |
|---|---|
| **Set the first password** | `npm run auth:set -- --site <name>` → prompts (input hidden), then `npm run site:deploy -- --site <name>` |
| **Rotate the password** (e.g. new review round) | Exactly the same two commands |
| **Change just the username** | Same two commands (the hash covers `user:password` together) |
| **Forgot the password** | Not recoverable (one-way hash) — just rotate with the two commands |
| **Where it takes effect** | CloudFront console → Functions → `webstatic-<site> ... BasicAuth` (view only — never edit there; `site:deploy` overwrites it) |

Notes:

- The SSM parameter is the only place the hash is stored. Editing it in the console does
  **not** change the effective password until you re-run `npm run site:deploy`.
- `auth:set` never prints or logs the password and never puts it in shell history.
- Edge propagation of a new function takes a couple of minutes after deploy.

## Day-to-day workflow

```bash
npm run dev -- --site <name>                  # local dev at localhost:3000
npm run build -- --site <name>                # build only, verify out/
npm run preview -- --site <name>              # build + upload to preview/ + invalidate
npm run promote -- --site <name> --dry-run    # sanity-check the copy plan
npm run promote -- --site <name>              # client approved -> live
```

Client review loop:

1. `npm run preview -- --site <name>` — deploys to `https://preview.<domain>` (basic auth + `X-Robots-Tag: noindex`)
2. Send the client the **preview URL + the username/password** you set
3. Client approves (changes requested → edit → re-run `preview`)
4. `npm run promote -- --site <name> --dry-run`, then without `--dry-run`

### The same flow via GitHub Actions (no local AWS creds needed)

- Push your changes to a branch named `preview/<site>` → the `preview` workflow builds
  and deploys **only the sites whose files changed**
- After client approval → **Actions → promote → Run workflow**, pick the site
- One-time: `githubRepo` set in `config/root.json`, deploy the CI stack
  (`npm run infra:deploy`), add repo **variable** `AWS_ACCOUNT_ID` (Settings → Secrets
  and variables → Actions → Variables). If the account already has a GitHub OIDC
  provider, set `createOidcProvider: false` first.
- If you run out of Actions minutes, everything above also works from your machine.

## Adding a new client site

1. Copy `sites/<existing>` → `sites/<newname>` (lowercase letters/digits/dashes); update content + `globals.css` tokens
2. Add an entry to `config/sites.json`:
   ```json
   { "name": "<newname>", "domain": "<newdomain>", "hostedZoneId": "Z...", "includeWww": true, "priceClass": "PRICE_CLASS_ALL" }
   ```
   (Zone ID: `aws route53 list-hosted-zones` — the zone must already exist.)
3. `npm run auth:set -- --site <newname>`
4. `npm run site:deploy -- --site <newname>`
5. `npm run preview -- --site <newname>` → review → promote

Removing a client: `cdk destroy webstatic-<name>` (from `infrastructure/`) + delete its folder + registry entry + clear `sites/<name>/` prefixes in S3. The shared bucket and zones stay.

## How it works (details that matter)

- **One bucket (Sydney), prefixes per site.** Each distribution has `originPath: sites/<name>/public|preview`, so distributions cannot see each other's content. Promotion is a server-side S3 copy within the same bucket.
- **Pretty-URL rewrite.** S3 REST origins don't resolve index documents or `.html` paths, so a CloudFront Function maps `/` → `/index.html` and `/about` (or `/about/`) → `/about.html`. Viewer-request, so it runs before caching. Canonical URLs are slash-free (`trailingSlash: false`); slash-style bookmarks keep working via the rewrite.
- **Preview auth.** A per-site CloudFront Function (runtime `cloudfront-js-1.0` — see `function-sources.ts` for why not 2.0) checks the `Authorization` header against the stored SHA-256 hash. Cached pages stay protected (auth runs before the cache).
- **404s.** Missing objects on an OAC origin return **403**, so both 403 and 404 map to `/404.html`.
- **Caching.** `CachingOptimized` ignores origin headers, so every deploy ends with exactly one `/*` invalidation (counts as 1 of 1,000 free monthly paths) **and the deploy script waits until CloudFront reports the invalidation `Completed`** — a deploy only succeeds once every edge serves the new content (a failed invalidation fails the deploy). `_next/static/*` files are content-hashed and uploaded with `immutable` year-long browser caching, so stale hashed assets are simply never requested again after a deploy.
- **Promote safety.** Preview deploys always exact-mirror the build (`--delete`), so promoting with `--delete` can never leave stale pages in public.
- **Static export limits** (per site): no middleware/API routes/server-side rendering; dynamic routes need `generateStaticParams`; `next/image` works because `images.unoptimized: true` is set; `next/font` is fine.

## Costs (approx)

CloudFront 1 TB + 10 M HTTPS requests/month always-free tier; CloudFront Functions 2 M invocations free; ACM free; invalidations ~free (1 wildcard each); S3 ≈ $0.10–1/month; Route53 $0.50/zone (already paid). **Marginal cost per site ≈ $0–2/month.** `PRICE_CLASS_ALL` is set because the audience is Australian — `PRICE_CLASS_100` would serve them from US/EU edges only.

## Useful checks

```bash
npx tsc --noEmit                                   # typecheck scripts
npx tsc --noEmit -p infrastructure                 # typecheck CDK code
npm run format:check                               # formatting (prettier)
npm run infra:diff                                 # preview infra changes
curl -I https://preview.<domain>/                  # expect 401 + www-authenticate
curl -sI https://preview.<domain>/ -u user:pass | grep -i robots   # expect noindex
curl -sI https://<domain>/ | grep -i robots        # expect nothing (public site)
```
