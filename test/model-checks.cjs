const assert = require('node:assert/strict');
const { sendShipment, shipmentStatus } = require('../frontend/src/domain/catering.js');
const { addDays, toTimestamp } = require('../frontend/src/domain/dates.js');
const { processDeadlines } = require('../frontend/src/domain/deadlines.js');
const { getDeliveryPlan } = require('../frontend/src/domain/delivery-plans.js');
const { reopenDelivery, setDeliveryException } = require('../frontend/src/domain/delivery-schedule.js');
const { createDemoState, migrateDemoState } = require('../frontend/src/domain/demo-state.js');
const { activeEmployees } = require('../frontend/src/domain/employees.js');
const { confirmedOrders, employeesWithoutOrders, findOrder } = require('../frontend/src/domain/order-queries.js');
const { changeOrder } = require('../frontend/src/domain/orders.js');

function modelChecks() {
  const day = '2026-11-24';
  const prior = addDays(day, -1);
  const at = toTimestamp(prior, '09:00');
  const s = createDemoState(toTimestamp(day, '09:00'));
  s.checked = at;
  assert.equal(activeEmployees(s).length, 10);
  assert.equal(confirmedOrders(s, day).length, 6);
  assert.equal(employeesWithoutOrders(s, day).length, 4);
  assert.throws(() => changeOrder(s, 'u0', {
    day,
    user: 'u9',
    dish: 'd0'
  }, at), /permiso|acceso/);
  assert.throws(() => changeOrder(s, 'u0', {
    day,
    dish: 'd0',
    details: 'a'.repeat(251)
  }, at), /250/);
  changeOrder(s, 'u0', {
    day,
    dish: 'd0',
    details: 'Sin sal'
  }, at);
  const id = findOrder(s, day, 'u0').id;
  assert.equal(changeOrder(s, 'u0', {
    day,
    dish: 'd0',
    details: 'Sin sal'
  }, at), false);
  s.dishes[0].name = 'Milanesa especial';
  changeOrder(s, 'u0', {
    day,
    dish: 'd0',
    details: 'Sin salsa'
  }, at);
  assert.equal(findOrder(s, day, 'u0').id, id);
  assert.equal(findOrder(s, day, 'u0').dishName, 'Milanesa de carne con papas fritas');
  const cutoff = toTimestamp(prior, '13:00');
  assert.equal(getDeliveryPlan(s, day, at).cutoff, cutoff);
  assert.equal(getDeliveryPlan(s, day, at).cutoffDay, prior);
  assert.throws(() => changeOrder(s, 'u0', {
    day,
    cancel: true
  }, cutoff), /hora límite/);
  assert.equal(processDeadlines(s, cutoff), true);
  assert.equal(s.sends.filter(e => e.day === day).length, 1);
  assert.throws(() => reopenDelivery(s, 'admin', day, day, '11:15', cutoff), /anteriores/);
  reopenDelivery(s, 'admin', day, prior, '13:15', cutoff);
  processDeadlines(s, toTimestamp(prior, '13:15'));
  assert.equal(s.sends.filter(e => e.day === day).length, 1);
  changeOrder(s, 'admin', {
    day,
    user: 'u0',
    cancel: true
  }, toTimestamp(prior, '13:16'), { administrative: true });
  assert.equal(shipmentStatus(s, day), 'Desactualizado');
  const updated = sendShipment(s, day, 'admin', 'Manual', toTimestamp(prior, '13:16'));
  assert.equal(updated.status, 'Reenviado (simulado)');
  assert.ok(!updated.body.includes('Sin salsa'));
  assert.ok(!updated.body.includes('@example.com'));
  assert.throws(() => setDeliveryException(s, 'admin', day, {
    enabled: false
  }, false, at), /Confirmá/);
  setDeliveryException(s, 'admin', day, {
    enabled: false
  }, true, at);
  assert.equal(confirmedOrders(s, day).length, 0);
  assert.equal(getDeliveryPlan(s, day, at).status, 'No habilitada');
  const thursday = '2026-11-26',
    wednesday = '2026-11-25';
  assert.throws(() => setDeliveryException(s, 'admin', thursday, {
    enabled: true,
    cutoffDay: thursday,
    time: '13:00'
  }, false, at), /anterior/);
  const early = createDemoState(at);
  setDeliveryException(early, 'admin', thursday, {
    enabled: true,
    cutoffDay: wednesday,
    time: '13:00'
  }, false, at);
  changeOrder(early, 'u0', {
    day: thursday,
    dish: 'd1'
  }, at);
  processDeadlines(early, toTimestamp(wednesday, '12:01'));
  assert.ok(early.notices.some(n => n.message.includes('26/11/2026') && n.message.includes('60 min')));
  processDeadlines(early, toTimestamp(wednesday, '13:00'));
  assert.ok(early.sends.some(e => e.day === thursday && e.at === toTimestamp(wednesday, '13:00')));
  assert.throws(() => changeOrder(early, 'u0', {
    day: thursday,
    dish: 'd0'
  }, toTimestamp(thursday, '09:00')), /hora límite/);
  delete s.deadlineVersion;
  s.settings.cutoff = '11:00';
  s.reopened[day] = toTimestamp(day, '15:00');
  const count = s.orders.length;
  migrateDemoState(s, at);
  assert.equal(s.settings.cutoff, '13:00');
  assert.equal(s.reopened[day], undefined);
  assert.equal(s.orders.length, count);
  console.log('✓ Reglas de negocio, límites, integridad, nombres históricos y deduplicación');
}

module.exports = { modelChecks };
