import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The design concepts were retired once the client picked Void; keep old links working.
  async redirects() {
    return [{ source: "/concept-:n", destination: "/", permanent: false }];
  },
};

export default nextConfig;
