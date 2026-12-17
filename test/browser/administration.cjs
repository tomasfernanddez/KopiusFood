async function verifyAdministration(tools, account) {
  await tools.submit('#login-form', account);
  await tools.text('h1', 'Dashboard');
  if (document.querySelector('.sidebar [data-page=employees]')) {
    throw new Error('Todavía existe la creación manual de empleados.');
  }
  const dark = document.documentElement.dataset.theme === 'dark';
  await tools.click('[data-action=theme]');
  await tools.waitFor(() => document.querySelector('[data-action=theme]')?.getAttribute('aria-pressed') === String(!dark));
  await tools.click('[data-action=skip]');
  await tools.waitFor(() => document.activeElement.id === 'main');
  await tools.nav('orders');
  await tools.text('tbody', 'Juan Pérez');
  await tools.nav('menu');
  await tools.waitFor(() => document.querySelectorAll('.category-picker img').length === 10);
  await tools.click('.category-picker [data-category=Wraps]');
  await tools.waitFor(() => document.querySelector('[data-category=Wraps] img[src="/assets/wraps.jpg"]')?.naturalWidth > 0);
  await tools.waitFor(() => document.querySelectorAll('.admin-dishes .dish-card').length === 5);
  await tools.click('.category-picker [data-category=Tartas]');
  await tools.waitFor(() => document.querySelector('[data-category=Tartas] img[src="/assets/tartas.jpg"]')?.naturalWidth > 0);
  await tools.waitFor(() => document.querySelectorAll('.admin-dishes .dish-card').length === 7);
  await tools.click('.category-picker [data-category=Salteados]');
  await tools.waitFor(() => document.querySelectorAll('.admin-dishes .dish-card').length === 3);
  if (document.querySelector('.admin-dishes .dish-card img')) throw new Error('El menú administrador muestra fotos por plato.');
  await tools.nav('dashboard');
}

module.exports = { verifyAdministration };
