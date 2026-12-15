import { CfnOutput, Duration, Stack, StackProps } from 'aws-cdk-lib'
import * as acm from 'aws-cdk-lib/aws-certificatemanager'
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront'
import * as origins from 'aws-cdk-lib/aws-cloudfront-origins'
import * as route53 from 'aws-cdk-lib/aws-route53'
import * as targets from 'aws-cdk-lib/aws-route53-targets'
import * as s3 from 'aws-cdk-lib/aws-s3'
import { Construct } from 'constructs'
import { INDEX_REWRITE_SOURCE } from './function-sources'

export interface SiteConfig {
  name: string
  domain: string
  hostedZoneId: string
  includeWww: boolean
  priceClass: string
}

export interface SiteStackProps extends StackProps {
  appName: string
  site: SiteConfig
  /** Name of the shared bucket (lives in the storage region, imported by name only). */
  bucketName: string
  /** Region the shared bucket lives in (e.g. ap-southeast-2) — drives its origin endpoint. */
  bucketRegion: string
}

const PRICE_CLASSES: Record<string, cloudfront.PriceClass> = {
  PRICE_CLASS_100: cloudfront.PriceClass.PRICE_CLASS_100,
  PRICE_CLASS_200: cloudfront.PriceClass.PRICE_CLASS_200,
  PRICE_CLASS_ALL: cloudfront.PriceClass.PRICE_CLASS_ALL,
}

/**
 * One site = one ACM cert + public CloudFront distribution + Route53 alias records.
 *
 * This stack lives in us-east-1 (ACM certificates for CloudFront are only valid there).
 * The resources it creates are GLOBAL — distributions and CloudFront Functions have no
 * regional footprint — so nothing about the site actually "runs" in the US. The S3 origin
 * lives in the storage region (Sydney), so cache misses fetch from same-region S3.
 *
 * There is no preview environment — clients preview via `npm run dev` locally, and deploys
 * go straight to public.
 */
export class SiteStack extends Stack {
  constructor(scope: Construct, id: string, props: SiteStackProps) {
    super(scope, id, props)
    const { site, appName } = props

    // --- Existing hosted zone (created manually in the Route53 console) ----------
    const zone = route53.HostedZone.fromHostedZoneAttributes(this, 'Zone', {
      zoneName: site.domain,
      hostedZoneId: site.hostedZoneId,
    })

    // --- ACM certificate: must be in us-east-1 for CloudFront --------------------
    // DNS validation records are created automatically in the existing zone.
    // First deploy waits for issuance — 5-30 minutes is normal.
    const cert = new acm.Certificate(this, 'Certificate', {
      domainName: site.domain,
      subjectAlternativeNames: site.includeWww ? [`www.${site.domain}`] : [],
      validation: acm.CertificateValidation.fromDns(zone),
    })

    // --- Shared bucket, imported by NAME + explicit regional endpoint -------------
    // No cross-stack reference, so site stacks deploy/destroy independently; the
    // explicit regional endpoint points the origin at the storage region (Sydney).
    // Importing without it would derive a us-east-1 endpoint (this stack's region) and
    // route every cache miss through the wrong continent.
    const bucket = s3.Bucket.fromBucketAttributes(this, 'SharedBucket', {
      bucketName: props.bucketName,
      bucketRegionalDomainName: `${props.bucketName}.s3.${props.bucketRegion}.amazonaws.com`,
    })

    // CloudFront applies the origin path AFTER viewer-request functions run, so those
    // functions only ever see site-root URIs.
    const publicOrigin = origins.S3BucketOrigin.withOriginAccessControl(bucket, {
      originPath: `sites/${site.name}/public`,
    })

    // --- Per-site CloudFront Function (runtime 1.0 — see function-sources.ts) -----
    const indexRewrite = new cloudfront.Function(this, 'IndexRewrite', {
      comment: `webstatic: index.html rewrite for ${site.name}`,
      runtime: cloudfront.FunctionRuntime.JS_1_0,
      code: cloudfront.FunctionCode.fromInline(INDEX_REWRITE_SOURCE),
    })

    // A missing key on an OAC-protected S3 origin returns 403 (not 404) — map both
    // to the site's 404 page. Do NOT "fix" this by granting s3:ListBucket to the origin.
    const errorResponses: cloudfront.ErrorResponse[] = [
      {
        httpStatus: 404,
        responsePagePath: '/404.html',
        responseHttpStatus: 404,
        ttl: Duration.seconds(60),
      },
      {
        httpStatus: 403,
        responsePagePath: '/404.html',
        responseHttpStatus: 404,
        ttl: Duration.seconds(60),
      },
    ]

    const publicDistribution = new cloudfront.Distribution(this, 'PublicDistribution', {
      certificate: cert,
      sslSupportMethod: cloudfront.SSLMethod.SNI,
      minimumProtocolVersion: cloudfront.SecurityPolicyProtocol.TLS_V1_2_2021,
      httpVersion: cloudfront.HttpVersion.HTTP2_AND_3,
      priceClass: PRICE_CLASSES[site.priceClass] ?? cloudfront.PriceClass.PRICE_CLASS_100,
      errorResponses,
      enableIpv6: true,
      // defaultRootObject is intentionally NOT set — the rewrite function owns '/'.
      comment: `${appName} ${site.name} public`,
      domainNames: site.includeWww ? [site.domain, `www.${site.domain}`] : [site.domain],
      defaultBehavior: {
        origin: publicOrigin,
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        cachePolicy: cloudfront.CachePolicy.CACHING_OPTIMIZED,
        compress: true,
        functionAssociations: [
          { function: indexRewrite, eventType: cloudfront.FunctionEventType.VIEWER_REQUEST },
        ],
      },
    })

    // --- Alias (A + AAAA) records in the existing zone ----------------------------
    const aliasPair = (
      id: string,
      recordName: string | undefined,
      dist: cloudfront.IDistribution,
    ): void => {
      new route53.ARecord(this, `${id}A`, {
        zone,
        recordName, // undefined = zone apex
        target: route53.RecordTarget.fromAlias(new targets.CloudFrontTarget(dist)),
      })
      new route53.AaaaRecord(this, `${id}Aaaa`, {
        zone,
        recordName,
        target: route53.RecordTarget.fromAlias(new targets.CloudFrontTarget(dist)),
      })
    }
    aliasPair('PublicApex', undefined, publicDistribution)
    if (site.includeWww) aliasPair('PublicWww', 'www', publicDistribution)

    // --- Outputs consumed by the deploy scripts ------------------------------------
    new CfnOutput(this, 'PublicDistributionId', { value: publicDistribution.distributionId })
    new CfnOutput(this, 'PublicUrl', { value: `https://${site.domain}` })
  }
}
