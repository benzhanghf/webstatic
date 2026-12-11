import { CfnOutput, Duration, Stack, StackProps } from 'aws-cdk-lib';
import * as acm from 'aws-cdk-lib/aws-certificatemanager';
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront';
import * as origins from 'aws-cdk-lib/aws-cloudfront-origins';
import * as route53 from 'aws-cdk-lib/aws-route53';
import * as targets from 'aws-cdk-lib/aws-route53-targets';
import * as s3 from 'aws-cdk-lib/aws-s3';
import { Construct } from 'constructs';

export interface SiteConfig {
  name: string;
  domain: string;
  hostedZoneId: string;
  includeWww: boolean;
  priceClass: string;
}

export interface SiteStackProps extends StackProps {
  appName: string;
  site: SiteConfig;
  /** Name of the shared bucket (imported by name so this stack stays fully independent). */
  bucketName: string;
  indexRewrite: cloudfront.IFunction;
  /** sha256 hex digest of the "user:password" string, from SSM (see bin/app.ts). */
  authHash: string;
}

const PRICE_CLASSES: Record<string, cloudfront.PriceClass> = {
  PRICE_CLASS_100: cloudfront.PriceClass.PRICE_CLASS_100,
  PRICE_CLASS_200: cloudfront.PriceClass.PRICE_CLASS_200,
  PRICE_CLASS_ALL: cloudfront.PriceClass.PRICE_CLASS_ALL,
};

// HTTP Basic auth gate for the preview distribution (runtime cloudfront-js-1.0 — see the
// note in functions-stack.ts; crypto and Buffer are globals in this runtime, no imports).
// The stored value is a one-way SHA-256 hash — the plaintext password never reaches AWS.
// Viewer-request functions run BEFORE the cache lookup, so cached objects stay gated;
// the Authorization header is not in the CachingOptimized cache key and is not forwarded
// to the S3 origin. There is no timingSafeEqual in this runtime — both sides are fixed
// 64-char hex digests, so `===` comparison is the accepted pattern here.
function basicAuthSource(expectedHashHex: string): string {
  return `function handler(event) {
  var request = event.request;
  var authHeader = request.headers['authorization'];
  var auth = authHeader ? authHeader.value : '';
  if (auth.indexOf('Basic ') === 0) {
    var decoded = '';
    try {
      decoded = Buffer.from(auth.slice(6).trim(), 'base64').toString('utf8');
    } catch (err) {
      decoded = '';
    }
    if (decoded && crypto.createHash('sha256').update(decoded).digest('hex') === '${expectedHashHex}') {
      return request;
    }
  }
  return {
    statusCode: 401,
    statusDescription: 'Unauthorized',
    headers: {
      'www-authenticate': { value: 'Basic realm="Client preview", charset="UTF-8"' },
      'content-type': { value: 'text/html; charset=utf-8' },
      'cache-control': { value: 'no-store' },
    },
  };
}
`;
}

/** One site = one ACM cert + public/preview CloudFront distributions + Route53 alias records. */
export class SiteStack extends Stack {
  constructor(scope: Construct, id: string, props: SiteStackProps) {
    super(scope, id, props);
    const { site, appName } = props;

    // Import the shared bucket by NAME — no cross-stack reference, so site stacks can be
    // deployed and destroyed independently. CloudFront access is granted by the storage
    // stack's account-wide OAC policy (see storage-stack.ts).
    const bucket = s3.Bucket.fromBucketName(this, 'SharedBucket', props.bucketName);

    // --- Existing hosted zone (created manually in the Route53 console) ----------
    const zone = route53.HostedZone.fromHostedZoneAttributes(this, 'Zone', {
      zoneName: site.domain,
      hostedZoneId: site.hostedZoneId,
    });

    // --- ACM certificate: must be in us-east-1 for CloudFront --------------------
    // DNS validation records are created automatically in the existing zone.
    // First deploy waits for issuance — 5-30 minutes is normal.
    const cert = new acm.Certificate(this, 'Certificate', {
      domainName: site.domain,
      subjectAlternativeNames: [
        ...(site.includeWww ? [`www.${site.domain}`] : []),
        `preview.${site.domain}`,
      ],
      validation: acm.CertificateValidation.fromDns(zone),
    });

    // --- Origins: one shared bucket, per-site prefixes ----------------------------
    // CloudFront applies the origin path AFTER viewer-request functions run, so those
    // functions only ever see site-root URIs.
    const publicOrigin = origins.S3BucketOrigin.withOriginAccessControl(bucket, {
      originPath: `sites/${site.name}/public`,
    });
    const previewOrigin = origins.S3BucketOrigin.withOriginAccessControl(bucket, {
      originPath: `sites/${site.name}/preview`,
    });

    // --- Preview basic auth (per site; hash baked into the function source) -------
    const basicAuth = new cloudfront.Function(this, 'BasicAuth', {
      comment: `webstatic: basic auth gate for ${site.name} preview`,
      runtime: cloudfront.FunctionRuntime.JS_1_0, // see functions-stack.ts NOTE 2
      code: cloudfront.FunctionCode.fromInline(basicAuthSource(props.authHash)),
    });

    // --- Preview-only response headers: keep client previews out of search engines.
    // A policy (not a function) so it also applies to 404 responses and costs nothing.
    const previewHeaders = new cloudfront.ResponseHeadersPolicy(this, 'PreviewHeaders', {
      comment: `webstatic: noindex headers for ${site.name} preview`,
      customHeadersBehavior: {
        customHeaders: [{ header: 'x-robots-tag', value: 'noindex, nofollow', override: true }],
      },
    });

    // A missing key on an OAC-protected S3 origin returns 403 (not 404) — map both
    // to the site's 404 page. Do NOT "fix" this by granting s3:ListBucket to the origin.
    const errorResponses: cloudfront.ErrorResponse[] = [
      { httpStatus: 404, responsePagePath: '/404.html', responseHttpStatus: 404, ttl: Duration.seconds(60) },
      { httpStatus: 403, responsePagePath: '/404.html', responseHttpStatus: 404, ttl: Duration.seconds(60) },
    ];

    const defaultBehavior = (
      origin: cloudfront.IOrigin,
      viewerFunctions: cloudfront.IFunction[],
      responseHeadersPolicy?: cloudfront.IResponseHeadersPolicy,
    ): cloudfront.BehaviorOptions => ({
      origin,
      viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
      cachePolicy: cloudfront.CachePolicy.CACHING_OPTIMIZED,
      compress: true,
      functionAssociations: viewerFunctions.map((fn) => ({
        function: fn,
        eventType: cloudfront.FunctionEventType.VIEWER_REQUEST,
      })),
      ...(responseHeadersPolicy ? { responseHeadersPolicy } : {}),
    });

    const commonDistProps = {
      certificate: cert,
      sslSupportMethod: cloudfront.SSLMethod.SNI,
      minimumProtocolVersion: cloudfront.SecurityPolicyProtocol.TLS_V1_2_2021,
      httpVersion: cloudfront.HttpVersion.HTTP2_AND_3,
      priceClass: PRICE_CLASSES[site.priceClass] ?? cloudfront.PriceClass.PRICE_CLASS_100,
      errorResponses,
      enableIpv6: true,
      // defaultRootObject is intentionally NOT set — the shared rewrite function owns '/'.
    };

    const publicDistribution = new cloudfront.Distribution(this, 'PublicDistribution', {
      ...commonDistProps,
      comment: `${appName} ${site.name} public`,
      domainNames: site.includeWww ? [site.domain, `www.${site.domain}`] : [site.domain],
      defaultBehavior: defaultBehavior(publicOrigin, [props.indexRewrite]),
    });

    const previewDistribution = new cloudfront.Distribution(this, 'PreviewDistribution', {
      ...commonDistProps,
      comment: `${appName} ${site.name} preview`,
      domainNames: [`preview.${site.domain}`],
      // basicAuth runs before indexRewrite; both are viewer-request.
      defaultBehavior: defaultBehavior(previewOrigin, [basicAuth, props.indexRewrite], previewHeaders),
    });

    // --- Alias (A + AAAA) records in the existing zone ----------------------------
    const aliasPair = (id: string, recordName: string | undefined, dist: cloudfront.IDistribution): void => {
      new route53.ARecord(this, `${id}A`, {
        zone,
        recordName, // undefined = zone apex
        target: route53.RecordTarget.fromAlias(new targets.CloudFrontTarget(dist)),
      });
      new route53.AaaaRecord(this, `${id}Aaaa`, {
        zone,
        recordName,
        target: route53.RecordTarget.fromAlias(new targets.CloudFrontTarget(dist)),
      });
    };
    aliasPair('PublicApex', undefined, publicDistribution);
    if (site.includeWww) aliasPair('PublicWww', 'www', publicDistribution);
    aliasPair('Preview', 'preview', previewDistribution);

    // --- Outputs consumed by the deploy scripts ------------------------------------
    new CfnOutput(this, 'PublicDistributionId', { value: publicDistribution.distributionId });
    new CfnOutput(this, 'PreviewDistributionId', { value: previewDistribution.distributionId });
    new CfnOutput(this, 'PublicUrl', { value: `https://${site.domain}` });
    new CfnOutput(this, 'PreviewUrl', { value: `https://preview.${site.domain}` });
  }
}
