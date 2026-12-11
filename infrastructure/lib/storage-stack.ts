import { CfnOutput, RemovalPolicy, Stack, StackProps } from 'aws-cdk-lib';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as s3 from 'aws-cdk-lib/aws-s3';
import { Construct } from 'constructs';

export interface StorageStackProps extends StackProps {
  appName: string;
  bucketName: string;
}

/**
 * The single bucket hosting every site: sites/<name>/preview and sites/<name>/public prefixes.
 *
 * OAC access is granted HERE with an account-wide wildcard instead of per distribution —
 * the per-distribution statements the OAC origin would write (one per site stack) contain
 * the distribution ARN, which makes the storage stack depend on every site stack, which in
 * turn depends on the bucket's RegionalDomainName — a dependency cycle. One wildcard
 * statement (any distribution in THIS account) keeps site stacks fully independent.
 */
export class StorageStack extends Stack {
  public readonly bucket: s3.IBucket;

  constructor(scope: Construct, id: string, props: StorageStackProps) {
    super(scope, id, props);

    this.bucket = new s3.Bucket(this, 'SitesBucket', {
      bucketName: props.bucketName,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      versioned: false, // content is rebuildable from git; versioning would double storage cost
      removalPolicy: RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });

    this.bucket.addToResourcePolicy(
      new iam.PolicyStatement({
        actions: ['s3:GetObject'],
        principals: [new iam.ServicePrincipal('cloudfront.amazonaws.com')],
        resources: [this.bucket.arnForObjects('*')],
        conditions: {
          ArnLike: {
            'AWS:SourceArn': `arn:aws:cloudfront::${Stack.of(this).account}:distribution/*`,
          },
        },
      }),
    );

    new CfnOutput(this, 'BucketName', { value: this.bucket.bucketName });
  }
}
