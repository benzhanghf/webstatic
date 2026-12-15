// CloudFront Function sources, kept as data so each SiteStack can create its own copy of
// each function (CloudFront stacks live in us-east-1 and stacks cannot share resources
// across regions; per-site functions cost nothing against the 100-per-account quota).
//
// RUNTIME NOTE — cloudfront-js-1.0, not 2.0. Verified live 2026-12-11: functions on the
// 2.0 runtime returned FunctionExecutionError for every request in this account — even a
// no-op handler published to LIVE — while identical logic ran fine on 1.0. In the 1.0
// runtime handlers are plain functions, not ESM exports. If AWS ever resolves 2.0,
// migrating is: add `export` and switch the runtime to JS_2_0.
//
// RESPONSE SHAPE NOTE — CloudFront Functions response headers use the flat map form
// `{ 'header-name': { value: '...' } }`. Lambda@Edge-style arrays of `{ key, value }`
// fail validation (FunctionValidationError).

/** Rewrites pretty URLs to the exported HTML files.
 *
 * S3 REST origins (the kind used with Origin Access Control) do NOT resolve index
 * documents or default objects, so / and /about would 404 without this. Sites use
 * next.config's trailingSlash:false, so pages export as about.html and canonical URLs
 * are slash-free (/about). Mapping: '/' -> /index.html; '/about/' -> /about.html
 * (slash-tolerant for bookmarks/legacy links); '/about' -> /about.html. Asset URIs
 * (_next/static/..., favicon.svg, sitemap.xml) contain a dot and pass through.
 *
 * Viewer-request functions run BEFORE the origin path is applied — this code must only
 * ever see site-root URIs, never sites/<name>/...
 */
export const INDEX_REWRITE_SOURCE = `function handler(event) {
  var request = event.request;
  var uri = request.uri;
  if (uri === '/') {
    request.uri = '/index.html';
  } else if (uri.endsWith('/')) {
    request.uri = uri.slice(0, -1) + '.html';
  } else if (!uri.split('/').pop().includes('.')) {
    request.uri = uri + '.html';
  }
  return request;
}`
