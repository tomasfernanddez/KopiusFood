const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { openDatabase } = require('../backend/database.cjs');
const { createMailer } = require('../backend/auth/mail.cjs');
const { startFixture, EMAIL_ADMIN, PASSWORD_ADMIN, DELIVERY_DAY } = require('./support/server-fixture.cjs');
const { hashPassword } = require('../backend/auth/passwords.cjs');
const { seedAdmin } = require('../backend/auth/service.cjs');

function client(url) {
  let cookie = '';
  return async (path, data, method = data === undefined ? 'GET' : 'POST', headers = {}) => {
    const response = await fetch(url + '/api/' + path, {
      method,
      headers: { Cookie: cookie, ...(data === undefined ? {} : { 'Content-Type': 'application/json' }), ...headers },
      body: data === undefined ? undefined : JSON.stringify(data)
    });
    const rawCookie = response.headers.get('set-cookie');
    if (rawCookie) cookie = rawCookie.split(';')[0];
    return { status: response.status, data: await response.json(), rawCookie };
  };
}

function tokenFrom(message) {
  const link = message.text.split('\n').at(-1);
  return new URL(link).hash.split('=')[1];
}

async function authChecks() {
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'kopius-auth-'));
  const file = path.join(temp, 'accounts.sqlite');
  const fixture = await startFixture({ file });
  try {
    const guest = client(fixture.url);
    const admin = client(fixture.url);
    const employee = client(fixture.url);
    const email = 'juan@kopiustech.com';
    assert.equal((await employee('workspace')).status, 401);
    for (const invalid of ['juan@gmail.com', 'juan@kopiustech.com.example', 'juan@sub.kopiustech.com', 'juan@otro@kopiustech.com', EMAIL_ADMIN.toUpperCase()]) {
      assert.equal((await guest('auth/employee-login', { email: invalid })).status, 403);
    }
    assert.equal((await guest('auth/employee-login', { email }, 'POST', { Origin: 'https://otro.example' })).status, 403);
    assert.equal((await guest('auth/register', { email })).status, 404);
    assert.equal((await guest('auth/verify', {})).status, 404);
    assert.equal((await guest('auth/start', { email: 'juan@example.com' })).status, 403);
    const prompt = await admin('auth/start', { email: EMAIL_ADMIN.toUpperCase(), password: PASSWORD_ADMIN });
    assert.equal(prompt.status, 200);
    assert.deepEqual(prompt.data, { next: 'password', email: EMAIL_ADMIN });
    assert.equal(prompt.rawCookie, null);
    assert.equal((await admin('auth/session')).data.account, null);
    assert.equal((await admin('auth/login', { email: EMAIL_ADMIN, password: 'incorrecta' })).status, 401);
    assert.equal((await admin('auth/session')).data.account, null);
    const login = await employee('auth/start', { email: ' JUAN@KOPIUSTECH.COM ', role: 'admin' });
    assert.equal(login.status, 200);
    assert.equal(login.data.account.role, 'employee');
    assert.match(login.rawCookie, /HttpOnly; SameSite=Lax/);
    assert.equal('password_hash' in login.data.account, false);
    assert.equal((await employee('auth/session')).data.account.email, email);
    assert.equal((await employee('workspace', { state: {} }, 'PUT')).status, 403);
    assert.equal((await guest('auth/employee-domains')).status, 403);
    assert.equal((await employee('auth/employee-domains', { domains: [] }, 'PUT')).status, 403);
    assert.equal(fixture.mailbox.length, 0);

    const previous = client(fixture.url);
    fixture.db.prepare('INSERT INTO accounts VALUES (?, ?, ?, ?, ?, ?)').run(
      'empleado-existente', 'Nombre', 'Anterior', 'anterior@kopiustech.com', await hashPassword('clave anterior'), 'employee'
    );
    assert.equal((await previous('auth/login', { email: 'anterior@kopiustech.com', password: 'clave anterior' })).status, 401);
    const existing = await previous('auth/employee-login', { email: 'anterior@kopiustech.com' });
    assert.equal(existing.data.account.id, 'empleado-existente');
    assert.equal(existing.data.account.last, 'Anterior');

    await seedAdmin(fixture.db, { adminEmail: 'otro@kopiustech.com', adminPassword: 'irrelevante' });
    assert.equal(fixture.db.prepare("SELECT count(*) AS total FROM accounts WHERE role = 'admin'").get().total, 1);
    assert.equal((await admin('auth/login', { email: EMAIL_ADMIN, password: PASSWORD_ADMIN })).data.account.role, 'admin');
    assert.deepEqual((await admin('auth/employee-domains')).data.domains, ['kopiustech.com']);
    const setDomains = domains => admin('auth/employee-domains', { domains }, 'PUT');
    assert.equal((await setDomains(['*.kopiustech.com'])).status, 400);
    assert.deepEqual((await setDomains(['@KOPIUSTECH.COM', ' usa.example.com ', 'usa.example.com'])).data.domains, ['kopiustech.com', 'usa.example.com']);
    const external = client(fixture.url);
    assert.equal((await external('auth/employee-login', { email: 'ana@usa.example.com' })).status, 200);
    assert.equal((await setDomains([])).status, 200);
    assert.equal((await employee('workspace')).status, 401);
    assert.equal((await external('workspace')).status, 401);
    assert.equal((await guest('auth/employee-login', { email })).status, 403);
    assert.deepEqual((await setDomains(['kopiustech.com'])).data.domains, ['kopiustech.com']);
    assert.equal((await employee('auth/employee-login', { email })).data.account.id, login.data.account.id);
    const adminView = { ...(await admin('workspace')).data, accountId: 'admin' };
    assert.equal((await employee('workspace/my-order', { accountId: 'admin', day: DELIVERY_DAY, dish: 'd1' })).status, 409);
    const accountId = login.data.account.id;
    const selection = { day: DELIVERY_DAY, dish: 'milanesa-pollo', user: 'admin', accountId };
    assert.equal((await employee('workspace/my-order', { ...selection, options: { preparation: 'napolitana' } })).status, 400);
    assert.equal((await employee('workspace/order', selection)).status, 403);
    const options = { preparation: 'napolitana', side: 'pure-calabaza' };
    const order = await employee('workspace/my-order', { ...selection, options, dishName: 'Nombre enviado por el cliente' });
    assert.equal(order.status, 200);
    assert.equal(order.data.state.orders[0].user, accountId);
    assert.deepEqual(order.data.state.orders[0].options, options);
    assert.equal(order.data.state.orders[0].dishName, 'Milanesa de pollo a la napolitana con puré de calabaza');
    const adminEdit = { day: DELIVERY_DAY, dish: 'milanesa-pollo', user: accountId, accountId: 'admin', options: { ...options, side: 'papas-horno' } };
    assert.equal((await admin('workspace/order', { ...adminEdit, options: {} })).status, 400);
    assert.equal((await admin('workspace/order', { ...adminEdit, createOnly: true })).status, 409);
    assert.equal((await admin('workspace/order', adminEdit)).status, 200);
    assert.deepEqual((await employee('workspace')).data.state.orders[0].options, adminEdit.options);
    assert.equal('catering' in order.data.state, false);
    assert.equal(order.data.state.users.length, 1);
    assert.equal((await admin('workspace', adminView, 'PUT')).status, 409);
    const current = { ...(await admin('workspace')).data, accountId: 'admin' };
    assert.equal(current.state.orders.length, 1);
    const bytes = await fs.readFile(path.join(__dirname, '../frontend/public/assets/tartas.jpg'));
    const photo = 'data:image/jpeg;base64,' + bytes.toString('base64');
    const category = { name: 'Especiales del equipo', photo };
    const storedWorkspace = fixture.db.prepare('SELECT version, state FROM workspace WHERE id = 1');
    const beforeRejectedConfig = storedWorkspace.get();
    for (const invalid of [
      [{ ...category, name: '  CARNES   Y POLLO ' }],
      [category, { ...category, name: ' especiales  DEL EQUIPO ' }],
      [{ ...category, photo: 'data:image/svg+xml;base64,PHN2Zz4=' }],
      [{ ...category, photo: 'data:image/jpeg;base64,PHN2Zz4=' }]
    ]) {
      const rejected = await admin('workspace', { ...current, state: { ...current.state, menuCategories: invalid } }, 'PUT');
      assert.equal(rejected.status, 400, JSON.stringify(invalid.map(({ name }) => name)));
    }
    for (const optionGroups of [
      [{ id: 'tipo', label: '', choices: [['uno', 'Uno']] }],
      [{ id: 'tipo', label: 'Tipo', choices: [] }],
      [{ id: 'tipo', label: 'Tipo', choices: [['uno', 'Uno'], ['dos', ' UNO ']] }]
    ]) {
      const dishes = current.state.dishes.map((dish, i) => i === 0 ? { ...dish, optionGroups } : dish);
      assert.equal((await admin('workspace', { ...current, state: { ...current.state, dishes } }, 'PUT')).status, 400);
    }
    assert.equal((await employee('workspace', { ...current, state: { ...current.state, menuCategories: [category] } }, 'PUT')).status, 403);
    assert.deepEqual(storedWorkspace.get(), beforeRejectedConfig);
    current.state.menuCategories = [category];
    const configured = current.state.dishes.find(dish => dish.id === 'milanesa-pollo');
    configured.optionGroups = [
      { id: 'preparation', label: 'Preparación', choices: [['napolitana', 'Napolitana especial']] },
      { id: 'side', label: 'Acompañamiento', choices: [['ensalada', 'Ensalada']] }
    ];
    current.state.catering.provider = 'Proveedor de prueba';
    assert.equal((await admin('workspace', current, 'PUT')).status, 200);
    assert.equal((await admin('workspace')).data.state.catering.provider, 'Proveedor de prueba');

    const employeeMenu = (await employee('workspace')).data.state;
    assert.deepEqual(employeeMenu.menuCategories, [category]);
    assert.equal(employeeMenu.orders[0].dishName, 'Milanesa de pollo a la napolitana con papas al horno');
    const beforeRejectedOrder = storedWorkspace.get();
    const rejected = await employee('workspace/my-order', { ...selection, options: adminEdit.options, useCurrentOptions: true });
    assert.equal(rejected.status, 400);
    assert.deepEqual(storedWorkspace.get(), beforeRejectedOrder);
    const kept = await employee('workspace/my-order', { ...selection, options: adminEdit.options, details: 'Mantener elección' });
    assert.equal(kept.status, 200);
    assert.equal(kept.data.state.orders[0].dishName, employeeMenu.orders[0].dishName);

    const adminNew = await admin('workspace/order', {
      day: '2026-11-26', dish: 'tallarines', options: { sauce: 'parisienne' },
      accountId: 'admin', user: accountId, createOnly: true
    });
    assert.equal(adminNew.status, 200);
    assert.equal(adminNew.data.state.orders.find(order => order.day === '2026-11-26').dishName, 'Tallarines con salsa parisienne');

    const own = { day: DELIVERY_DAY, dish: 'pastel', accountId: 'admin' };
    for (const [actor, payload] of [[admin, own], [employee, { ...own, accountId }]]) {
      assert.equal((await actor('workspace/my-order', payload)).status, 200);
      assert.equal((await actor('workspace/my-order', { ...payload, details: 'Antes del cierre' })).status, 200);
      assert.equal((await actor('workspace/my-order', { ...payload, cancel: true })).status, 200);
      assert.equal((await actor('workspace/my-order', payload)).status, 200);
    }
    for (const time of ['13:00', '13:01']) {
      const at = Date.parse('2026-11-23T' + time + ':00-03:00');
      assert.equal((await fetch(fixture.url + '/__test__/time?at=' + at, { method: 'POST' })).status, 204);
      for (const [actor, payload] of [[admin, own], [employee, { ...own, accountId }]]) {
        for (const action of [{ details: 'Revisión abierta antes del cierre' }, { cancel: true }]) {
          const rejected = await actor('workspace/my-order', { ...payload, ...action });
          assert.equal(rejected.status, 400);
          assert.match(rejected.data.message, /hora límite/);
        }
      }
    }
    for (const user of ['admin', accountId]) {
      const payload = { ...own, user };
      assert.equal((await admin('workspace/order', { ...payload, cancel: true })).status, 200);
      const closed = await (user === 'admin' ? admin : employee)('workspace/my-order', { ...own, accountId: user });
      assert.equal(closed.status, 400);
      assert.equal((await admin('workspace/order', { ...payload, createOnly: true, details: 'Alta administrativa' })).status, 200);
      const modified = await admin('workspace/order', { ...payload, details: 'Cambio administrativo' });
      assert.equal(modified.status, 200);
      assert.ok(modified.data.state.notices.some(notice => notice.message.includes('requiere reenvío')));
    }

    const unknown = await guest('auth/forgot', { email: 'desconocido@kopiustech.com' });
    assert.deepEqual((await guest('auth/forgot', { email })).data, unknown.data);
    assert.equal(fixture.mailbox.length, 0);
    const known = await guest('auth/forgot', { email: EMAIL_ADMIN });
    assert.deepEqual(known.data, unknown.data);
    const resetToken = tokenFrom(fixture.mailbox[0]);
    assert.equal((await guest('auth/forgot', { email: EMAIL_ADMIN })).status, 202);
    const expiredToken = tokenFrom(fixture.mailbox[1]);
    fixture.db.prepare('UPDATE email_tokens SET expires_at = 0 WHERE rowid = (SELECT max(rowid) FROM email_tokens)').run();
    assert.equal((await guest('auth/reset', { token: expiredToken, password: 'b' })).status, 400);
    assert.equal((await guest('auth/reset', { token: resetToken, password: 'b' })).status, 200);
    assert.equal((await guest('auth/reset', { token: resetToken, password: 'c' })).status, 400);
    assert.equal((await admin('auth/session')).data.account, null);
    assert.equal((await admin('auth/login', { email: EMAIL_ADMIN, password: 'b' })).data.account.role, 'admin');
    assert.equal((await employee('auth/logout', {})).status, 200);
    assert.equal((await employee('workspace')).status, 401);
    console.log('✓ Acceso de empleados, dominios autorizados, recuperación de Administración y sesiones');
    console.log('✓ Pedidos compartidos, filtros por usuario y conflictos de edición');
  } finally {
    await fixture.stop();
  }

  const reopened = openDatabase(file);
  try {
    const registered = reopened.prepare("SELECT role FROM accounts WHERE email = 'juan@kopiustech.com'").get();
    assert.equal(registered.role, 'employee');
    assert.equal(reopened.prepare('SELECT domains FROM employee_domain_config WHERE id = 1').get().domains, '["kopiustech.com"]');
    const state = JSON.parse(reopened.prepare('SELECT state FROM workspace WHERE id = 1').get().state);
    assert.equal(state.orders.length, 3);
    assert.equal(state.orders[0].details, 'Cambio administrativo');
    assert.equal(state.catering.provider, 'Proveedor de prueba');
    assert.equal(state.menuCategories[0].name, 'Especiales del equipo');
    assert.match(state.menuCategories[0].photo, /^data:image\/jpeg;base64,/);
    assert.equal('users' in state, false);
  } finally {
    reopened.close();
  }

  const outbox = path.join(temp, 'outbox');
  const sendMail = createMailer({ mode: 'outbox', outbox });
  await sendMail({ to: 'juan@kopiustech.com', subject: 'Recuperación de prueba', text: 'Enlace de prueba' });
  const [mailFile] = await fs.readdir(outbox);
  const mail = JSON.parse(await fs.readFile(path.join(outbox, mailFile), 'utf8'));
  assert.equal(mail.subject, 'Recuperación de prueba');
  console.log('✓ SQLite conserva los datos al reabrir la base y la bandeja local guarda los correos');
}

module.exports = { authChecks, tokenFrom };
