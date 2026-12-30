// Serves dist/ the way GitHub Pages does: /play is play.html, /play/ is play/index.html.
const { createServer } = require('node:http');
const { readFileSync, statSync } = require('node:fs');
const { extname, join, normalize } = require('node:path');

const root = join(__dirname, '..', 'dist');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.wasm': 'application/wasm' };
const isFile = file => { try { return statSync(file).isFile(); } catch { return false; } };

createServer((request, response) => {
  const path = normalize(decodeURIComponent(new URL(request.url, 'http://localhost').pathname));
  const file = (path.endsWith('/') ? [join(root, path, 'index.html')] : [join(root, path), join(root, path + '.html')]).find(isFile);
  response.writeHead(file ? 200 : 404, { 'Content-Type': file ? types[extname(file)] || 'application/octet-stream' : 'text/plain' });
  response.end(file ? readFileSync(file) : 'Not found');
}).listen(Number(process.env.PORT || 8210), '127.0.0.1');
