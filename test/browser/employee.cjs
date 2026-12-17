async function verifyEmployee(tools, account) {
  await tools.get('#login-form');
  if (document.querySelector('.login-layout img:not(.brand-logo):not(.brand-logo-dark), .login-art')) {
    throw new Error('El login muestra una foto de comida.');
  }
  await tools.submit('#login-form', account);
  await tools.text('h1', 'Mi pedido');
  if (document.querySelector('.sidebar [data-page=dashboard]')) {
    throw new Error('El empleado pudo ver la navegación de Administración.');
  }
  location.hash = '#dashboard';
  await tools.text('h1', 'Mi pedido');
  await tools.waitFor(() => document.querySelectorAll('.dish-card').length === 40);
  const day = await tools.get('[data-control=myDay]');
  if (day.value !== '2026-11-24' || document.querySelector('.my-date').textContent.includes('Hoy')) throw new Error('La fecha futura no debe decir Hoy.');
  await tools.waitFor(() => {
    const photos = [...document.querySelectorAll('.category-picker img')];
    return photos.length === 8 && photos.every(photo => photo.naturalWidth > 0);
  });
  if (document.querySelector('.dish-card img')) throw new Error('Hay fotos en las tarjetas de platos.');
  await tools.click('.category-picker [data-category="Pastas"]');
  await tools.waitFor(() => document.querySelectorAll('.dish-card').length === 3);
  await tools.text('.dish-grid', 'Lasaña de carne');
  await tools.click('.category-picker [data-category="Tartas y empanadas"]');
  const tartRadio = await tools.get('input[name=dish][value=tarta]');
  window.scrollTo(0, 0);
  tartRadio.click();
  const summary = await tools.get('.option-picker summary');
  const choices = await tools.get('.option-picker[open] .option-choices');
  await tools.waitFor(() => document.activeElement === summary && choices.getBoundingClientRect().bottom <= innerHeight + 1);
  if (choices.getBoundingClientRect().top < summary.getBoundingClientRect().bottom) {
    throw new Error('Los rellenos de tarta deben aparecer debajo del selector.');
  }
  await tools.click('.option-picker[open] button[value=calabaza]');
  await tools.waitFor(() => !document.querySelector('.option-picker[open]') && document.activeElement === summary);
  await tools.text('.option-picker summary', 'Calabaza');
  await tools.click('[data-action=review]');
  await tools.text('#dialog', 'Tarta individual de calabaza con ensalada incluida');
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
  const selectDay = value => {
    field.value = value;
    field.dispatchEvent(new Event('change', { bubbles: true }));
  };
  selectDay(future.value);
  await tools.click('input[name=dish][value=tarta]');
  await tools.click('[data-option-picker=filling][open] button[value=calabaza]');
  await tools.click('[data-action=review]');
  await tools.text('#dialog', 'Tarta individual de calabaza');
  await tools.submit('#modal-form', {});
  await tools.text('.order-current', 'Tarta individual de calabaza');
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
  selectDay(original);
  await tools.nav('history');
  await tools.text('tbody', 'Milanesa de pollo a la napolitana con papas al horno');
  await tools.text('tbody', 'Sin sal & <picante>');
  await tools.click('[data-action=logout]');
  await tools.get('#login-form');
}

module.exports = { verifyEmployee, verifyReloadedOrder, verifyDesktopOrder };
