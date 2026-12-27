import type { NextConfig } from "next";

const config: NextConfig = {
  turbopack: { root: __dirname },
  images: { localPatterns: [{ pathname: "/products/**", search: "" }, { pathname: "/media/**", search: "" }] },
  // The JSON database is read while running and must not be bundled into the build.
  outputFileTracingExcludes: { "/**": ["./data/**"] },
};

export default config;
