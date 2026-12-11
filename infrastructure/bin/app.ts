import { App } from 'aws-cdk-lib';
import { GetParameterCommand, SSMClient } from '@aws-sdk/client-ssm';
import { fail, loadRoot, loadSites } from '../../scripts/common';
import { CiStack } from '../lib/ci-stack';
import { FunctionsStack } from '../lib/functions-stack';
import { SiteStack } from '../lib/site-stack';
import { StorageStack } from '../lib/storage-stack';

const root = loadRoot();
const sites = loadSites();

const app = new App();
// Everything lives in us-east-1: ACM certificates for CloudFront are only valid there,
// and it keeps cross-stack references single-region. Route53 is global.
const env = { account: root.account, region: root.region };

// The single shared bucket: sites/<name>/preview and sites/<name>/public prefixes per site.
// Site stacks import the bucket by name (no cross-stack reference) and CloudFront access
// is granted by one account-wide OAC policy in the storage stack, so every site stack is
// fully independent — deploy or destroy a client without touching any other stack.
const storage = new StorageStack(app, `${root.appName}-storage`, {
  env,
  stackName: `${root.appName}-storage`,
  appName: root.appName,
  bucketName: root.bucketName,
});

// Account-level shared CloudFront Function (index.html rewrite) — one for the whole
// account instead of one per site keeps per-site usage at 1 (quota: 100 per account).
const sharedFunctions = new FunctionsStack(app, `${root.appName}-functions`, {
  env,
  stackName: `${root.appName}-functions`,
});

new CiStack(app, `${root.appName}-ci`, {
  env,
  stackName: `${root.appName}-ci`,
  appName: root.appName,
  githubRepo: root.githubRepo,
  createOidcProvider: root.createOidcProvider,
  bucketName: root.bucketName,
});

const ssm = new SSMClient({ region: root.region });

for (const site of sites) {
  // Read the basic-auth hash fresh on every synth (SSM at synth time, no CDK context
  // cache) so password rotation applies on the next `site:deploy` without tricks.
  const parameterName = `/${root.appName}/${site.name}/basic-auth-hash`;
  let authHash: string | undefined;
  try {
    authHash = (await ssm.send(new GetParameterCommand({ Name: parameterName }))).Parameter?.Value;
  } catch (error) {
    fail(
      `Could not read SSM parameter "${parameterName}" (${(error as Error).name}).\n` +
        `Create it first:  npm run auth:set -- --site ${site.name}`,
    );
  }
  if (!authHash) {
    fail(`SSM parameter "${parameterName}" is empty. Re-run: npm run auth:set -- --site ${site.name}`);
  }

  new SiteStack(app, `${root.appName}-${site.name}`, {
    env,
    stackName: `${root.appName}-${site.name}`,
    appName: root.appName,
    site,
    bucketName: root.bucketName,
    indexRewrite: sharedFunctions.indexRewrite,
    authHash: authHash,
  });
}

app.synth();
