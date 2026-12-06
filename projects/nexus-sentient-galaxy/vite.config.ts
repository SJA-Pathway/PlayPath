import { defineConfig } from 'vite';

export default defineConfig({
  // The game is served at /play/; the landing page (landing/) is copied to the dist root by scripts/build-site.mjs.
  base: '/play/',
  build: {
    outDir: 'dist/play',
    target: 'es2022',
    chunkSizeWarningLimit: 900,
    rollupOptions: { output: { manualChunks: { three: ['three'] } } },
  },
  server: {
    // `npm run dev` serves the client only; run `npx wrangler dev` alongside for /api (multiplayer + Claude NPCs).
    proxy: { '/api': { target: 'http://localhost:8787', ws: true } },
  },
});
