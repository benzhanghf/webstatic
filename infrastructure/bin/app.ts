import { Annotations, App } from 'aws-cdk-lib'
import { GetParameterCommand, SSMClient } from '@aws-sdk/client-ssm'
import { fail, loadRoot, loadSites } from '../../scripts/common'
import { CiStack } from '../lib/ci-stack'
import { SiteStack } from '../lib/site-stack'
import { StorageStack } from '../lib/storage-stack'

const root = loadRoot()
const sites = loadSites()

const app = new App()

// REGION LAYOUT: the storage bucket, SSM parameters and the CI role live in the main
// region (ap-southeast-2 — the company is Australian, so Sydney gives AU viewers
// same-region origin fetches and AU engineers a local control plane). Each SITE stack
// is pinned to us-east-1 because ACM certificates for CloudFront are only valid there;
// everything a site stack creates (distributions, functions, DNS records) is global,
// so that placement is purely a certificate requirement.
const mainEnv = { account: root.account, region: root.region }
const cloudfrontEnv = { account: root.account, region: 'us-east-1' }

// The single shared bucket: sites/<name>/preview and sites/<name>/public prefixes per site.
// Site stacks import the bucket by name (no cross-stack reference — also required because
// these stacks are in different regions), so every stack is fully independent.
new StorageStack(app, `${root.appName}-storage`, {
  env: mainEnv,
  stackName: `${root.appName}-storage`,
  appName: root.appName,
  bucketName: root.bucketName,
})

new CiStack(app, `${root.appName}-ci`, {
  env: mainEnv,
  stackName: `${root.appName}-ci`,
  appName: root.appName,
  githubRepo: root.githubRepo,
  createOidcProvider: root.createOidcProvider,
  bucketName: root.bucketName,
})

// The auth hash is read fresh on every synth (no CDK context cache) so password rotation
// applies on the next `site:deploy` without tricks. It lives in the main region.
const ssm = new SSMClient({ region: root.region })

for (const site of sites) {
  const parameterName = `/${root.appName}/${site.name}/basic-auth-hash`
  let authHash: string | undefined
  try {
    authHash = (await ssm.send(new GetParameterCommand({ Name: parameterName }))).Parameter?.Value
  } catch (error) {
    fail(
      `Could not read SSM parameter "${parameterName}" (${(error as Error).name}).\n` +
        `Create it first:  npm run auth:set -- --site ${site.name}`,
    )
  }
  if (!authHash) {
    fail(
      `SSM parameter "${parameterName}" is empty. Re-run: npm run auth:set -- --site ${site.name}`,
    )
  }

  new SiteStack(app, `${root.appName}-${site.name}`, {
    env: cloudfrontEnv,
    stackName: `${root.appName}-${site.name}`,
    appName: root.appName,
    site,
    bucketName: root.bucketName,
    bucketRegion: root.region,
    authHash,
  })
}

// Site stacks import the shared bucket by name, so CDK cannot attach the per-distribution
// OAC policy statement from there and warns on every synth. The real grant is the
// account-wide wildcard in StorageStack (lib/storage-stack.ts), so the warning is noise.
// acknowledgeWarning() only strips warnings already attached to the tree, so this must
// stay below the stack constructors and above synth.
Annotations.of(app).acknowledgeWarning(
  '@aws-cdk/aws-cloudfront-origins:updateImportedBucketPolicyOac',
  'Bucket policy is granted account-wide by StorageStack',
)

app.synth()
