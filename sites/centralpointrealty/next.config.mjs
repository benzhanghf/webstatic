/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export: everything is emitted to out/ as plain HTML — required for S3 hosting.
  output: 'export',
  // Slash-free canonical URLs: pages export as about.html (not about/index.html) and
  // Next generates /about style links. The CloudFront rewrite function maps
  // /about -> about.html (and tolerates /about/ bookmark-style requests).
  trailingSlash: false,
  // next/image optimization needs a server; static export ships unoptimized images.
  images: { unoptimized: true },
}

export default nextConfig
