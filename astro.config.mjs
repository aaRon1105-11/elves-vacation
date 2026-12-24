import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';

export default defineConfig({
  integrations: [svelte()],
  devToolbar: { enabled: false },
  server: { host: '127.0.0.1', port: 8795, allowedHosts: true },
});
