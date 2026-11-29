// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://neksfyris.github.io',
  trailingSlash: 'always',
  integrations: [sitemap()],
  build: { format: 'directory' },
});
