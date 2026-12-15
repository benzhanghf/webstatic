import { Annotations, App } from 'aws-cdk-lib'
import { loadRoot, loadSites } from '../../scripts/common'
import { CiStack } from '../lib/ci-stack'
import { SiteStack } from '../lib/site-stack'
import { StorageStack } from '../lib/storage-stack'

const root = loadRoot()
const sites = loadSites()

const app = new App()

// REGION LAYOUT: the storage bucket and the CI role live in the main region
// (ap-southeast-2 — the company is Australian, so Sydney gives AU viewers same-region
// origin fetches and AU engineers a local control plane). Each SITE stack is pinned to
// us-east-1 because ACM certificates for CloudFront are only valid there; everything a
// site stack creates (distributions, functions, DNS records) is global, so that placement
// is purely a certificate requirement.
const mainEnv = { account: root.account, region: root.region }
const cloudfrontEnv = { account: root.account, region: 'us-east-1' }

// The single shared bucket: sites/<name>/public prefixes per site.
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

for (const site of sites) {
  new SiteStack(app, `${root.appName}-${site.name}`, {
    env: cloudfrontEnv,
    stackName: `${root.appName}-${site.name}`,
    appName: root.appName,
    site,
    bucketName: root.bucketName,
    bucketRegion: root.region,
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
