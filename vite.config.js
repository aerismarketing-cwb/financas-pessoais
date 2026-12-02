import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' faz o app funcionar tanto na raiz quanto em /financas-pessoais/ (GitHub Pages)
export default defineConfig({ plugins: [react()], base: './' });
