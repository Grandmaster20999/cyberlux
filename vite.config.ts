import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'multipage-static-assets-and-404',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            const url = (req.url || '/').split('?')[0];
            if (
              req.method === 'GET' &&
              !url.startsWith('/@') &&
              !url.startsWith('/node_modules') &&
              !url.startsWith('/src') &&
              !url.startsWith('/css') &&
              !url.startsWith('/js') &&
              !url.startsWith('/data') &&
              !url.startsWith('/img') &&
              !url.startsWith('/assets') &&
              !url.includes('.') &&
              url !== '/'
            ) {
              const candidateHtml = path.resolve(__dirname, `${url.replace(/^\//, '')}.html`);
              if (fs.existsSync(candidateHtml)) {
                req.url = `${url}.html`;
                return next();
              }
              const notFoundPath = path.resolve(__dirname, '404.html');
              if (fs.existsSync(notFoundPath)) {
                res.statusCode = 404;
                res.setHeader('Content-Type', 'text/html; charset=utf-8');
                res.end(fs.readFileSync(notFoundPath, 'utf-8'));
                return;
              }
            }
            next();
          });
        },
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          for (const folder of ['src/assets', 'data', 'img']) {
            const srcDir = path.resolve(__dirname, folder);
            const destDir = path.resolve(distDir, folder);
            if (fs.existsSync(distDir) && fs.existsSync(srcDir)) {
              fs.cpSync(srcDir, destDir, {recursive: true, force: true});
            }
          }
        },
      },
    ],
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          catalogo: path.resolve(__dirname, 'catalogo.html'),
          producto: path.resolve(__dirname, 'producto.html'),
          carrito: path.resolve(__dirname, 'carrito.html'),
          contacto: path.resolve(__dirname, 'contacto.html'),
          notFound: path.resolve(__dirname, '404.html'),
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
