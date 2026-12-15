# AGENTS.md — coding standards & project conventions

Standards for any engineer or AI agent working in this repo. Run `npx prettier --write .`
before committing — Prettier (config in `.prettierrc.json`) enforces the formatting rules
below, so don't hand-format.

## Language & style

- **TypeScript everywhere** — site code, deploy scripts, CDK infrastructure. No plain
  JavaScript except framework config files (`.mjs`) and CloudFront Function sources
  (embedded as strings in `infrastructure/lib/function-sources.ts`).
- **No semicolons.** Prettier `semi: false`.
- **Single quotes** for strings. Prettier `singleQuote: true`.
- 2-space indent, max line width 100, trailing commas (`trailingComma: all`).
- **No `any`** — use real types or `unknown` + narrowing. `strict` is on; keep it on.
- Prefer small named functions and early returns over clever one-liners.
- Comments explain **why**, not what. If a comment only restates the code, delete it.
- Import style: ES modules (`import`/`export`), named exports; `import type` for
  type-only imports.

## Repo conventions

- **Read and search files with the built-in tools** (Read, Grep, Glob), not shell
  one-liners (`cat`, `grep`, `find`) — output is structured and links are clickable.
  Fall back to Bash only when no dedicated tool can do the job (running scripts, tests,
  git, npm, AWS).
- **Node scripts, never bash**, for anything that must run on both a Windows dev machine
  and CI: Windows paths, MSYS path conversion and `.cmd` shims make shell scripts
  non-portable. All repo tooling lives in `scripts/*.ts` and runs via `tsx`.
- **AWS CLI from Node**: always through `runAws()` in `scripts/common.ts` — it quotes
  arguments on Windows and pins `--region` from `config/root.json` so commands never
  depend on the local profile's default region.
- **S3 keys are lowercase** and built with template strings — never `path.join`
  (backslashes on Windows corrupt keys). Site names must match `^[a-z][a-z0-9-]{1,30}$`
  (enforced in `loadSites()` — that regex is also the injection guard for CI inputs).
- **Every new file ends with a newline**; editorconfig + Prettier handle this.

## Region layout (important)

- Storage bucket, SSM parameters, CI role → **ap-southeast-2 (Sydney)**, from
  `region` in `config/root.json`. The company and audience are Australian.
- Site stacks (ACM cert + distributions) → **us-east-1**, because ACM certificates for
  CloudFront are only valid there. Distributions/functions/DNS are global resources, so
  this is purely a certificate constraint — never "fix" it by moving stacks to Sydney.
- Never hard-code a region; read it from config / stack scope.

## Next.js (sites/*)

- App Router + `output: 'export'` + `trailingSlash: false` + `images.unoptimized: true`
  (all required for S3 static hosting — don't remove). Slash-free URLs pair with the
  CloudFront rewrite in `infrastructure/lib/function-sources.ts`.
- Static export limits: no middleware, no API routes, no server-only data fetching;
  dynamic routes need `generateStaticParams`. Event handlers belong in components marked
  `'use client'`.
- Styling: Tailwind v4 utilities + design tokens in each site's `globals.css` `@theme`
  block. Re-skin a client site via tokens first, custom CSS second.
- **No `.gitkeep` in listing image folders** (`public/leases/<id>/`, `public/sales/<id>/`) —
  listing images are committed as source. Never scaffold those folders with placeholder
  files; create a folder only when its images are being added.

## Verify before committing

```
npx tsc --noEmit                        # scripts
npx tsc --noEmit -p infrastructure      # CDK code
npx prettier --check .                  # formatting
npm run build -- --site <name>          # site you touched
```

## Useful commands

| Command | Purpose |
|---|---|
| `npm run dev -- --site <name>` | local dev server |
| `npm run deploy -- --site <name>` | build + deploy straight to production (public) |
| `npm run site:deploy -- --site <name>` | deploy/update a site's AWS infrastructure |
