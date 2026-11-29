/** @type {import('next').NextConfig} */

// Fully static site (served from the domain root on Cloudflare Pages).
// Languages are plain routes: /nl/... and /en/... (Next's built-in i18n is not
// supported with `output: "export"`).
const isDev = process.env.NODE_ENV !== "production";

const nextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

// `next dev` doesn't serve public/admin/index.html for "/admin" or "/admin/".
// Redirects aren't supported in a static export, so only add this in dev;
// in production public/_redirects (Cloudflare Pages) handles it.
if (isDev) {
  nextConfig.redirects = async () => [
    { source: "/admin", destination: "/admin/index.html", permanent: false },
    { source: "/admin/", destination: "/admin/index.html", permanent: false },
  ];
}

export default nextConfig;
