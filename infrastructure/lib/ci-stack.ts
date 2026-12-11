import { CfnOutput, Duration, Stack, StackProps } from 'aws-cdk-lib'
import * as iam from 'aws-cdk-lib/aws-iam'
import { Construct } from 'constructs'

export interface CiStackProps extends StackProps {
  appName: string
  githubRepo: string
  createOidcProvider: boolean
  bucketName: string
}

/**
 * GitHub Actions OIDC federation: workflows assume this role with no stored AWS keys.
 * Trust is pinned to pushes on preview/* branches and workflow_dispatches on main.
 */
export class CiStack extends Stack {
  constructor(scope: Construct, id: string, props: CiStackProps) {
    super(scope, id, props)

    // Only ONE token.actions.githubusercontent.com provider may exist per account —
    // set createOidcProvider=false in config/root.json if another stack already made one.
    const provider = props.createOidcProvider
      ? new iam.OpenIdConnectProvider(this, 'GitHubOidcProvider', {
          url: 'https://token.actions.githubusercontent.com',
          clientIds: ['sts.amazonaws.com'],
        })
      : iam.OpenIdConnectProvider.fromOpenIdConnectProviderArn(
          this,
          'GitHubOidcProvider',
          `arn:aws:iam::${this.account}:oidc-provider/token.actions.githubusercontent.com`,
        )

    const role = new iam.Role(this, 'GithubDeployRole', {
      roleName: `${props.appName}-github-deploy`,
      description: 'Deploy role for webstatic GitHub Actions (preview deploys + promotions)',
      assumedBy: new iam.OpenIdConnectPrincipal(provider).withConditions({
        StringEquals: { 'token.actions.githubusercontent.com:aud': 'sts.amazonaws.com' },
        StringLike: {
          'token.actions.githubusercontent.com:sub': [
            `repo:${props.githubRepo}:ref:refs/heads/preview/*`,
            `repo:${props.githubRepo}:ref:refs/heads/main`,
          ],
        },
      }),
      maxSessionDuration: Duration.hours(2),
    })

    // Path A: direct CLI operations (s3 sync, invalidations, distribution lookups,
    // and SSM reads when the CDK app is synthesized from CI).
    role.addToPolicy(
      new iam.PolicyStatement({
        actions: ['s3:ListBucket', 's3:GetObject', 's3:PutObject', 's3:DeleteObject'],
        resources: [`arn:aws:s3:::${props.bucketName}`, `arn:aws:s3:::${props.bucketName}/*`],
      }),
    )
    role.addToPolicy(
      new iam.PolicyStatement({
        // CreateInvalidation and ListDistributions are not resource-scopable.
        actions: [
          'cloudfront:CreateInvalidation',
          'cloudfront:GetInvalidation',
          'cloudfront:ListDistributions',
        ],
        resources: ['*'],
      }),
    )
    role.addToPolicy(
      new iam.PolicyStatement({
        actions: ['ssm:GetParameter', 'ssm:GetParameters'],
        resources: [`arn:aws:ssm:${this.region}:${this.account}:parameter/${props.appName}/*`],
      }),
    )
    // Path B: CDK resource creation flows through the bootstrap deployment roles.
    role.addToPolicy(
      new iam.PolicyStatement({
        actions: ['sts:AssumeRole', 'sts:TagSession'],
        resources: [`arn:aws:iam::${this.account}:role/cdk-*`],
      }),
    )

    new CfnOutput(this, 'DeployRoleArn', { value: role.roleArn })
  }
}
