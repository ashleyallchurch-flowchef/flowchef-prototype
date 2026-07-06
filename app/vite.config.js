import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Standard Vite + React setup. Nothing FlowChef-specific here.
export default defineConfig({
  plugins: [react()],
});
