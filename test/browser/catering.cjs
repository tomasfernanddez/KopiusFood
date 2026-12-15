async function verifyCatering(tools) {
  await tools.click('.topbar [data-action=clock]');
  await tools.submit('#modal-form', { time: '13:01' });
  await tools.waitFor(() => !document.querySelector('#dialog').open);
  await tools.nav('shipments');
  await tools.text('tbody', 'Enviado (simulado)');
  await tools.nav('orders');
  await tools.click('tbody [data-action=order-form]');
  await tools.waitFor(() => document.querySelector('#modal-form [name=option-side][type=hidden]')?.value === 'papas-horno');
  await tools.click('#modal-form [data-option-picker=side] summary');
  await tools.click('#modal-form [data-option-picker=side][open] button[value=pure-papas]');
  await tools.waitFor(() => !document.querySelector('#modal-form .option-picker[open]'));
  await tools.submit('#modal-form', { details: 'Edición de Administración' });
  await tools.text('tbody', 'Edición de Administración');
  await tools.text('tbody', 'Milanesa de pollo a la napolitana con puré de papas');
  await tools.text('.toolbar', 'Desactualizado');
  await tools.nav('catering');
  await tools.click('[data-action=text-preview]');
  await tools.waitFor(() => document.querySelector('#export-text')?.value.includes('Edición de Administración'));
  await tools.click('#dialog [data-action=txt]');
  await tools.click('#dialog [data-action=dismiss]');
  await tools.click('[data-action=xlsx]');
  await tools.click('[data-action=send]');
  await tools.submit('#modal-form', {});
  await tools.waitFor(() => !document.querySelector('#dialog').open);
  await tools.nav('shipments');
  await tools.text('tbody', 'Reenviado (simulado)');
}

module.exports = { verifyCatering };
