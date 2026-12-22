import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import vercel from "@astrojs/vercel";

export default defineConfig({
  site: "https://nancychauhan.com",
  // Pages stay static; only /api/vote runs as a function.
  adapter: vercel(),
  redirects: {
    "/blog/delete-the-instance-not-the-disk": "/blog/gpu-cold-starts",
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
