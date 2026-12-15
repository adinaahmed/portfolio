import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { profile, site } from "./src/data/portfolio.ts";

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Fills the page title, description and link-preview text in index.html from portfolio.ts. */
function siteMeta(): Plugin {
  const values: Record<string, string> = {
    __SITE_TITLE__: escapeHtml(site.title),
    __SITE_DESCRIPTION__: escapeHtml(site.description),
    __SITE_SHARE__: escapeHtml(site.shareDescription),
    __SITE_IMAGE_ALT__: escapeHtml(site.imageAlt),
    __SITE_NOSCRIPT__: `${escapeHtml(site.noScript)} <a href="${profile.cv}">${escapeHtml(profile.cv.replace(/^\//, ""))}</a>`,
  };
  return {
    name: "site-meta",
    transformIndexHtml: {
      order: "pre",
      handler: (html) => html.replace(/__SITE_[A-Z_]+__/g, (key) => values[key] ?? key),
    },
  };
}

/**
 * Social previews (Open Graph, Twitter) need absolute image URLs. The site address comes
 * from VITE_SITE_URL if set, otherwise from Vercel's production domain at build time.
 * Without either (local builds) the relative paths are kept.
 */
function absoluteSocialUrls(): Plugin {
  // Read the build environment without needing Node's type definitions.
  const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};
  const fromVercel = env.VERCEL_PROJECT_PRODUCTION_URL;
  const site = (env.VITE_SITE_URL || (fromVercel ? `https://${fromVercel}` : "")).replace(/\/$/, "");
  return {
    name: "absolute-social-urls",
    transformIndexHtml(html) {
      if (!site) return html;
      return html
        .replace(/content="\/og-image\.png"/g, `content="${site}/og-image.png"`)
        .replace(
          "</head>",
          `  <meta property="og:url" content="${site}/" />\n    <link rel="canonical" href="${site}/" />\n  </head>`,
        );
    },
  };
}

export default defineConfig({
  plugins: [react(), siteMeta(), absoluteSocialUrls()],
  // Lets shaders live in src/shaders/*.glsl and be imported as strings with ?raw.
  assetsInclude: ["**/*.glsl"],
  build: {
    // The 3D scene (three.js) is one lazy-loaded chunk of ~1.1 MB (~310 kB gzipped),
    // fetched behind the loading screen; the page shell itself is small.
    chunkSizeWarningLimit: 1300,
  },
});
