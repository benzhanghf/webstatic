import { spawnSync } from 'node:child_process';
import { fail, repoDir, requireSite } from './common';
import { nextBinPath } from './build-site';

const site = requireSite();

console.log(`Starting next dev for "${site.name}" on http://localhost:3000 ...`);
const res = spawnSync(process.execPath, [nextBinPath(), 'dev'], {
  cwd: repoDir('sites', site.name),
  stdio: 'inherit',
});
if (res.error || res.status !== 0) {
  fail(`next dev exited with code ${res.status}.`);
}
