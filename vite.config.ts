import { transportServer } from './scripts/transport-server.mjs';
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { readdirSync } from 'node:fs';

const contentPages = ['architecture', 'videos'].flatMap(directory =>
  readdirSync(new URL(`./${directory}/`, import.meta.url))
    .filter(filename => filename.endsWith('.html'))
    .map(filename => `${directory}/${filename}`),
);

export default defineConfig({
  // The solver is optional and stays on the local development host.
  plugins: [transportServer()],
  // The managed Sites preview uses this explicit development hostname.
  server: { port: 4562, strictPort: true, allowedHosts: ['terminal.local'] },
  preview: { allowedHosts: ['terminal.local'] },
  build: {
    rolldownOptions: {
      input: ['index.html', 'motivation.html', 'gallery.html', 'arc-agi-3.html', 'symbolic-reasoning.html', 'architecture.html', 'videos.html', 'contact.html', 'reasoning-lab.html', 'sic-g-review.html', ...contentPages]
        .map(path => fileURLToPath(new URL(`./${path}`, import.meta.url))),
    },
  },
});
