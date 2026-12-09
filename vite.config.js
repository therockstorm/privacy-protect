import svg from "@poppanator/sveltekit-svg";
import adapter from "@sveltejs/adapter-vercel";
import { sveltekit } from "@sveltejs/kit/vite";
import basicSsl from "@vitejs/plugin-basic-ssl";
import { mdsvex } from "mdsvex";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    basicSsl(),
    mdsvex({
      extensions: [".md"],
      templates: { default: "./src/routes/blog/post.svelte" },
    }),
    sveltekit({
      adapter: adapter({ runtime: "nodejs26.x" }),
      csp: {
        directives: {
          "base-uri": ["none"],
          "default-src": ["self"],
          "frame-ancestors": ["none"],
          "img-src": ["self", "data:"],
          "object-src": ["none"],
          // See https://github.com/sveltejs/svelte/issues/6662
          "style-src": ["self", "unsafe-inline"],
          "upgrade-insecure-requests": true,
          "worker-src": ["none"],
        },
        mode: "auto",
      },
      extensions: [".md", ".svelte"],
    }),
    svg({ includePaths: ["src/assets/icons/", "src/images/icons/"] }),
  ],
});
