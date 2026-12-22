import { defineConfig } from "astro/config";

export default defineConfig({
  srcDir: "./v2",
  publicDir: "./v2/static",
  devToolbar: { enabled: false },
});
