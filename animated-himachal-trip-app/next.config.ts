import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Make sure the face photos in public/photos are bundled for the serverless listing route.
  outputFileTracingIncludes: {
    "/api/drive/photos": ["./public/photos/**/*"],
  },
};

export default nextConfig;
