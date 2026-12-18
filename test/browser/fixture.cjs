function browserTools() {
  async function waitFor(find) {
    const end = performance.now() + 8000;
    while (performance.now() < end) {
      const result = find();
      if (result) return result;
      await new Promise(resolve => setTimeout(resolve, 40));
    }
    throw new Error('La pantalla no mostró el resultado esperado.');
  }

  async function get(selector) {
    return waitFor(() => document.querySelector(selector));
  }

  async function click(selector) {
    const target = await waitFor(() => {
      const node = document.querySelector(selector);
      return node && !node.disabled ? node : null;
    });
    target.click();
  }

  async function fill(form, fields) {
    for (const [name, value] of Object.entries(fields)) {
      const input = await get(form + ' [name=' + name + ']');
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), 'value').set.call(input, value);
      input.dispatchEvent(new Event(input.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
    }
  }

  async function submit(form, fields) {
    await fill(form, fields);
    (await get(form)).requestSubmit();
  }

  function text(selector, value) {
    return waitFor(() => document.querySelector(selector)?.textContent.includes(value));
  }

  async function nav(page) {
    if (innerWidth <= 760) await click('.hamburger');
    await click('.sidebar [data-page=' + page + ']');
  }

  async function selectUpcomingDay(day) {
    await nav('upcoming');
    const button = await get('[data-action=select-day][data-day="' + day + '"]');
    if (button.disabled || button.textContent.trim() !== 'Elegir plato') {
      throw new Error('Expected an enabled upcoming date open for orders: ' + day);
    }
    await waitFor(() => !document.querySelector('#toast .visible'));
    await click('[data-action=select-day][data-day="' + day + '"]');
    await waitFor(() => {
      const toast = document.querySelector('#toast .visible');
      if (toast) throw new Error('Selecting an upcoming date showed a toast: ' + toast.textContent);
      return location.hash === '#mine' && document.querySelector('h1')?.textContent === 'Mi pedido' &&
        document.querySelector('[data-control=myDay]')?.value === day;
    });
  }

  async function setTestTime(day, time) {
    const at = Date.parse(day + 'T' + time + ':00-03:00');
    const response = await fetch('/__test__/time?at=' + at, { method: 'POST' });
    if (!response.ok) throw new Error('No se pudo cambiar la hora de la prueba.');
    localStorage.setItem('test-time', String(at));
  }

  async function waitForWorkspaceRefresh() {
    const original = window.fetch;
    let refreshed = false;
    window.fetch = async (...args) => {
      const response = await original(...args);
      if (response.ok && new URL(args[0], location.href).pathname === '/api/workspace') {
        await response.clone().json();
        setTimeout(() => { refreshed = true; }, 0);
      }
      return response;
    };
    try {
      await waitFor(() => refreshed);
    } finally {
      window.fetch = original;
    }
  }

  async function adminSignIn(account) {
    await submit('#employee-login-form', { email: account.email });
    await submit('#login-form', { password: account.password });
    await text('h1', 'Dashboard');
  }

  return { adminSignIn, waitFor, get, click, fill, submit, text, nav, selectUpcomingDay, setTestTime, waitForWorkspaceRefresh };
}

module.exports = { browserTools };
