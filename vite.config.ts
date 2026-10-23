import react from '@vitejs/plugin-react';
import { readFileSync, writeFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';

// One list of response headers: `vite preview` serves them, and the build writes them to
// dist/_headers (Cloudflare Pages and Netlify read that file).
const headers: Record<string, string> = JSON.parse(readFileSync(new URL('./security-headers.json', import.meta.url), 'utf8'));

const headersFile = (): Plugin => ({
  name: 'headers-file',
  apply: 'build',
  writeBundle(opts) {
    const lines = Object.entries(headers).map(([k, v]) => `  ${k}: ${v}`);
    // Hashed assets never change; Pyodide's files are versioned by folder contents, so revalidate.
    const out = ['/*', ...lines, '', '/assets/*', '  Cache-Control: public, max-age=31536000, immutable', ''].join('\n');
    writeFileSync(`${opts.dir}/_headers`, out);
  },
});

export default defineConfig({
  plugins: [react(), headersFile()],
  base: './',
  worker: { format: 'es' },
  build: {
    chunkSizeWarningLimit: 1500, // the problem catalog is one chunk; Pyodide itself is loaded at runtime
    rolldownOptions: {
      // Libraries in their own file: it stays cached when only the content changes.
      output: { codeSplitting: { groups: [{ name: 'vendor', test: /node_modules/ }] } },
    },
  },
  server: { port: 5199 },
  preview: { port: 5198, headers },
});
