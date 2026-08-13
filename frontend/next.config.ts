import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Emits .next/standalone — a self-contained server with only the traced
  // dependencies, so the production image does not carry node_modules.
  // No effect on `next dev`.
  output: "standalone",
};

export default nextConfig;
