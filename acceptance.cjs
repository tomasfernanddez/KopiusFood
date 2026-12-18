const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { existsSync } = require('node:fs');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { catalogMigrationChecks } = require('./test/catalog-migration-checks.cjs');
const { menuConfigurationChecks } = require('./test/menu-configuration-checks.cjs');
const { catalogChecks } = require('./test/catalog-checks.cjs');
const { modelChecks } = require('./test/model-checks.cjs');
const { authChecks } = require('./test/auth-checks.cjs');
const { startFixture, EMAIL_ADMIN, PASSWORD_ADMIN, DELIVERY_DAY } = require('./test/support/server-fixture.cjs');
const { connect, waitFor } = require('./test/support/chromium.cjs');
const { browserTools } = require('./test/browser/fixture.cjs');
const { rejectEmployeeEmail, editEmployeeDomains } = require('./test/browser/auth.cjs');
const { verifyDashboard, verifyDashboardStates } = require('./test/browser/dashboard.cjs');
const { verifyEmployee, verifyReloadedOrder, verifyDesktopOrder } = require('./test/browser/employee.cjs');
const { verifyCatering } = require('./test/browser/catering.cjs');
const { configureMenu, orderWithConfiguredMenu, changeConfiguredMenu, verifySavedSelection } = require('./test/browser/menu-configuration.cjs');
const { verifyAdministration } = require('./test/browser/administration.cjs');

async function run() {
  require('./test/personal-order-checks.cjs').personalOrderChecks();
  modelChecks();
  catalogMigrationChecks();
  catalogChecks();
  menuConfigurationChecks();
  await authChecks();
  if (process.argv.includes('--model')) return;
  const executable = [
    process.env.KOPIUS_BROWSER,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium'
  ].find(file => file && existsSync(file));
  if (!executable) throw new Error('Indicá la ruta de Chrome o Edge con KOPIUS_BROWSER.');

  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'kopius-test-'));
  const downloads = path.join(temp, 'descargas');
  await fs.mkdir(downloads);
  const fixture = await startFixture({ file: path.join(temp, 'test.sqlite') });
  const browser = spawn(executable, [
    '--headless=new', '--no-first-run', '--disable-extensions', '--disable-background-networking', '--disable-gpu',
    '--remote-debugging-pipe', '--user-data-dir=' + path.join(temp, 'perfil'), 'about:blank'
  ], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'], windowsHide: true });
  const cdp = connect(browser);
  async function evaluate(check, ...args) {
    const expression = '(' + check.toString() + ')((' + browserTools.toString() + ')(), ...' + JSON.stringify(args) + ')';
    const result = await cdp.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, timeout: 45000 });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  }

  async function openLoginPage(url) {
    let navigation = await cdp.send('Page.navigate', { url });
    // Retry only an aborted initial GET, before any browser assertions or writes.
    if (navigation.errorText === 'net::ERR_ABORTED' && !navigation.isDownload) {
      console.warn('Chrome aborted the initial login navigation; retrying once.');
      navigation = await cdp.send('Page.navigate', { url });
    }
    if (navigation.errorText || navigation.isDownload) {
      throw new Error('Unable to navigate to the login page: ' + (navigation.isDownload ? 'unexpected download' : navigation.errorText));
    }

    const expectedUrl = new URL(url).href;
    let page;
    try {
      await waitFor(async () => {
        const snapshot = await cdp.send('Runtime.evaluate', {
          expression: '({ url: location.href, readyState: document.readyState, loginReady: !!document.querySelector("#employee-login-form") })',
          returnByValue: true
        }).catch(error => {
          if (/Cannot find (?:default )?context|Execution context was destroyed/i.test(error.message)) return null;
          throw error;
        });
        page = snapshot?.result.value ?? page;
        return page?.url === expectedUrl && page.loginReady;
      }, 20000);
    } catch (cause) {
      throw new Error('The login page did not become ready: ' + JSON.stringify({ expectedUrl, page, errors: cdp.browserErrors }), { cause });
    }
  }

  try {
    assert.deepEqual(await fetch(fixture.url + '/api/health').then(response => response.json()), { status: 'ok' });
    for (const name of ['milanesa', 'pastas', 'salteado', 'carnes', 'tortilla', 'empanadas', 'ensaladas', 'sanguches', 'wraps', 'tartas']) {
      const response = await fetch(fixture.url + '/assets/' + name + '.jpg');
      assert.equal(response.status, 200);
      assert.equal(response.headers.get('content-type'), 'image/jpeg');
      assert.equal(Buffer.from(await response.arrayBuffer()).subarray(0, 2).toString('hex'), 'ffd8');
    }
    await cdp.attach();
    await cdp.send('Runtime.enable');
    await cdp.send('Page.enable');
    await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
      source: "Date.now = () => Number(localStorage.getItem('test-time') ?? Date.parse('2026-11-23T09:00:00-03:00'));"
    });
    await cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: downloads });
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1370, height: 900, deviceScaleFactor: 1, mobile: false });

    const employee = { email: 'juan.perez@kopiustech.com' };
    fixture.db.prepare('INSERT INTO accounts VALUES (?, ?, ?, ?, ?, ?)').run(
      'employee-test', 'Juan', 'Pérez', employee.email, '', 'employee'
    );
    await openLoginPage(fixture.url);
    await evaluate(rejectEmployeeEmail, EMAIL_ADMIN);
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 760, deviceScaleFactor: 1, mobile: false });
    await evaluate(verifyEmployee, employee, DELIVERY_DAY);
    await cdp.send('Page.navigate', { url: fixture.url + '/?recarga=1#mine' });
    await waitFor(async () => {
      try {
        const result = await cdp.send('Runtime.evaluate', {
          expression: "location.search === '?recarga=1' && !!document.querySelector('.order-current')",
          returnByValue: true
        });
        return result.result.value;
      } catch {
        return false;
      }
    });
    await evaluate(verifyReloadedOrder);
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1370, height: 900, deviceScaleFactor: 1, mobile: false });
    await evaluate(verifyDesktopOrder);
    await evaluate(verifyAdministration, { email: EMAIL_ADMIN, password: PASSWORD_ADMIN });
    await evaluate(editEmployeeDomains);
    for (const width of [1300, 1024, 768, 390]) {
      await cdp.send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
      await evaluate(verifyDashboard);
    }
    await evaluate(async tools => (await tools.get('.chart summary')).focus());
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: ' ', code: 'Space', text: ' ', windowsVirtualKeyCode: 32 });
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: ' ', code: 'Space', windowsVirtualKeyCode: 32 });
    await evaluate(async tools => { await tools.get('.chart[open]'); });
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 760, deviceScaleFactor: 1, mobile: false });
    await evaluate(verifyCatering);
    await evaluate(async (tools, employee) => {
      await tools.click('[data-action=logout]');
      await tools.submit('#employee-login-form', employee);
      await tools.text('h1', 'Mi pedido');
    }, employee);
    await evaluate(async (tools, day) => {
      const field = await tools.get('[data-control=myDay]');
      field.value = day;
      field.dispatchEvent(new Event('change', { bubbles: true }));
      await tools.text('.order-current', 'Milanesa de pollo a la napolitana con puré de papas');
      await tools.text('#main .callout', 'La hora límite ya pasó.');
      if (document.querySelector('.dish-card, [data-action=edit-mine], [data-action=cancel-mine]')) {
        throw new Error('La jornada cerrada muestra acciones de edición para un empleado.');
      }
    }, DELIVERY_DAY);
    const adminLogin = { email: EMAIL_ADMIN, password: PASSWORD_ADMIN };
    const employeeLogin = employee;
    await evaluate(configureMenu, adminLogin);
    await evaluate(orderWithConfiguredMenu, employeeLogin);
    await cdp.send('Page.navigate', { url: fixture.url + '/?menu-config-reload=1#mine' });
    await waitFor(async () => {
      const result = await cdp.send('Runtime.evaluate', { expression: "location.search === '?menu-config-reload=1' && !!document.querySelector('[data-control=myDay]')", returnByValue: true });
      return result.result.value;
    });
    await evaluate(changeConfiguredMenu, adminLogin);
    await evaluate(verifySavedSelection, employeeLogin);
    await evaluate(verifyDashboardStates, { email: EMAIL_ADMIN, password: PASSWORD_ADMIN }, employeeLogin);

    assert.deepEqual(cdp.browserErrors, [], 'Excepciones sin capturar o errores de consola en el navegador');
    const xlsx = path.join(downloads, 'Pedidos_Kopius_' + DELIVERY_DAY + '.xlsx');
    const txt = path.join(downloads, 'Pedidos_Kopius_' + DELIVERY_DAY + '.txt');
    await waitFor(() => existsSync(xlsx) && existsSync(txt), 6000);
    const list = await fs.readFile(txt, 'utf8');
    const workbook = await fs.readFile(xlsx);
    const fullDishName = 'Milanesa de pollo a la napolitana con puré de papas';
    assert.match(list, /Edición de Administración/);
    assert.ok(list.includes(fullDishName));
    assert.equal(workbook.subarray(0, 4).toString('hex'), '504b0304');
    assert.ok(workbook.includes(Buffer.from(fullDishName)));
    console.log('✓ Acceso por correo, dominios, roles, pedidos y descargas TXT/XLSX en Chromium');
  } finally {
    browser.kill();
    await fixture.stop();
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
