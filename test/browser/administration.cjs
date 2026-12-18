async function verifyAdministration(tools, account) {
  await tools.adminSignIn(account);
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
  await tools.text('tbody', 'Milanesa de pollo a la napolitana con papas al horno');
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
  await tools.click('.category-picker [data-category=Ensaladas]');
  const cards = [...document.querySelectorAll('.admin-dishes .dish-card')];
  const layout = card => {
    const bounds = card.getBoundingClientRect();
    const title = card.querySelector('h3').getBoundingClientRect();
    const actions = card.querySelector('.row-actions').getBoundingClientRect();
    return [bounds.width, bounds.height, title.top - bounds.top, actions.top - bounds.top,
      ...['dish-form', 'dish-toggle'].map(action => {
        const button = card.querySelector('[data-action="' + action + '"]').getBoundingClientRect();
        return button.left - bounds.left;
      })];
  };
  if (cards.length < 2 || cards.some(card => layout(card).some((value, index) => Math.abs(value - layout(cards[0])[index]) > 1))) {
    throw new Error('Las tarjetas, los títulos y sus acciones deben quedar alineados aunque cambie la descripción.');
  }
  for (const name of ['Ensalada caprese', 'Ensalada de pasta']) {
    const card = cards.find(item => item.querySelector('h3').textContent === name);
    if (!card || card.querySelector('p:empty, small:empty')) {
      throw new Error('La tarjeta no debe reservar espacio para datos vacíos: ' + name);
    }
    const actions = card.querySelector('.row-actions');
    const bottomSpace = card.getBoundingClientRect().bottom - actions.getBoundingClientRect().bottom;
    if (bottomSpace > 16) throw new Error('La tarjeta deja espacio de más debajo de las acciones: ' + name);
  }
  await tools.text('.admin-dishes', 'Fideos, zanahoria, tomate');
  await tools.click('.category-picker [data-category="Tortillas y Pasteles"]');
  await tools.text('.admin-dishes', 'Pastel de papas');
  await tools.text('.admin-dishes', 'Tortilla de papas con ensalada');
  await tools.nav('settings');
  if (/Reloj de demostración|Reloj simulado|Simular tiempo/.test(document.body.innerText)) throw new Error('El reloj de demostración sigue visible.');
  await tools.nav('calendar');
  await tools.click('[data-action=exception]');
  await tools.text('#dialog', 'Pedido de la Jornada');
  await tools.click('#dialog [data-action=dismiss]');
  await tools.nav('dashboard');
}

module.exports = { verifyAdministration };
