/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export: everything is emitted to out/ as plain HTML — required for S3 hosting.
  output: 'export',
  // Directory-style URLs (/about/ -> out/about/index.html) so S3 + the CloudFront
  // index.html rewrite function resolve every page naturally.
  trailingSlash: true,
  // next/image optimization needs a server; static export ships unoptimized images.
  images: { unoptimized: true },
};

export default nextConfig;
