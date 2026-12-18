const { randomUUID } = require('node:crypto');
const { HttpError, json, readJson } = require('../http.cjs');
const { transaction } = require('../database.cjs');
const { isPassword, hashPassword, checkPassword, randomToken, digest } = require('./passwords.cjs');
const { createRateLimit } = require('./rate-limit.cjs');
const { createDomainStore } = require('./domains.cjs');

const COOKIE_NAME = 'kopius_session';
const DAY = 86400000;
const SESSION_TTL = 7 * DAY;
const normalizeEmail = value => typeof value === 'string' ? value.trim().toLowerCase() : '';
const validEmail = value => /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(value) && value.length <= 254;
const publicAccount = ({ id, first, last, email, role }) => ({ id, first, last, email, role, active: true });

async function seedAdmin(db, config) {
  if (db.prepare("SELECT id FROM accounts WHERE role = 'admin'").get()) return;
  const email = normalizeEmail(config.adminEmail);
  if (!validEmail(email) || !isPassword(config.adminPassword)) {
    throw new Error('Configurá ADMIN_EMAIL y ADMIN_PASSWORD para crear el administrador inicial.');
  }
  const hash = await hashPassword(config.adminPassword);
  transaction(db, () => {
    if (db.prepare("SELECT id FROM accounts WHERE role = 'admin'").get()) return;
    db.prepare('INSERT INTO accounts VALUES (?, ?, ?, ?, ?, ?)').run(
      'admin', config.adminFirst || 'Administración', config.adminLast || 'Kopius', email, hash, 'admin'
    );
  });
}

function createAuth(db, { sendMail, appUrl }) {
  const cookieFlags = '; Path=/; HttpOnly; SameSite=Lax' + (appUrl.protocol === 'https:' ? '; Secure' : '');
  const byEmail = db.prepare('SELECT * FROM accounts WHERE email = ?');
  const domains = createDomainStore(db);
  const insertEmployee = db.prepare("INSERT INTO accounts VALUES (?, ?, ?, ?, '', 'employee') ON CONFLICT(email) DO NOTHING");
  const deleteEmailTokens = db.prepare('DELETE FROM email_tokens WHERE email = ? AND purpose = ?');
  const limitIp = createRateLimit(60, 15 * 60000);
  const limitLogin = createRateLimit(10, 15 * 60000);
  const limitEmail = createRateLimit(5, 15 * 60000);

  function sessionToken(request) {
    return request.headers.cookie?.split(/;\s*/).find(cookie => cookie.startsWith(COOKIE_NAME + '='))?.split('=')[1];
  }

  function accountFor(request) {
    const token = sessionToken(request);
    if (!token) return null;
    const account = db.prepare(`
      SELECT accounts.* FROM sessions
      JOIN accounts ON accounts.id = sessions.account_id
      WHERE sessions.digest = ? AND sessions.expires_at > ?
    `).get(digest(token), Date.now());
    if (!account || (account.role === 'employee' && !domains.allows(account.email))) return null;
    return publicAccount(account);
  }

  function sendSession(request, response, account) {
    const previous = sessionToken(request);
    if (previous) db.prepare('DELETE FROM sessions WHERE digest = ?').run(digest(previous));
    const token = randomToken();
    db.prepare('INSERT INTO sessions VALUES (?, ?, ?)').run(digest(token), account.id, Date.now() + SESSION_TTL);
    json(response, 200, { account: publicAccount(account) }, {
      'Set-Cookie': COOKIE_NAME + '=' + token + cookieFlags + '; Max-Age=' + SESSION_TTL / 1000
    });
  }

  function issueResetToken(email) {
    const purpose = 'reset';
    const token = randomToken();
    const key = digest(token);
    const expiresAt = Date.now() + 30 * 60000;
    db.prepare('DELETE FROM email_tokens WHERE expires_at <= ?').run(Date.now());
    db.prepare('INSERT INTO email_tokens VALUES (?, ?, ?, ?, ?)').run(key, email, purpose, null, expiresAt);
    const link = new URL('/', appUrl);
    link.hash = purpose + '=' + token;
    const subject = 'Restablecé tu contraseña de Kopius Food';
    return sendMail({ to: email, subject, text: subject + '\n\n' + link.href })
      .catch(error => {
        db.prepare('DELETE FROM email_tokens WHERE digest = ?').run(key);
        throw error;
      });
  }

  function emailToken(token, purpose) {
    if (typeof token !== 'string' || !/^[\w-]{43}$/.test(token)) return null;
    return db.prepare('SELECT * FROM email_tokens WHERE digest = ? AND purpose = ? AND expires_at > ?')
      .get(digest(token), purpose, Date.now());
  }

  function requireToken(token, purpose) {
    const entry = emailToken(token, purpose);
    if (!entry) throw new HttpError(400, 'El enlace venció o ya fue usado. Solicitá uno nuevo.');
    return entry;
  }

  function requirePassword(password) {
    if (!isPassword(password)) throw new HttpError(400, 'Ingresá una contraseña.');
  }

  function signInEmployee(email, request, response) {
    if (!validEmail(email) || !domains.allows(email)) {
      throw new HttpError(403, 'Ingresá un correo de un dominio autorizado para empleados.');
    }
    let account = byEmail.get(email);
    if (!account) {
      const alias = email.split('@')[0];
      const [first, ...last] = alias.split(/[._-]+/).filter(Boolean).map(part => part[0].toLocaleUpperCase('es-AR') + part.slice(1));
      insertEmployee.run(randomUUID(), first || alias, last.join(' '), email);
      account = byEmail.get(email);
    }
    if (account?.role !== 'employee') {
      throw new HttpError(403, 'Esta cuenta requiere contraseña.');
    }
    sendSession(request, response, account);
  }

  const routes = {
    start(data, email, request, response) {
      if (byEmail.get(email)?.role === 'admin') {
        return json(response, 200, { next: 'password', email });
      }
      return signInEmployee(email, request, response);
    },

    'employee-login'(data, email, request, response) {
      return signInEmployee(email, request, response);
    },

    async login(data, email, request, response) {
      limitLogin(email + ':' + request.socket.remoteAddress);
      requirePassword(data.password);
      const candidate = byEmail.get(email);
      const account = candidate?.role === 'admin' ? candidate : null;
      const matches = await checkPassword(data.password, account?.password_hash);
      if (!matches || !account || byEmail.get(email)?.password_hash !== account.password_hash) {
        throw new HttpError(401, 'El correo o la contraseña de Administración son incorrectos.');
      }
      sendSession(request, response, account);
    },

    forgot(data, email, request, response) {
      if (byEmail.get(email)?.role === 'admin') {
        void issueResetToken(email).catch(() => console.error('No se pudo entregar un correo de recuperación.'));
      }
      json(response, 202, { message: 'Si el correo tiene una cuenta, vas a recibir un enlace para recuperar tu contraseña.' });
    },

    async reset(data, email, request, response) {
      requirePassword(data.password);
      const entry = requireToken(data.token, 'reset');
      const passwordHash = await hashPassword(data.password);
      transaction(db, () => {
        requireToken(data.token, 'reset');
        const account = byEmail.get(entry.email);
        if (account?.role !== 'admin') throw new HttpError(400, 'El enlace ya no está disponible.');
        db.prepare('UPDATE accounts SET password_hash = ? WHERE id = ?').run(passwordHash, account.id);
        db.prepare('DELETE FROM sessions WHERE account_id = ?').run(account.id);
        deleteEmailTokens.run(entry.email, 'reset');
      });
      json(response, 200, { message: 'Contraseña actualizada. Ya podés iniciar sesión.' });
    },

    logout(data, email, request, response) {
      const token = sessionToken(request);
      if (token) db.prepare('DELETE FROM sessions WHERE digest = ?').run(digest(token));
      json(response, 200, { account: null }, { 'Set-Cookie': COOKIE_NAME + '=' + cookieFlags + '; Max-Age=0' });
    }
  };

  async function handle(request, response, action) {
    if (action === 'session' && request.method === 'GET') {
      return json(response, 200, { account: accountFor(request) });
    }
    if (action === 'employee-domains' && ['GET', 'PUT'].includes(request.method)) {
      if (accountFor(request)?.role !== 'admin') throw new HttpError(403, 'Solo Administración puede configurar los dominios.');
      const allowed = request.method === 'PUT' ? domains.replace((await readJson(request)).domains) : domains.list();
      return json(response, 200, { domains: allowed });
    }
    if (request.method !== 'POST' || !Object.hasOwn(routes, action)) {
      throw new HttpError(404, 'Ruta no disponible.');
    }
    limitIp(request.socket.remoteAddress);
    const data = await readJson(request);
    const email = normalizeEmail(data.email);
    if (action === 'forgot') limitEmail(action + ':' + email);
    db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(Date.now());
    await routes[action](data, email, request, response);
  }

  return { accountFor, handle };
}

module.exports = { createAuth, seedAdmin, publicAccount };
