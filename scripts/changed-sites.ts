import { fail, loadRoot, loadSites, parseFlags, runGit } from './common';

/**
 * Prints `matrix=["site-a","site-b"]` for the GitHub Actions preview workflow:
 * only sites whose files changed vs the base ref get deployed.
 * Changes to infrastructure/, config/, scripts/, workflows or root manifests redeploy ALL sites.
 */
const flags = parseFlags(process.argv.slice(2));
const base = typeof flags.base === 'string' ? flags.base : 'origin/main';
const root = loadRoot();
const sites = loadSites();

const headExists = runGit(['rev-parse', '--verify', 'HEAD'], { allowFailure: true }) !== '';
const baseExists = runGit(['rev-parse', '--verify', base], { allowFailure: true }) !== '';

let matrix: string[];
if (!headExists || !baseExists) {
  console.error(`Could not resolve ${base} or HEAD — defaulting to ALL sites.`);
  matrix = sites.map((s) => s.name);
} else {
  const changed = runGit(['diff', '--name-only', `${base}...HEAD`]).split('\n').filter(Boolean);
  const touchesEverything = /(^|\/)(package\.json|package-lock\.json|tsconfig\.base\.json)$|^config\/|^infrastructure\/|^scripts\/|^\.github\//;

  const selected = new Set<string>();
  for (const file of changed) {
    if (touchesEverything.test(file)) {
      for (const s of sites) selected.add(s.name);
      break;
    }
  }
  for (const file of changed) {
    const siteName = file.match(/^sites\/([a-z0-9-]+)\//)?.[1];
    if (siteName && sites.some((s) => s.name === siteName)) selected.add(siteName);
  }
  // Preserve registry order for a stable matrix.
  matrix = sites.filter((s) => selected.has(s.name)).map((s) => s.name);
}

console.log(`matrix=${JSON.stringify(matrix)}`);
