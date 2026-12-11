import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fail, loadRoot, requireSite, repoDir } from './common';

const site = requireSite();
const root = loadRoot();

const cdkJs = repoDir('node_modules', 'aws-cdk', 'bin', 'cdk');
if (!existsSync(cdkJs)) {
  fail('AWS CDK Toolkit is not installed. Run `npm install` at the repository root first.');
}

const stackName = `${root.appName}-${site.name}`;
console.log(`Deploying stacks "${root.appName}-storage", "${root.appName}-functions", "${stackName}" ...`);
console.log('Note: the FIRST deploy waits for ACM certificate issuance — 5 to 30 minutes is normal.\n');

const res = spawnSync(
  process.execPath,
  [
    cdkJs,
    'deploy',
    `${root.appName}-storage`,
    `${root.appName}-functions`,
    stackName,
    '--require-approval',
    'never',
    '--outputs-file',
    'cdk-outputs.json',
  ],
  { cwd: repoDir('infrastructure'), stdio: 'inherit' },
);
if (res.error || res.status !== 0) {
  fail(`cdk deploy ${stackName} failed (exit code ${res.status}).`);
}

console.log(`\nStack deployed. Outputs written to infrastructure/cdk-outputs.json`);
