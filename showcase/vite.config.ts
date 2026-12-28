import { defineConfig } from 'vite';
import path from 'node:path';
import fs from 'node:fs';

const wwwDir = path.resolve(__dirname, '../www');

export default defineConfig({
  base: '/',
  publicDir: false,
  build: {
    outDir: path.resolve(__dirname, 'dist'),
    emptyOutDir: true,
    assetsDir: 'evostudio-assets/app',
    target: 'es2022',
    rollupOptions: {
      input: path.resolve(__dirname, 'evostudio.html'),
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'vendor-three';
          return undefined;
        },
      },
    },
  },
  server: {
    port: 5173,
    open: '/evostudio.html',
    fs: {
      allow: [path.resolve(__dirname, '..')],
    },
  },
  plugins: [
    {
      name: 'serve-www-in-dev',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const urlPath = (req.url || '').split('?')[0];
          if (
            urlPath === '/' ||
            urlPath.startsWith('/evostudio.html') ||
            urlPath.startsWith('/src/') ||
            urlPath.startsWith('/@') ||
            urlPath.startsWith('/node_modules/')
          ) {
            return next();
          }
          if (urlPath === '/evostudio') {
            req.url = '/evostudio.html';
            return next();
          }
          const candidate = path.join(wwwDir, decodeURIComponent(urlPath));
          if (
            candidate.startsWith(wwwDir) &&
            fs.existsSync(candidate) &&
            fs.statSync(candidate).isFile()
          ) {
            const ext = path.extname(candidate).toLowerCase();
            const mime: Record<string, string> = {
              '.js': 'application/javascript',
              '.css': 'text/css',
              '.html': 'text/html',
              '.webp': 'image/webp',
              '.png': 'image/png',
              '.jpg': 'image/jpeg',
              '.svg': 'image/svg+xml',
              '.woff2': 'font/woff2',
              '.mp3': 'audio/mpeg',
              '.ogg': 'audio/ogg',
              '.json': 'application/json',
            };
            res.setHeader('Content-Type', mime[ext] || 'application/octet-stream');
            fs.createReadStream(candidate).pipe(res);
            return;
          }
          return next();
        });
      },
      closeBundle() {
        const distDir = path.resolve(__dirname, 'dist');
        const builtHtml = path.join(distDir, 'evostudio.html');
        const builtAssets = path.join(distDir, 'evostudio-assets', 'app');
        const targetHtml = path.join(wwwDir, 'evostudio.html');
        const targetAssets = path.join(wwwDir, 'evostudio-assets', 'app');

        if (fs.existsSync(builtHtml)) {
          fs.copyFileSync(builtHtml, targetHtml);
        }
        if (fs.existsSync(builtAssets)) {
          fs.rmSync(targetAssets, { recursive: true, force: true });
          fs.mkdirSync(targetAssets, { recursive: true });
          fs.cpSync(builtAssets, targetAssets, { recursive: true });
        }
      },
    },
  ],
});
