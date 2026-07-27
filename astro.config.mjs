import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  output: 'static',
  integrations: [react()],
  vite: {
    build: {
      chunkSizeWarningLimit: 1000, // ponytail: html2pdf.js is 916KB, raise from 500KB default
    },
  },
});
