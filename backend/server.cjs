const http = require('node:http');
const path = require('node:path');
const { readFile, access } = require('node:fs/promises');
const { openDatabase } = require('./database.cjs');
const { HttpError, json, verifyOrigin } = require('./http.cjs');
const { createMailer } = require('./auth/mail.cjs');
const { createAuth, seedAdmin } = require('./auth/service.cjs');
const { createWorkspace } = require('./workspace.cjs');

const dist = path.resolve(__dirname, '../frontend/dist');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8'
};

function createServer({ testPage = false, auth, workspace, allowedOrigins = [] } = {}) {
  return http.createServer(async (request, response) => {
    let pathname;
    try {
      ({ pathname } = new URL(request.url, 'http://127.0.0.1'));
    } catch {
      response.writeHead(400).end();
      return;
    }
    if (pathname.startsWith('/api/auth/') || pathname.startsWith('/api/workspace')) {
      try {
        const origins = typeof allowedOrigins === 'function' ? allowedOrigins() : allowedOrigins;
        if (request.method !== 'GET') verifyOrigin(request, origins);
        if (pathname.startsWith('/api/auth/') && auth) {
          return await auth.handle(request, response, pathname.slice('/api/auth/'.length));
        }
        if (workspace && auth) return await workspace.handle(request, response, pathname, auth.accountFor(request));
        throw new HttpError(503, 'El servidor de cuentas todavía no está configurado.');
      } catch (error) {
        if (!(error instanceof HttpError)) console.error(error.message);
        return json(response, error instanceof HttpError ? error.status : 500, {
          message: error instanceof HttpError ? error.message : 'No se pudo completar la operación.'
        });
      }
    }

    if (!['GET', 'HEAD'].includes(request.method)) {
      response.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }

    const send = (type, body) => response.writeHead(200, {
      'Content-Type': type,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer'
    }).end(request.method === 'HEAD' ? undefined : body);

    if (pathname === '/api/health') {
      send('application/json; charset=utf-8', JSON.stringify({ status: 'ok' }));
      return;
    }
    if (testPage && pathname === '/__test__') {
      send(types['.html'], '<!doctype html><html lang="es"><body></body></html>');
      return;
    }
    if (pathname === '/favicon.ico') {
      response.writeHead(204).end();
      return;
    }

    const file = pathname === '/' ? '/index.html' : pathname;
    const type = types[path.extname(file)];
    if ((file !== '/index.html' && !/^\/assets\/[\w.-]+$/.test(file)) || !type) {
      response.writeHead(404).end();
      return;
    }
    try {
      send(type, await readFile(path.join(dist, file.slice(1))));
    } catch (error) {
      if (error.code === 'ENOENT') response.writeHead(404).end();
      else response.writeHead(500).end();
    }
  });
}

async function start() {
  const port = Number(process.env.PORT || 4173);
  try {
    await access(path.join(dist, 'index.html'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    throw new Error('Falta compilar el frontend. Ejecutá npm run build.');
  }
  const host = process.env.HOST || '127.0.0.1';
  const appUrl = new URL(process.env.APP_URL || 'http://127.0.0.1:' + port);
  const local = ['127.0.0.1', 'localhost', '[::1]'].includes(appUrl.hostname);
  if (!['http:', 'https:'].includes(appUrl.protocol) || (!local && appUrl.protocol !== 'https:')) {
    throw new Error('APP_URL debe usar HTTPS al publicar la aplicación.');
  }
  if (process.env.MAIL_MODE === 'outbox' && (!local || !['127.0.0.1', 'localhost', '::1'].includes(host))) {
    throw new Error('MAIL_MODE=outbox es solo para pruebas locales.');
  }
  const dataDir = path.resolve(process.env.DATA_DIR || path.join(__dirname, 'data'));
  const sendMail = createMailer({
    mode: process.env.MAIL_MODE || 'resend',
    apiKey: process.env.RESEND_API_KEY,
    from: process.env.MAIL_FROM,
    outbox: path.join(dataDir, 'outbox')
  });
  const db = openDatabase(path.join(dataDir, 'kopius.sqlite'));
  await seedAdmin(db, {
    adminEmail: process.env.ADMIN_EMAIL,
    adminPassword: process.env.ADMIN_PASSWORD,
    adminFirst: process.env.ADMIN_FIRST,
    adminLast: process.env.ADMIN_LAST
  });
  const auth = createAuth(db, { appUrl, sendMail });
  const workspace = createWorkspace(db);
  const localOrigins = ['127.0.0.1', 'localhost'].flatMap(name => [
    'http://' + name + ':' + port,
    'http://' + name + ':5173'
  ]);
  const allowedOrigins = [appUrl.origin, ...(local ? localOrigins : [])];
  const server = createServer({ auth, workspace, allowedOrigins });
  server.on('close', () => db.close());
  server.on('error', error => {
    console.error(error.message);
    process.exitCode = 1;
  });
  server.listen(port, host, () => {
    console.log('Kopius Food · ' + appUrl.origin);
  });
}

if (require.main === module) {
  start().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
module.exports = { createServer };

