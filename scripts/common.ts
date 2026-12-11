import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

/** Absolute path to the repository root (this file lives in <root>/scripts/). */
export const ROOT_DIR = resolve(fileURLToPath(new URL('.', import.meta.url)), '..')

export interface RootConfig {
  appName: string
  account: string
  region: string
  bucketName: string
  githubRepo: string
  createOidcProvider: boolean
}

export interface SiteConfig {
  name: string
  domain: string
  hostedZoneId: string
  includeWww: boolean
  priceClass: string
}

const SITE_NAME_RE = /^[a-z][a-z0-9-]{1,30}$/
const ZONE_ID_RE = /^Z[0-9A-Z]{10,32}$/
const ACCOUNT_RE = /^\d{12}$/
const DOMAIN_RE = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/
const PRICE_CLASSES = ['PRICE_CLASS_100', 'PRICE_CLASS_200', 'PRICE_CLASS_ALL']

export function fail(message: string): never {
  console.error(`\nERROR: ${message}\n`)
  process.exit(1)
}

export function repoDir(...parts: string[]): string {
  return resolve(ROOT_DIR, ...parts)
}

export function loadRoot(): RootConfig {
  const path = repoDir('config', 'root.json')
  const raw = JSON.parse(readFileSync(path, 'utf8')) as Partial<RootConfig>
  if (!ACCOUNT_RE.test(raw.account ?? '')) {
    fail(`${path}: "account" must be the 12-digit AWS account ID.`)
  }
  if (!/^[a-z][a-z0-9-]{1,30}$/.test(raw.appName ?? '')) {
    fail(`${path}: "appName" must be lowercase kebab-case (used for stack and role names).`)
  }
  if (!/^[a-z0-9][a-z0-9.-]{1,62}$/.test(raw.bucketName ?? '')) {
    fail(`${path}: "bucketName" is not a valid S3 bucket name.`)
  }
  if (!/^[a-z]{2}-[a-z]+-[0-9]$/.test(raw.region ?? '')) {
    fail(`${path}: "region" is not a valid AWS region (e.g. "ap-southeast-2" for Sydney).`)
  }
  if (!/^[A-Za-z0-9_-]+\/[A-Za-z0-9_.-]+$/.test(raw.githubRepo ?? '')) {
    fail(
      `${path}: "githubRepo" must look like "owner/repo" (used for the GitHub Actions OIDC trust policy).`,
    )
  }
  if (raw.githubRepo?.startsWith('REPLACE')) {
    console.warn(
      `WARNING: ${path} still has a placeholder "githubRepo" — GitHub Actions deploys will not work until you set it.`,
    )
  }
  return raw as RootConfig
}

export function loadSites(): SiteConfig[] {
  const path = repoDir('config', 'sites.json')
  const raw = JSON.parse(readFileSync(path, 'utf8')) as { sites?: Array<Partial<SiteConfig>> }
  const sites = raw.sites ?? []
  if (sites.length === 0) {
    fail(
      `${path}: no sites registered. Add an entry with name, domain, hostedZoneId, includeWww and priceClass.`,
    )
  }
  const seen = new Set<string>()
  for (const site of sites) {
    // The name regex is also the injection guard: site names arrive from GitHub Actions
    // inputs and are interpolated into CLI arguments, S3 keys and stack names.
    if (!site.name || !SITE_NAME_RE.test(site.name)) {
      fail(
        `${path}: site name "${site.name}" must match ${SITE_NAME_RE} (lowercase; used in S3 prefixes, stack names and URLs).`,
      )
    }
    if (!site.domain || !DOMAIN_RE.test(site.domain)) {
      fail(`${path}: site "${site.name}" has an invalid "domain" (expected like "client.com").`)
    }
    if (!site.hostedZoneId || !ZONE_ID_RE.test(site.hostedZoneId)) {
      fail(
        `${path}: site "${site.name}" has an invalid "hostedZoneId" (format "Z0123..." — see the Route53 console).`,
      )
    }
    if (!site.priceClass || !PRICE_CLASSES.includes(site.priceClass)) {
      fail(`${path}: site "${site.name}" "priceClass" must be one of ${PRICE_CLASSES.join(', ')}.`)
    }
    if (seen.has(site.name)) {
      fail(`${path}: duplicate site name "${site.name}".`)
    }
    seen.add(site.name)
  }
  return sites as SiteConfig[]
}

export function parseFlags(argv: string[]): Record<string, string | boolean> {
  const flags: Record<string, string | boolean> = {}
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (!arg || !arg.startsWith('--')) continue
    const eq = arg.indexOf('=')
    if (eq > -1) {
      flags[arg.slice(2, eq)] = arg.slice(eq + 1)
    } else {
      const next = argv[i + 1]
      if (next && !next.startsWith('--')) {
        flags[arg.slice(2)] = next
        i++
      } else {
        flags[arg.slice(2)] = true
      }
    }
  }
  return flags
}

export function requireSite(): SiteConfig {
  const flags = parseFlags(process.argv.slice(2))
  if (typeof flags.site !== 'string') {
    fail('Missing required flag: --site <name> (a site registered in config/sites.json).')
  }
  const sites = loadSites()
  const site = sites.find((s) => s.name === flags.site)
  if (!site) {
    fail(`Unknown site "${flags.site}". Registered sites: ${sites.map((s) => s.name).join(', ')}.`)
  }
  return site
}

/**
 * Runs the AWS CLI and inherits stdio (output streams straight to the console).
 * On Windows the AWS CLI is a .cmd shim, so the command runs through cmd.exe —
 * arguments containing whitespace are double-quoted for that path.
 * `--region` is pinned from config/root.json so commands never depend on the local
 * CLI profile's default region. Returns stdout when opts.capture is set.
 */
export function runAws(args: string[], opts: { capture?: boolean } = {}): string {
  const useShell = process.platform === 'win32'
  const stdio = opts.capture ? 'pipe' : 'inherit'
  const fullArgs = args.includes('--region') ? args : [...args, '--region', loadRoot().region]
  const res = useShell
    ? spawnSync(['aws', ...fullArgs].map((a) => (/\s/.test(a) ? `"${a}"` : a)).join(' '), {
        stdio,
        shell: true,
        encoding: 'utf8',
      })
    : spawnSync('aws', fullArgs, { stdio, encoding: 'utf8' })
  if (res.error) {
    fail(
      `Could not run the AWS CLI (${res.error.message}). Install AWS CLI v2 and verify with \`aws --version\`.`,
    )
  }
  if (res.status !== 0) {
    if (opts.capture) {
      fail(`AWS command failed (exit ${res.status}): aws ${args.join(' ')}\n${res.stderr ?? ''}`)
    }
    process.exit(res.status ?? 1)
  }
  return (res.stdout ?? '').trim()
}

/** Runs git, returning stdout. git.exe needs no shell on Windows. */
export function runGit(args: string[], opts: { allowFailure?: boolean } = {}): string {
  const res = spawnSync('git', args, { encoding: 'utf8' })
  if (res.error || res.status !== 0) {
    if (opts.allowFailure) return ''
    fail(`git ${args.join(' ')} failed: ${(res.stderr ?? res.error?.message ?? '').trim()}`)
  }
  return (res.stdout ?? '').trim()
}

/** S3 URI for a site's environment prefix. Built with templates — never path.join (backslashes). */
export function sitePrefix(root: RootConfig, site: SiteConfig, env: 'preview' | 'public'): string {
  return `s3://${root.bucketName}/sites/${site.name}/${env}/`
}

export function siteOutDir(site: SiteConfig): string {
  return join(repoDir('sites', site.name), 'out')
}

export function authHashParam(root: RootConfig, site: SiteConfig): string {
  return `/${root.appName}/${site.name}/basic-auth-hash`
}

export interface DistributionIds {
  publicDistributionId: string
  previewDistributionId: string
}

/**
 * Resolves the two distribution IDs for a site: from the CDK outputs file when present
 * (local `site:deploy` runs), otherwise by looking the distributions up by their comment
 * tag (CI runners never run cdk deploy, so they have no outputs file).
 */
export function readDistributionIds(root: RootConfig, site: SiteConfig): DistributionIds {
  const outputsPath = repoDir('infrastructure', 'cdk-outputs.json')
  if (existsSync(outputsPath)) {
    const outputs = JSON.parse(readFileSync(outputsPath, 'utf8')) as Record<
      string,
      Record<string, string>
    >
    const stack = outputs[`${root.appName}-${site.name}`]
    if (stack?.PreviewDistributionId && stack?.PublicDistributionId) {
      return {
        publicDistributionId: stack.PublicDistributionId,
        previewDistributionId: stack.PreviewDistributionId,
      }
    }
  }

  console.log(
    'Looking up CloudFront distribution IDs (infrastructure/cdk-outputs.json not found) ...',
  )
  const json =
    runAws(['cloudfront', 'list-distributions', '--output', 'json'], { capture: true }) || '{}'
  const items = (JSON.parse(json).DistributionList?.Items ?? []) as Array<{
    Id: string
    Comment?: string
  }>
  const publicDist = items.find((d) => d.Comment === `${root.appName} ${site.name} public`)
  const previewDist = items.find((d) => d.Comment === `${root.appName} ${site.name} preview`)
  if (!publicDist || !previewDist) {
    fail(
      `Could not find the CloudFront distributions for "${site.name}". ` +
        `Deploy the infrastructure first: npm run site:deploy -- --site ${site.name}`,
    )
  }
  return { publicDistributionId: publicDist.Id, previewDistributionId: previewDist.Id }
}

/**
 * Clears the distribution's cache after a deploy and WAITS for the clear to finish:
 * one `/*` wildcard invalidation (counts as a single path against the monthly quota),
 * then the CLI's built-in waiter polls until CloudFront reports the invalidation
 * `Completed` on every edge. A deploy is only "done" when this returns — if the
 * invalidation fails, the deploy script exits non-zero (red in CI).
 */
export function invalidate(distributionId: string): void {
  console.log(`Creating CloudFront invalidation (/*) on ${distributionId} ...`)
  const out = runAws(
    ['cloudfront', 'create-invalidation', '--distribution-id', distributionId, '--paths', '/*'],
    { capture: true },
  )

  let invalidationId: string | undefined
  try {
    invalidationId = JSON.parse(out || '{}')?.Invalidation?.Id
  } catch {
    // fall through to the best-effort branch below
  }
  if (!invalidationId) {
    console.log(
      'WARNING: could not read the invalidation ID from the CLI response; not waiting for completion.',
    )
    return
  }

  console.log('Waiting for the invalidation to reach every edge (usually 1-3 minutes) ...')
  runAws([
    'cloudfront',
    'wait',
    'invalidation-completed',
    '--distribution-id',
    distributionId,
    '--id',
    invalidationId,
  ])
  console.log('Invalidation completed — every edge now serves the new content.')
}
