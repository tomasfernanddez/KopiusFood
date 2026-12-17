async function verifyDashboard(tools) {
  await tools.text('h1', 'Dashboard');
  await tools.waitFor(() => document.querySelector('.brand-logo')?.naturalWidth > 0);
  if (document.documentElement.scrollWidth > innerWidth) throw new Error('El dashboard desborda la pantalla.');
  await tools.text('.dashboard-summary', '1 pedido confirmado · 0 personas sin pedido');
  if (!(await tools.get('.dashboard-heading [data-control=adminDay]'))) throw new Error('Falta la fecha en el encabezado.');
  const distribution = (await tools.get('.chart summary')).parentElement;
  if (document.querySelector('.dashboard-summary [data-action=remind]')) throw new Error('Se ofrece recordar sin destinatarios.');
  if (distribution.open) throw new Error('La distribución no está plegada.');
  distribution.querySelector('summary').click();
  await tools.text('.chart .bars', 'Milanesa');
  distribution.querySelector('summary').click();
}

async function verifyDashboardStates(tools, admin, employee) {
  await tools.click('[data-action=logout]');
  await tools.submit('#login-form', admin);
  await tools.text('h1', 'Dashboard');
  const date = await tools.get('[data-control=adminDay]');
  const setDate = value => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(date, value);
    date.dispatchEvent(new Event('input', { bubbles: true }));
  };
  setDate('2026-11-26');
  await tools.text('.dashboard-summary .primary', 'Ver personas sin pedido');
  await tools.text('.dashboard-summary [data-action=remind]', 'Recordar a pendientes');
  await tools.click('.dashboard-summary [data-action=remind]');
  const reminder = await tools.get('#dialog p');
  if (!reminder.textContent.includes('1 persona sin pedido') || !reminder.textContent.includes('26/11')) {
    throw new Error('La confirmación no muestra destinatarios y fecha seleccionada: ' + reminder.textContent);
  }
  await tools.submit('#modal-form', {});
  await tools.text('#toast', 'Registramos 1 recordatorio simulado.');
  await tools.click('.dashboard-summary [data-action=pending]');
  await tools.text('#dialog', 'Juan Pérez');
  await tools.click('#dialog [data-action=dismiss]');
  await tools.nav('catering');
  await tools.click('.catering-config summary');
  const auto = await tools.get('#catering-form [name=auto]');
  if (auto.checked) auto.click();
  await tools.submit('#catering-form', {});
  await tools.text('#toast', 'Guardamos la configuración del catering.');
  await tools.setTestTime('2026-11-25', '13:01');
  // Let the normal workspace poll reconcile the deadline before editing the schedule.
  await tools.waitForWorkspaceRefresh();
  await tools.nav('dashboard');
  await tools.text('.dashboard-summary .primary', 'Revisar envío');
  if (document.querySelector('.dashboard-summary [data-action=remind]')) {
    throw new Error('Se puede enviar un recordatorio con la jornada cerrada.');
  }
  await tools.click('.dashboard-summary .primary');
  await tools.text('#dialog', 'Confirmar envío simulado');
  await tools.click('#dialog [data-action=dismiss]');
  await tools.nav('calendar');
  const schedule = await tools.get('#schedule-form');
  for (const checkbox of schedule.querySelectorAll('input[type=checkbox]:checked')) checkbox.click();
  await tools.submit('#schedule-form', { advance: '1' });
  await tools.waitFor(() => document.querySelector('#dialog').open || document.querySelector('#toast').textContent.includes('Guardamos el calendario semanal.'));
  if (document.querySelector('#dialog').open) {
    await tools.text('#dialog', 'Deshabilitar los días seleccionados');
    await tools.submit('#modal-form', {});
  }
  await tools.waitFor(() => document.querySelector('#toast').textContent.includes('Guardamos el calendario semanal.') ||
    !document.querySelector('#modal-error')?.hidden && document.querySelector('#modal-error')?.textContent);
  if (document.querySelector('#dialog').open) throw new Error(document.querySelector('#modal-error').textContent);
  await tools.click('[data-action=logout]');
  await tools.submit('#login-form', employee);
  await tools.text('#main .callout', 'La jornada no está habilitada.');
  await tools.text('.order-current', 'Pedido cancelado');
  if (document.querySelector('.dish-card, [data-action=review]')) throw new Error('Se muestra el menú sin fechas habilitadas.');
}

module.exports = { verifyDashboard, verifyDashboardStates };
