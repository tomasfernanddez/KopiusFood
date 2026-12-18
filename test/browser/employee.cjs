async function verifyEmployee(tools, account, deliveryDay) {
  await tools.get('#employee-login-form');
  if (document.querySelector('.login-layout img:not(.brand-logo):not(.brand-logo-dark), .login-art')) {
    throw new Error('El login muestra una foto de comida.');
  }
  await tools.submit('#employee-login-form', account);
  await tools.text('h1', 'Mi pedido');
  if (document.querySelector('.sidebar [data-page=dashboard]')) {
    throw new Error('El empleado pudo ver la navegación de Administración.');
  }
  location.hash = '#dashboard';
  await tools.text('h1', 'Mi pedido');
  await tools.selectUpcomingDay(deliveryDay);
  await tools.waitFor(() => document.querySelectorAll('.dish-card').length === 47);
  const day = await tools.get('[data-control=myDay]');
  if (day.value !== deliveryDay || document.querySelector('.my-date').textContent.includes('Hoy')) throw new Error('La fecha futura no debe decir Hoy.');
  await tools.waitFor(() => {
    const photos = [...document.querySelectorAll('.category-picker img')];
    return photos.length === 10 && photos.every(photo => photo.naturalWidth > 0);
  });
  if (document.querySelector('.dish-card img')) throw new Error('Hay fotos en las tarjetas de platos.');
  await tools.click('.category-picker [data-category="Pastas"]');
  await tools.waitFor(() => document.querySelectorAll('.dish-card').length === 3);
  await tools.text('.dish-grid', 'Lasaña de carne');
  await tools.click('.category-picker [data-category="Wraps"]');
  await tools.waitFor(() => document.querySelectorAll('.dish-card').length === 5);
  await tools.waitFor(() => document.querySelector('[data-category=Wraps] img[src="/assets/wraps.jpg"]')?.naturalWidth > 0);
  await tools.click('.category-picker [data-category="Tartas"]');
  await tools.waitFor(() => document.querySelector('[data-category=Tartas] img[src="/assets/tartas.jpg"]')?.naturalWidth > 0);
  await tools.waitFor(() => document.querySelectorAll('.dish-card').length === 7);
  await tools.click('input[name=dish][value=tarta-calabaza]');
  if (document.querySelector('.dish-card.picked .option-picker')) throw new Error('La tarta individual aún pide relleno.');
  await tools.click('[data-action=review]');
  await tools.text('#dialog', 'Tarta de calabaza');
  await tools.click('#dialog [data-action=dismiss]');
  await tools.click('.category-picker [data-category="Milanesas"]');
  await tools.waitFor(() => document.querySelectorAll('.dish-card').length === 3);
  await tools.click('input[name=dish][value=milanesa-pollo]');
  const review = await tools.get('[data-action=review]');
  await tools.text('.order-review-bar', 'Acompañamiento');
  await tools.waitFor(() => review.getBoundingClientRect().top >= 0 && review.getBoundingClientRect().bottom <= innerHeight);
  if (!review.disabled) throw new Error('La revisión se habilitó con opciones incompletas.');
  await tools.click('[data-option-picker=preparation][open] button[value=napolitana]');
  await tools.waitFor(() => !document.querySelector('[data-option-picker=preparation][open]'));
  await tools.click('[data-option-picker=side][open] button[value=pure-calabaza]');
  await tools.waitFor(() => !document.querySelector('.option-picker[open]') &&
    document.activeElement.matches('[data-option-picker=side] summary'));
  await tools.click('.order-note summary');
  const details = await tools.get('#details');
  Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(details, 'Sin sal & <picante>');
  details.dispatchEvent(new Event('input', { bubbles: true }));
  await tools.click('[data-action=review]');
  await tools.text('#dialog', 'Milanesa de pollo a la napolitana con puré de calabaza');
  await tools.text('#dialog', 'Sin sal & <picante>');
  await tools.submit('#modal-form', {});
  await tools.text('.order-current', 'Milanesa de pollo a la napolitana con puré de calabaza');
}

async function verifyReloadedOrder(tools) {
  await tools.text('.order-current', 'Milanesa de pollo a la napolitana con puré de calabaza');
  if (document.querySelector('.dish-card')) throw new Error('El menú se muestra con el pedido confirmado.');
  await tools.click('[data-action=edit-mine]');
  const selected = [...document.querySelectorAll('.dish-card.picked .dish-options input[type=hidden]')].map(select => select.value);
  if (selected.join(',') !== 'napolitana,pure-calabaza') throw new Error('El pedido no restauró sus opciones.');
  await tools.click('[data-option-picker=side] summary');
  await tools.click('[data-option-picker=side][open] button[value=papas-horno]');
  await tools.click('[data-action=review]');
  await tools.text('#dialog', 'Milanesa de pollo a la napolitana con papas al horno');
  await tools.submit('#modal-form', {});
  await tools.text('.order-current', 'Milanesa de pollo a la napolitana con papas al horno');
}

async function verifyDesktopOrder(tools) {
  const field = await tools.get('[data-control=myDay]');
  const original = field.value;
  const future = [...field.options].find(option => option.value > original && !option.textContent.includes('cerrada'));
  if (!future) throw new Error('Falta una fecha futura habilitada.');
  await tools.selectUpcomingDay(future.value);
  await tools.click('input[name=dish][value=tarta-calabaza]');
  await tools.click('[data-action=review]');
  await tools.text('#dialog', 'Tarta de calabaza');
  await tools.submit('#modal-form', {});
  await tools.text('.order-current', 'Tarta de calabaza');
  await tools.click('[data-action=edit-mine]');
  await tools.click('input[name=dish][value=milanesa-pollo]');
  await tools.click('[data-option-picker=preparation][open] button[value=napolitana]');
  await tools.click('[data-option-picker=side][open] button[value=pure-papas]');
  await tools.click('[data-action=review]');
  await tools.text('#dialog', 'Milanesa de pollo a la napolitana con puré de papas');
  await tools.submit('#modal-form', {});
  await tools.text('.order-current', 'Milanesa de pollo a la napolitana con puré de papas');
  await tools.click('[data-action=cancel-mine]');
  await tools.submit('#modal-form', {});
  await tools.text('.my-date', 'Cancelado');
  const currentDay = await tools.get('[data-control=myDay]');
  currentDay.value = original;
  currentDay.dispatchEvent(new Event('change', { bubbles: true }));
  await tools.click('[data-action=edit-mine]');
  const details = await tools.get('#details');
  Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(details, 'Rejected at cutoff');
  details.dispatchEvent(new Event('input', { bubbles: true }));
  await tools.click('[data-action=review]');
  await tools.text('#dialog', 'Rejected at cutoff');
  await tools.setTestTime('2026-11-23', '13:00');
  await tools.submit('#modal-form', {});
  await tools.text('#modal-error', 'La hora límite ya pasó.');
  await tools.click('#dialog [data-action=dismiss]');
  await tools.text('.callout', 'La hora límite ya pasó.');
  await tools.text('.order-current', 'Sin sal & <picante>');
  if (document.querySelector('.order-editor, [data-action=edit-mine], [data-action=cancel-mine]')) {
    throw new Error('An employee can still change a personal order at cutoff.');
  }
  await tools.setTestTime('2026-11-23', '09:00');
  await tools.nav('history');
  await tools.text('tbody', 'Milanesa de pollo a la napolitana con papas al horno');
  await tools.text('tbody', 'Sin sal & <picante>');
  await tools.click('[data-action=logout]');
  await tools.get('#employee-login-form');
}

module.exports = { verifyEmployee, verifyReloadedOrder, verifyDesktopOrder };
