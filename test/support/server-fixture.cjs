const { createServer } = require('../../backend/server.cjs');
const { openDatabase } = require('../../backend/database.cjs');
const { createAuth, seedAdmin } = require('../../backend/auth/service.cjs');
const { createWorkspace } = require('../../backend/workspace.cjs');
const { createInitialState } = require('../../frontend/src/domain/demo-state.js');
const { toTimestamp } = require('../../frontend/src/domain/dates.js');

const EMAIL_ADMIN = 'admin@kopiustech.com';
const PASSWORD_ADMIN = 'clave de prueba';
const DELIVERY_DAY = '2026-11-24';

async function startFixture({ file = ':memory:' } = {}) {
  const db = openDatabase(file);
  await seedAdmin(db, { adminEmail: EMAIL_ADMIN, adminPassword: PASSWORD_ADMIN });
  const mailbox = [];
  let at = toTimestamp('2026-11-23', '09:00');
  const initialState = createInitialState(at);
  initialState.checked = at;
  const workspace = createWorkspace(db, { initialState, now: () => at });

  let auth;
  let url;
  const server = createServer({
    testPage: true,
    auth: {
      handle: (...args) => auth.handle(...args),
      accountFor: (...args) => auth.accountFor(...args)
    },
    workspace,
    allowedOrigins: () => [url]
  });
  const handle = server.listeners('request')[0];
  server.off('request', handle);
  server.on('request', (request, response) => {
    const route = new URL(request.url, 'http://127.0.0.1');
    if (request.method === 'POST' && route.pathname === '/__test__/time') {
      at = Number(route.searchParams.get('at'));
      return response.writeHead(204).end();
    }
    return handle(request, response);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  url = 'http://127.0.0.1:' + server.address().port;
  auth = createAuth(db, {
    appUrl: new URL(url),
    sendMail: async message => { mailbox.push(message); }
  });

  async function stop() {
    const stopped = new Promise(resolve => server.close(resolve));
    server.closeAllConnections();
    await stopped;
    db.close();
  }

  return { db, mailbox, url, stop };
}

module.exports = { startFixture, EMAIL_ADMIN, PASSWORD_ADMIN, DELIVERY_DAY };
