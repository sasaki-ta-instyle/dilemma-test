import type { NextConfig } from "next";

const APP_NAME = "dilemma-test";

// Vercel プレビュー時は basePath を外す
const isVercel = process.env.VERCEL === "1";

const nextConfig: NextConfig = {
  output: "standalone",
  basePath: isVercel ? "" : `/${APP_NAME}`,
  assetPrefix: isVercel ? undefined : `/${APP_NAME}`,
  trailingSlash: false,
  reactStrictMode: true,
};

export default nextConfig;
