const http = require('node:http');
const path = require('node:path');
const { readFile } = require('node:fs/promises');

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.woff2': 'font/woff2'
};
const files = new Set(['/index.html','/styles.css','/core.js','/views.js','/app.js','/xlsx.js']);
function createServer({ testPage = false } = {}) {
  return http.createServer(async (request, response) => {
    const pathname = new URL(request.url, 'http://127.0.0.1').pathname;
    if (testPage && pathname === '/__test__') {
      response.writeHead(200, { 'Content-Type': types['.html'] }).end('<!doctype html><html><body></body></html>');
      return;
    }
    if (pathname === '/favicon.ico') {
      response.writeHead(204).end();
      return;
    }
    const file = pathname === '/' ? '/index.html' : pathname;
    if (!(files.has(file) || /^\/assets\/(?:plato-[1-8]\.jpg|kopius-logo\.png|poppins-[4567]00\.woff2)$/.test(file))) {
      response.writeHead(404).end();
      return;
    }
    try {
      const content = await readFile(path.join(__dirname, file.slice(1)));
      response.writeHead(200, { 'Content-Type': types[path.extname(file)], 'Cache-Control': 'no-cache' });
      response.end(content);
    } catch {
      response.writeHead(404).end();
    }
  });
}
if (require.main === module) {
  const port = Number(process.env.PORT || 4173);
  createServer().listen(port, '127.0.0.1', () => console.log('Kopius Food · http://127.0.0.1:' + port));
}
module.exports = { createServer };

