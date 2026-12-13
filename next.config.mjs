import { fileURLToPath } from "node:url";

const config = {
  devIndicators: false,
  poweredByHeader: false,
  serverExternalPackages: ["@resvg/resvg-js"],
  turbopack: { root: fileURLToPath(new URL(".", import.meta.url)) },
};
export default config;
