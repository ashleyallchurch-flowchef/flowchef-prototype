import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Builds a self-contained "demo mode" version of the app: every
// Supabase-backed data module is swapped for an in-memory mock with
// realistic sample data (see src/demo/), and login is replaced with a
// manager/team-member toggle. This is ONLY for generating a live,
// clickable preview to look at — the real app (built via vite.config.js
// / `npm run build`) is what actually gets deployed.
export default defineConfig({
  plugins: [react()],
  resolve: {
    // Anchored to match the WHOLE relative import specifier (e.g.
    // "../lib/dishes" or "../../lib/dishes"), not just the "lib/dishes"
    // suffix — Vite's alias replace() only swaps the matched substring,
    // so a bare suffix match here would leave the "../" prefix stuck in
    // front of the absolute replacement path.
    alias: [
      { find: /^(\.\.?\/)+lib\/dishes$/, replacement: path.resolve(__dirname, 'src/demo/dishes.js') },
      { find: /^(\.\.?\/)+lib\/events$/, replacement: path.resolve(__dirname, 'src/demo/events.js') },
      { find: /^(\.\.?\/)+lib\/recurringServices$/, replacement: path.resolve(__dirname, 'src/demo/recurringServices.js') },
      { find: /^(\.\.?\/)+lib\/profiles$/, replacement: path.resolve(__dirname, 'src/demo/profiles.js') },
      { find: /^(\.\.?\/)+lib\/shifts$/, replacement: path.resolve(__dirname, 'src/demo/shifts.js') },
      { find: /^(\.\.?\/)+lib\/holidays$/, replacement: path.resolve(__dirname, 'src/demo/holidays.js') },
      { find: /^(\.\.?\/)+lib\/menus$/, replacement: path.resolve(__dirname, 'src/demo/menus.js') },
      { find: /^(\.\.?\/)+lib\/contracts$/, replacement: path.resolve(__dirname, 'src/demo/contracts.js') },
      // brigadePlan.js lives inside lib/ itself, so its own import of
      // holidays.js is a same-directory "./holidays" — the regexes
      // above never match that (no "lib/" prefix to find), which is
      // exactly how the real holidays.js (and via it, supabaseClient.js)
      // was slipping into this build undetected.
      { find: /^\.\/holidays$/, replacement: path.resolve(__dirname, 'src/demo/holidays.js') },
      { find: /^(\.\.?\/)+auth\/AuthContext$/, replacement: path.resolve(__dirname, 'src/demo/AuthContext.jsx') },
      { find: /^(\.\.?\/)+auth\/ProtectedRoute$/, replacement: path.resolve(__dirname, 'src/demo/ProtectedRoute.jsx') },
    ],
  },
  build: {
    outDir: 'dist-demo',
    rollupOptions: {
      input: path.resolve(__dirname, 'demo.html'),
    },
  },
});
