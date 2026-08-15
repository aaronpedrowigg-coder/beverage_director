import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typedRoutes: true,
  // Only affects `next dev`. Lets the dev server be reached through a tunnel for
  // demos on a real phone; without it Next warns now and will refuse later.
  allowedDevOrigins: ["*.trycloudflare.com", "*.ngrok-free.app", "*.loca.lt"],
};

export default nextConfig;
