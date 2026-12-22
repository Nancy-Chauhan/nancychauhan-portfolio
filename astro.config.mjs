import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://nancychauhan.com",
  redirects: {
    "/blog/delete-the-instance-not-the-disk": "/blog/gpu-cold-starts",
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
