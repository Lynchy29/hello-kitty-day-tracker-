/*
 * Kleine lokale testserver zonder Express of andere dependencies.
 * GitHub Pages gebruikt dit bestand niet; daar worden de statische
 * HTML-, CSS- en JavaScript-bestanden rechtstreeks gepubliceerd.
 */

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const PORT = Number(process.env.PORT) || 3000;
const SITE_ROOT = __dirname;

const ROOT_FILES = new Set([
  'index.html',
  'style.css',
  'app.js',
  'manifest.json',
  'service-worker.js'
]);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png'
};

function resolvePublicFile(urlPath) {
  const requestedPath = decodeURIComponent(urlPath.split('?')[0]);
  const relativePath = requestedPath === '/' ? 'index.html' : requestedPath.replace(/^\/+/, '');
  const isRootFile = ROOT_FILES.has(relativePath);
  const isAsset = relativePath.startsWith('assets/') || relativePath.startsWith('languages/');

  if (!isRootFile && !isAsset) return null;

  const absolutePath = path.resolve(SITE_ROOT, relativePath);
  return absolutePath.startsWith(SITE_ROOT) ? absolutePath : null;
}

function createServer() {
  return http.createServer((request, response) => {
    const filePath = resolvePublicFile(request.url);

    if (!filePath || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Bestand niet gevonden.');
      return;
    }

    const contentType = MIME_TYPES[path.extname(filePath)] || 'application/octet-stream';
    response.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(filePath).pipe(response);
  });
}

if (require.main === module) {
  createServer().listen(PORT, () => {
    console.log(`Hello Kitty Health Tracker draait op http://localhost:${PORT}`);
  });
}

module.exports = { createServer };
