const { validateMenuConfiguration } = require('./menu-configuration.cjs');
const { migrateCatalog } = require('../frontend/src/domain/catalog.js');
const { findOrder } = require('../frontend/src/domain/order-queries.js');
const { processDeadlines } = require('../frontend/src/domain/deadlines.js');
const { createInitialState } = require('../frontend/src/domain/demo-state.js');
const { changeOrder } = require('../frontend/src/domain/orders.js');
const { publicAccount } = require('./auth/service.cjs');
const { HttpError, json, readJson } = require('./http.cjs');
const { transaction } = require('./database.cjs');

function createWorkspace(db, { initialState, now = Date.now } = {}) {
  const draft = initialState || createInitialState();
  db.prepare('INSERT OR IGNORE INTO workspace VALUES (1, 0, ?)').run(JSON.stringify(stripIdentity(draft)));

  function stripIdentity(state) {
    const { users, session, ...data } = state;
    return data;
  }

  function read() {
    const { version, state } = db.prepare('SELECT version, state FROM workspace WHERE id = 1').get();
    return { version, state: JSON.parse(state) };
  }

  function persist(state, version) {
    db.prepare('UPDATE workspace SET version = ?, state = ? WHERE id = 1').run(version, JSON.stringify(stripIdentity(state)));
  }

  transaction(db, () => {
    const current = read();
    const migrated = migrateCatalog(current.state);
    const hasLegacyClock = Object.hasOwn(current.state, 'clock');
    if (hasLegacyClock) {
      if (current.state.clock != null) current.state.checked = now();
      delete current.state.clock;
    }
    if (migrated || hasLegacyClock) persist(current.state, current.version + 1);
  });

  function loadFor(account, at = now()) {
    const current = read();
    current.state.users = db.prepare('SELECT id, first, last, email, role FROM accounts').all().map(publicAccount);
    current.state.session = account.id;
    const previousCheck = current.state.checked;
    const changed = processDeadlines(current.state, at);
    if (changed) current.version += 1;
    if (changed || current.state.checked - previousCheck >= 15000) persist(current.state, current.version);
    return current;
  }

  function present({ state, version }, account) {
    if (account.role === 'admin') return { state, version };
    const { settings, exceptions, reopened, dishes, orders, notices, checked, menuCategories = [] } = state;
    return {
      version,
      state: {
        settings, exceptions, reopened, dishes, checked, menuCategories,
        session: account.id,
        users: [account],
        orders: orders.filter(order => order.user === account.id),
        notices: notices.filter(notice => notice.user === account.id)
      }
    };
  }

  function requireSameAccount(account, expectedId) {
    if (account.id !== expectedId) throw new HttpError(409, 'La sesión cambió. Volvé a abrir la operación.');
  }

  function requireRecord(value) {
    return value && typeof value === 'object' && !Array.isArray(value);
  }

  function validateState(state) {
    if (!requireRecord(state) ||
        !['dishes', 'orders', 'sends', 'notices'].every(key => Array.isArray(state[key])) ||
        !['settings', 'catering', 'exceptions', 'reopened', 'jobs'].every(key => requireRecord(state[key])) ||
        !Array.isArray(state.settings.week) || state.settings.week.length !== 7 ||
        !Array.isArray(state.settings.reminders) || !Number.isFinite(state.checked)) {
      throw new HttpError(400, 'La configuración de pedidos no es válida.');
    }
  }

  async function handle(request, response, pathname, account) {
    if (!account) throw new HttpError(401, 'Iniciá sesión para continuar.');
    if (pathname === '/api/workspace' && request.method === 'GET') {
      return json(response, 200, transaction(db, () => present(loadFor(account), account)));
    }

    if (pathname === '/api/workspace' && request.method === 'PUT') {
      if (account.role !== 'admin') throw new HttpError(403, 'Esta acción es para Administración.');
      const { state, version, accountId } = await readJson(request, 16 * 1024 * 1024);
      requireSameAccount(account, accountId);
      validateState(state);
      validateMenuConfiguration(state);
      const result = transaction(db, () => {
        const current = loadFor(account);
        if (current.version !== version) {
          throw new HttpError(409, 'Los datos cambiaron mientras editabas. Revisalos antes de volver a intentar.');
        }
        state.catalogVersion = current.state.catalogVersion;
        state.users = current.state.users;
        state.session = account.id;
        delete state.clock;
        state.checked = current.state.checked;
        persist(state, current.version + 1);
        return present({ state, version: current.version + 1 }, account);
      });
      return json(response, 200, result);
    }

    if (request.method === 'POST' && ['/api/workspace/my-order', '/api/workspace/order', '/api/workspace/read-notices'].includes(pathname)) {
      const data = await readJson(request);
      requireSameAccount(account, data.accountId);
      const adminOrder = pathname.endsWith('/order');
      if (adminOrder && account.role !== 'admin') throw new HttpError(403, 'Esta acción es para Administración.');
      const result = transaction(db, () => {
        const at = now();
        const current = loadFor(account, at);
        const { state } = current;
        let changed = false;
        if (adminOrder || pathname.endsWith('/my-order')) {
          if (adminOrder && data.createOnly && findOrder(state, data.day, data.user)?.status === 'Confirmado') {
            throw new HttpError(409, 'Esta persona ya tiene un pedido confirmado. Editalo desde la tabla.');
          }
          try {
            changed = changeOrder(state, account.id, {
              day: data.day,
              dish: data.dish,
              options: data.options,
              useCurrentOptions: data.useCurrentOptions === true,
              expectedDishName: data.expectedDishName,
              user: adminOrder ? data.user : undefined,
              details: data.details,
              cancel: data.cancel === true
            }, at, { administrative: adminOrder });
          } catch (error) {
            throw new HttpError(400, error.message);
          }
        } else {
          for (const notice of state.notices) {
            if (notice.user === account.id && !notice.read) {
              notice.read = true;
              changed = true;
            }
          }
        }

        if (changed) persist(state, ++current.version);
        return { ...present(current, account), changed };
      });
      return json(response, 200, result);
    }
    throw new HttpError(404, 'Ruta no disponible.');
  }

  return { handle };
}

module.exports = { createWorkspace };
