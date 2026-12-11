import {
  invalidate,
  loadRoot,
  parseFlags,
  readDistributionIds,
  requireSite,
  runAws,
  sitePrefix,
} from './common';

const site = requireSite();
const root = loadRoot();
const flags = parseFlags(process.argv.slice(2));
const dryRun = flags['dry-run'] === true || flags.dryrun === true;

const { publicDistributionId } = readDistributionIds(root, site);

if (dryRun) {
  console.log('DRY RUN — no changes will be made. Showing what promote would copy:\n');
} else {
  console.log('Promoting preview -> public (server-side copy, no download) ...');
}

// Prefix-to-prefix sync inside the same bucket = server-side CopyObject calls.
// No --cache-control here: metadata was set correctly on the preview upload and is
// preserved by the copy. --delete prunes public files that the approved build no
// longer contains — safe because preview deploys always exact-mirror their build.
runAws([
  's3',
  'sync',
  sitePrefix(root, site, 'preview'),
  sitePrefix(root, site, 'public'),
  '--delete',
  ...(dryRun ? ['--dryrun'] : []),
]);

if (dryRun) {
  console.log('\nDry run complete. Run without --dry-run to apply.');
} else {
  invalidate(publicDistributionId);
  console.log(`\nPublic site updated: https://${site.domain}`);
}
