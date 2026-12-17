const assert = require('node:assert/strict');
const { optionsForDish, migrateCatalog } = require('../frontend/src/domain/catalog.js');
const { createDemoState } = require('../frontend/src/domain/demo-state.js');
const { changeOrder } = require('../frontend/src/domain/orders.js');
const { toTimestamp } = require('../frontend/src/domain/dates.js');
const { createOrderWorkbook } = require('../frontend/src/domain/exports/order-workbook.js');
const { findOrder, orderRows, orderTotals, formatOrderList } = require('../frontend/src/domain/order-queries.js');
const { previewShipment } = require('../frontend/src/domain/catering.js');

function menuConfigurationChecks() {
  const day = '2026-11-24';
  const at = toTimestamp('2026-11-23', '09:00');
  const state = createDemoState(at);
  state.clock = at;
  migrateCatalog(state);
  const dish = state.dishes.find(item => item.id === 'milanesa-ternera');
  const oldOptions = { preparation: 'napolitana', side: 'pure-papas' };
  changeOrder(state, 'u1', { day, dish: dish.id, options: oldOptions }, at);
  const original = structuredClone(findOrder(state, day, 'u1'));

  dish.optionGroups = [
    { id: 'preparation', label: 'Preparación', choices: [['napolitana', 'Napolitana especial'], ['comun', 'Común']] },
    { id: 'side', label: 'Guarnición', choices: [['papas-horno', 'Papas al horno']] }
  ];
  assert.deepEqual(optionsForDish(dish), dish.optionGroups);
  assert.deepEqual(findOrder(state, day, 'u1'), original);
  assert.equal(changeOrder(state, 'u1', { day, dish: dish.id, options: oldOptions }, at), false);
  assert.throws(() => changeOrder(state, 'u2', { day, dish: dish.id, options: oldOptions }, at), /Completá las opciones/);
  assert.throws(() => changeOrder(state, 'admin', { day, user: 'u1', dish: dish.id, options: oldOptions, useCurrentOptions: true }, at), /Completá las opciones/);
  assert.equal(changeOrder(state, 'admin', { day, user: 'u1', dish: dish.id, options: oldOptions, details: 'Sin sal' }, at), true);
  assert.equal(findOrder(state, day, 'u1').dishName, original.dishName);
  assert.ok(previewShipment(state, day).body.includes(original.dishName));

  const current = { preparation: 'napolitana', side: 'papas-horno' };
  const beforeReview = structuredClone(state);
  assert.throws(() => changeOrder(state, 'admin', {
    day, user: 'u1', dish: dish.id, options: current, useCurrentOptions: true, expectedDishName: original.dishName
  }, at), /Volvé a revisar el pedido/);
  assert.deepEqual(state, beforeReview);
  assert.equal(changeOrder(state, 'admin', { day, user: 'u1', dish: dish.id, options: current, useCurrentOptions: true }, at), true);
  const updated = findOrder(state, day, 'u1');
  assert.deepEqual(updated.options, current);
  assert.equal(updated.dishName, 'Milanesa de ternera · Preparación: Napolitana especial · Guarnición: Papas al horno');
  const rows = orderRows(state, day);
  assert.ok(previewShipment(state, day).body.includes(updated.dishName));
  assert.ok(formatOrderList(rows).includes(updated.dishName));
  assert.ok(Buffer.from(createOrderWorkbook(rows, orderTotals(state, day))).includes(Buffer.from(updated.dishName)));
  dish.optionGroups = [];
  assert.equal(changeOrder(state, 'u2', { day, dish: dish.id }, at), true);
  assert.equal(findOrder(state, day, 'u2').dishName, 'Milanesa de ternera');
  console.log('✓ Opciones administrables y selecciones históricas para empleados y administración');
}

module.exports = { menuConfigurationChecks };
