import { buildSite } from './build-site';
import {
  invalidate,
  loadRoot,
  readDistributionIds,
  requireSite,
  runAws,
  siteOutDir,
  sitePrefix,
} from './common';

const site = requireSite();
const root = loadRoot();

buildSite(site);

const dest = sitePrefix(root, site, 'preview');
const outDir = siteOutDir(site);

// Two passes because `aws s3 sync` applies --cache-control per invocation:
//   pass 1: immutable, content-hashed Next.js assets -> year-long cache
//   pass 2: HTML + everything else -> always revalidate
// --delete makes the preview prefix an EXACT mirror of this build; that invariant is
// what makes `promote` (which also uses --delete) safe. --delete respects the
// exclude/include filters, so pass 2 neither deletes nor overwrites pass 1's objects.
console.log('Pass 1/2: uploading immutable assets (_next/static) ...');
runAws([
  's3',
  'sync',
  outDir,
  dest,
  '--delete',
  '--exclude',
  '*',
  '--include',
  '_next/static/*',
  '--cache-control',
  'public,max-age=31536000,immutable',
]);

console.log('Pass 2/2: uploading HTML and everything else ...');
runAws([
  's3',
  'sync',
  outDir,
  dest,
  '--delete',
  '--exclude',
  '_next/static/*',
  '--cache-control',
  'public,max-age=0,must-revalidate',
]);

const { previewDistributionId } = readDistributionIds(root, site);
invalidate(previewDistributionId);

console.log(`\nPreview updated: https://preview.${site.domain} (basic auth applies)`);
