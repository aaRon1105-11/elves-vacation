import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';

export default defineConfig({
  // Set SITE_BASE when the site is served from a folder instead of its own address.
  base: process.env.SITE_BASE ?? '/',
  integrations: [svelte()],
  devToolbar: { enabled: false },
  server: { host: '127.0.0.1', port: 8795, allowedHosts: true },
});
