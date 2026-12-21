import { defineConfig, type Plugin } from 'vite';

/** Link previews need full web addresses. The deploy workflow passes the site's address in SITE_URL. */
function siteUrl(): Plugin {
  const url = (process.env.SITE_URL ?? '').replace(/\/?$/, '/');
  return {
    name: 'site-url',
    transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', url === '/' ? './' : url),
  };
}

export default defineConfig({
  // Relative paths, so the card works at username.github.io/any-repo-name/
  base: './',
  plugins: [siteUrl()],
  build: { target: 'es2020', assetsInlineLimit: 2048, chunkSizeWarningLimit: 900 },
});
