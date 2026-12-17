async function verifyCatering(tools) {
  await tools.click('.topbar [data-action=clock]');
  await tools.submit('#modal-form', { time: '12:45' });
  await tools.waitFor(() => !document.querySelector('#dialog').open);
  await tools.text('.cutoff-urgent', 'Faltan 15 min');
  await tools.click('.topbar [data-action=clock]');
  await tools.submit('#modal-form', { time: '13:01' });
  await tools.waitFor(() => !document.querySelector('#dialog').open);
  await tools.nav('shipments');
  await tools.text('tbody', 'Enviado (simulado)');
  await tools.nav('orders');
  const search = await tools.get('[data-control=search]');
  const setSearch = value => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(search, value);
    search.dispatchEvent(new Event('input', { bubbles: true }));
  };
  setSearch('No existe');
  await tools.text('.table-panel', 'Sin pedidos para mostrar');
  setSearch('Perez');
  await tools.text('tbody', 'Juan Pérez');
  await tools.text('tbody', 'Con aclaración');
  if (innerWidth <= 760) {
    const hidden = [...document.querySelectorAll('tbody :is(.order-timestamps, .order-full-note, .desktop-cancel)')];
    if (hidden.length !== 4 || hidden.some(item => item.getClientRects().length)) {
      throw new Error('La tabla móvil muestra datos o acciones que van en el detalle.');
    }
    const table = await tools.get('.table-wrap');
    if (table.scrollWidth > table.clientWidth) throw new Error('La tabla móvil requiere desplazamiento horizontal: ' + table.scrollWidth + ' > ' + table.clientWidth);
  }
  await tools.click('tbody [data-action=order-form]');
  await tools.text('#dialog', 'Fecha y hora de carga');
  await tools.text('#dialog', 'Última modificación');
  await tools.get('#dialog [data-action=cancel-order]');
  await tools.waitFor(() => document.querySelector('#modal-form [name=option-side][type=hidden]')?.value === 'papas-horno');
  await tools.click('#modal-form [data-option-picker=side] summary');
  await tools.click('#modal-form [data-option-picker=side][open] button[value=pure-papas]');
  await tools.waitFor(() => !document.querySelector('#modal-form .option-picker[open]'));
  await tools.submit('#modal-form', { details: 'Edición de Administración' });
  await tools.text('tbody', 'Milanesa de pollo a la napolitana con puré de papas');
  await tools.text('.toolbar', 'Desactualizado');
  await tools.nav('dashboard');
  await tools.text('.dashboard-summary .primary', 'Revisar cambios y reenviar');
  await tools.click('.dashboard-summary [data-action=send]');
  await tools.text('#dialog', 'Edición de Administración');
  await tools.text('#dialog button[type=submit], #dialog .dialog-foot .primary', 'Confirmar envío simulado');
  await tools.click('#dialog [data-action=dismiss]');
  await tools.text('.sidebar [data-page=catering]', 'Enviar pedido');
  await tools.text('.dashboard-summary [data-page=catering]', 'Enviar pedido');
  await tools.click('.dashboard-summary [data-page=catering]');
  await tools.text('h1', 'Enviar pedido');
  if (location.hash !== '#catering') throw new Error('Cambió la ruta de envío.');
  await tools.text('.shipment-panel', 'Destinatarios');
  const config = (await tools.get('#catering-form')).closest('details');
  if (config.open) throw new Error('Configuración no está plegada.');
  await tools.click('[data-action=text-preview]');
  await tools.waitFor(() => document.querySelector('#export-text')?.value.includes('Edición de Administración'));
  await tools.click('#dialog [data-action=txt]');
  await tools.click('#dialog [data-action=dismiss]');
  await tools.click('[data-action=xlsx]');
  await tools.click('.shipment-panel [data-action=send]');
  await tools.submit('#modal-form', {});
  await tools.waitFor(() => !document.querySelector('#dialog').open);
  await tools.click('.shipment-panel [data-page=shipments]');
  await tools.text('tbody', 'Reenviado (simulado)');
}

module.exports = { verifyCatering };
