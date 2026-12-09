// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://york.qzz.io',
  output: 'static',
  i18n: {
    locales: ['en', 'tw', 'ja'],
    defaultLocale: 'en',
    routing: {
      prefixDefaultLocale: false
    }
  },
  prefetch: {
    defaultStrategy: 'viewport'
  },
  image: {
    remotePatterns: [{ protocol: 'https', hostname: 'avatars.githubusercontent.com' }]
  },
  server: {
    host: true,
    port: 3000
  },
  vite: {
    server: {
      proxy: {
        '/listenbrainz-api': {
          target: 'https://api.listenbrainz.org',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/listenbrainz-api/, '')
        }
      }
    }
  },
  integrations: [sitemap()]
});
