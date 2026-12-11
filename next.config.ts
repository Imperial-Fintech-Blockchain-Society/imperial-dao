import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Upgrades are a human decision for this project; stop next dev/build
  // writing agent upgrade reminders into AGENTS.md.
  experimental: { agentUpgrade: false },
};
export default nextConfig;
