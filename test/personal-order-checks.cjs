const assert = require('node:assert/strict');
const { createDemoState } = require('../frontend/src/domain/demo-state.js');
const { getDeliveryPlan } = require('../frontend/src/domain/delivery-plans.js');
const { toTimestamp } = require('../frontend/src/domain/dates.js');
const { changeOrder } = require('../frontend/src/domain/orders.js');

function personalOrderChecks() {
  const day = '2026-11-24';
  for (const user of ['admin', 'u0']) {
    const at = toTimestamp('2026-11-23', '09:00');
    const state = createDemoState(at);
    state.orders = [];
    const cutoff = getDeliveryPlan(state, day, at).cutoff;
    const form = { day, dish: 'd0' };
    assert.equal(changeOrder(state, user, form, cutoff - 3), true);
    assert.equal(changeOrder(state, user, { ...form, details: 'Sin sal' }, cutoff - 2), true);
    assert.equal(changeOrder(state, user, { day, cancel: true }, cutoff - 1), true);
    for (const time of [cutoff, cutoff + 1]) {
      assert.throws(() => changeOrder(state, user, form, time), /hora límite/);
      state.orders[0].status = 'Confirmado';
      assert.throws(() => changeOrder(state, user, { ...form, details: 'Otro detalle' }, time), /hora límite/);
      assert.throws(() => changeOrder(state, user, { day, cancel: true }, time), /hora límite/);
      assert.equal(state.orders[0].details, 'Sin sal');
      assert.equal(state.orders[0].status, 'Confirmado');
      state.orders[0].status = 'Cancelado';
    }
    state.exceptions[day] = { enabled: false };
    state.orders[0].status = 'Confirmado';
    assert.throws(() => changeOrder(state, user, { day, cancel: true }, at), /no está habilitada/);
  }
}

module.exports = { personalOrderChecks };
