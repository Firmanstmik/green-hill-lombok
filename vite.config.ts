import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { fastStart } from "./scripts/fast-start";

/**
 * Site-wide social image (public/share/home.jpg, made by scripts/build-share-cards.mjs).
 * Social networks need an absolute URL. The production host is the fallback
 * until VITE_SITE_URL is set. Search engines read who this is from the JSON-LD.
 */
function socialImage(site: string): Plugin {
  const configured = /^https:\/\/[^/]+$/.test(site) ? site : "";
  const base = configured || "https://green-hill-lombok.vercel.app";
  return {
    name: "green-hill-social-image",
    transformIndexHtml(html) {
      const url = `${base}/share/home.jpg`;
      const who = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          { '@type': 'Organization', '@id': `${base}/#organization`, name: 'Green Hill Lombok', url: base, logo: `${base}/favicon-512.png`, image: url, areaServed: 'Lombok, Indonesia', sameAs: ['https://www.instagram.com/greenhilllombok/'] },
          { '@type': 'WebSite', '@id': `${base}/#website`, name: 'Green Hill Lombok', url: base, inLanguage: ['en', 'id', 'nl', 'es'], publisher: { '@id': `${base}/#organization` } },
        ],
      });
      return html.replace(
        '<meta name="twitter:card" content="summary_large_image" />',
        `<meta property="og:image" content="${url}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:type" content="image/jpeg" />
    <meta property="og:image:alt" content="Green Hill Lombok" />
    <meta name="twitter:image" content="${url}" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">${who}</script>`,
      );
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [
    react(),
    fastStart((loadEnv(mode, process.cwd(), "VITE_").VITE_SUPABASE_URL ?? "").trim()),
    socialImage((loadEnv(mode, process.cwd(), "").VITE_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "")).trim().replace(/\/+$/, "")),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // Core React runtime — cached long-term
          'vendor-react': [
            'react',
            'react-dom',
            'react-router-dom',
          ],
          // UI primitives
          'vendor-radix': [
            '@radix-ui/react-alert-dialog',
            '@radix-ui/react-dialog',
            '@radix-ui/react-dropdown-menu',
            '@radix-ui/react-label',
            '@radix-ui/react-popover',
            '@radix-ui/react-select',
            '@radix-ui/react-slot',
            '@radix-ui/react-toast',
            '@radix-ui/react-tooltip',
          ],
          // Animation library
          'vendor-framer': ['framer-motion'],
          // Mapping — opportunity memo and the admin editor
          'vendor-mapbox': ['mapbox-gl'],
          // Drag-and-drop — admin photo ordering
          'vendor-dnd': [
            '@dnd-kit/core',
            '@dnd-kit/sortable',
            '@dnd-kit/utilities',
          ],
          // Supabase + data fetching
          'vendor-data': [
            '@supabase/supabase-js',
            '@tanstack/react-query',
          ],
          // Rich text editor — admin opportunity editor
          'vendor-tiptap': [
            '@tiptap/react',
            '@tiptap/starter-kit',
            '@tiptap/extension-placeholder',
          ],
        },
      },
    },
  },
}));
