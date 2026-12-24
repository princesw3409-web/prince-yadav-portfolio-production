import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.dirname(fileURLToPath(import.meta.url));
const PREFERRED_PORT = Number.parseInt(process.env.PORT ?? '3000', 10) || 3000;
const MAX_PORT_ATTEMPTS = 25;

const FRAME_PATTERN = /^ezgif-frame-(00[1-9]|0[1-9]\d|1[0-8]\d|19[0-2])\.jpg$/;

const STATIC_FILES = new Map([
  ['/', { file: 'index.html', type: 'text/html; charset=utf-8', cache: 'no-cache' }],
  ['/index.html', { file: 'index.html', type: 'text/html; charset=utf-8', cache: 'no-cache' }],
  ['/css/tokens.css', { file: 'css/tokens.css', type: 'text/css; charset=utf-8', cache: 'no-cache' }],
  ['/css/base.css', { file: 'css/base.css', type: 'text/css; charset=utf-8', cache: 'no-cache' }],
  ['/css/layout.css', { file: 'css/layout.css', type: 'text/css; charset=utf-8', cache: 'no-cache' }],
  ['/css/sections.css', { file: 'css/sections.css', type: 'text/css; charset=utf-8', cache: 'no-cache' }],
  ['/js/data.js', { file: 'js/data.js', type: 'text/javascript; charset=utf-8', cache: 'no-cache' }],
  ['/js/sequence.js', { file: 'js/sequence.js', type: 'text/javascript; charset=utf-8', cache: 'no-cache' }],
  ['/js/main.js', { file: 'js/main.js', type: 'text/javascript; charset=utf-8', cache: 'no-cache' }],
  // Preserve direct access to legacy standalone files if kept in workspace
  ['/styles.css', { file: 'styles.css', type: 'text/css; charset=utf-8', cache: 'no-cache' }],
  ['/app.js', { file: 'app.js', type: 'text/javascript; charset=utf-8', cache: 'no-cache' }],
]);

function resolveAsset(urlPath) {
  const entry = STATIC_FILES.get(urlPath);
  if (entry) {
    return {
      fullPath: path.join(ROOT_DIR, entry.file),
      type: entry.type,
      cache: entry.cache,
    };
  }

  if (urlPath.startsWith('/') && !urlPath.slice(1).includes('/')) {
    const fileName = urlPath.slice(1);
    if (FRAME_PATTERN.test(fileName)) {
      return {
        fullPath: path.join(ROOT_DIR, fileName),
        type: 'image/jpeg',
        cache: 'public, max-age=86400, immutable',
      };
    }
  }

  return null;
}

function createServer() {
  return http.createServer(async (req, res) => {
    const method = req.method ?? 'GET';
    if (method !== 'GET' && method !== 'HEAD') {
      res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8', Allow: 'GET, HEAD' });
      res.end('Method Not Allowed');
      return;
    }

    let urlPath = '/';
    try {
      const parsed = new URL(req.url ?? '/', 'http://localhost');
      urlPath = decodeURIComponent(parsed.pathname);
    } catch {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Bad Request');
      return;
    }

    if (urlPath === '/favicon.ico') {
      res.writeHead(204);
      res.end();
      return;
    }

    const asset = resolveAsset(urlPath);
    if (!asset) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    try {
      const stat = await fs.stat(asset.fullPath);
      const etag = `W/"${stat.size}-${Math.trunc(stat.mtimeMs)}"`;

      if (req.headers['if-none-match'] === etag) {
        res.writeHead(304, {
          ETag: etag,
          'Cache-Control': asset.cache,
        });
        res.end();
        return;
      }

      const headers = {
        'Content-Type': asset.type,
        'Content-Length': stat.size,
        'Cache-Control': asset.cache,
        ETag: etag,
        'X-Content-Type-Options': 'nosniff',
      };

      if (method === 'HEAD') {
        res.writeHead(200, headers);
        res.end();
        return;
      }

      const data = await fs.readFile(asset.fullPath);
      res.writeHead(200, headers);
      res.end(data);
    } catch (error) {
      if (error && error.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }

      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Internal Server Error');
    }
  });
}

function listenOnAvailablePort(startPort, attempt = 0) {
  const port = startPort + attempt;
  const server = createServer();

  server.once('error', (error) => {
    if (error && error.code === 'EADDRINUSE' && attempt < MAX_PORT_ATTEMPTS) {
      listenOnAvailablePort(startPort, attempt + 1);
      return;
    }
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  });

  server.listen(port, () => {
    console.log(`SERVER_READY url=http://localhost:${port} port=${port}`);
  });

  const shutdown = () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 2000).unref();
  };

  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

listenOnAvailablePort(PREFERRED_PORT);
