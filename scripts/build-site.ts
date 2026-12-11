import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { fail, repoDir, requireSite, type SiteConfig } from './common';

/** Path to the hoisted next binary (npm workspaces install a single version at the root). */
export function nextBinPath(): string {
  return repoDir('node_modules', 'next', 'dist', 'bin', 'next');
}

export function buildSite(site: SiteConfig): void {
  const siteDir = repoDir('sites', site.name);
  if (!existsSync(join(siteDir, 'package.json'))) {
    fail(`sites/${site.name} does not exist (no package.json there).`);
  }
  const nextBin = nextBinPath();
  if (!existsSync(nextBin)) {
    fail('Next.js is not installed. Run `npm install` at the repository root first.');
  }

  console.log(`\nBuilding site "${site.name}" (next build, static export) ...`);
  const res = spawnSync(process.execPath, [nextBin, 'build'], { cwd: siteDir, stdio: 'inherit' });
  if (res.error || res.status !== 0) {
    fail(`next build failed for site "${site.name}" (exit code ${res.status}).`);
  }

  const outDir = join(siteDir, 'out');
  if (!existsSync(join(outDir, 'index.html'))) {
    fail(
      `out/index.html is missing — check that sites/${site.name}/next.config.mjs sets \`output: 'export'\` ` +
        `and that src/app/page.tsx exists.`,
    );
  }
  if (!existsSync(join(outDir, '404.html'))) {
    fail(`out/404.html is missing — add src/app/not-found.tsx to sites/${site.name}.`);
  }

  let count = 0;
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else count += 1;
    }
  };
  walk(outDir);
  console.log(`Build OK: ${count} files in sites/${site.name}/out/\n`);
}

const isMain = process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  buildSite(requireSite());
}
