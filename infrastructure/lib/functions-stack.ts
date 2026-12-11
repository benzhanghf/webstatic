import { Stack, StackProps } from 'aws-cdk-lib';
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront';
import { Construct } from 'constructs';

// Rewrites "directory style" URIs to the index document. S3 REST origins (the kind used
// with Origin Access Control) do NOT resolve index documents, so /about/ would 404
// without this. With next.config's trailingSlash:true every page URL ends in '/', so the
// first branch covers all HTML; the second is a safety net for extensionless legacy links.
// Asset URIs (_next/static/..., favicon.svg, sitemap.xml) contain a dot and pass through.
// NOTE 1: viewer-request functions run BEFORE the origin path is applied — this code must
// only ever see site-root URIs, never sites/<name>/...
// NOTE 2: runtime cloudfront-js-1.0 (no imports, plain function). Verified live 2026-12:
// functions on the 2.0 runtime returned FunctionExecutionError for every request in this
// account — even a no-op handler — while identical logic ran fine on 1.0. If AWS resolves
// that, migrating to JS_2_0 is a two-line change per function (add export, add runtime).
const INDEX_REWRITE_SOURCE = `function handler(event) {
  var request = event.request;
  var uri = request.uri;
  if (uri.endsWith('/')) {
    request.uri = uri + 'index.html';
  } else if (!uri.split('/').pop().includes('.')) {
    request.uri = uri + '/index.html';
  }
  return request;
}`;

export interface FunctionsStackProps extends StackProps {}

export class FunctionsStack extends Stack {
  /** Shared by every site distribution: keeps per-site CloudFront Function usage at 1. */
  public readonly indexRewrite: cloudfront.IFunction;

  constructor(scope: Construct, id: string, props: FunctionsStackProps) {
    super(scope, id, props);

    this.indexRewrite = new cloudfront.Function(this, 'IndexRewrite', {
      comment: 'webstatic: rewrite directory URIs to /index.html for S3 origins',
      runtime: cloudfront.FunctionRuntime.JS_1_0, // see NOTE 2 above re: 2.0 edge failures
      code: cloudfront.FunctionCode.fromInline(INDEX_REWRITE_SOURCE),
    });
  }
}
