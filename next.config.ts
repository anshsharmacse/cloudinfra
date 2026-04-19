import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  allowedDevOrigins: [
    "preview-chat-475d450e-d94b-4dff-b299-a63435223f7e.space.z.ai",
  ],
};

export default nextConfig;
