/** @type {import('next').NextConfig} */
const nextConfig = {
  // Multi-zones: keeps this app's JS and CSS files apart from the host's and
  // the other zones'. Pages live under /fleet for the same reason.
  assetPrefix: "/fleet-static",
  transpilePackages: ["@tms/shared-ui"],
};

export default nextConfig;
