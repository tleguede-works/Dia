import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // `next dev` réécrit AGENTS.md (règles Next.js) : il est sous verrou Rule Smith et l'audit échoue.
  agentRules: false,
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
