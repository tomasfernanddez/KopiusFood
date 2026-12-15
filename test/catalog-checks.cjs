const assert = require('node:assert/strict');
const { createCatalog, migrateCatalog, optionsForDish, groupByCategory, categoryPhoto } = require('../frontend/src/domain/catalog.js');
const { createDemoState } = require('../frontend/src/domain/demo-state.js');
const { toTimestamp } = require('../frontend/src/domain/dates.js');
const { isDishSelectionComplete, resolveDishSelection } = require('../frontend/src/domain/dish-selection.js');
const { changeOrder } = require('../frontend/src/domain/orders.js');
const { previewShipment } = require('../frontend/src/domain/catering.js');
const { findOrder, orderTotals } = require('../frontend/src/domain/order-queries.js');

function catalogChecks() {
  const catalog = createCatalog();
  const find = id => catalog.find(dish => dish.id === id);
  assert.equal(new Set(catalog.map(dish => dish.id)).size, 40);
  const sorted = new Map(groupByCategory(catalog));
  assert.deepEqual(sorted.get('Tartas y empanadas').map(dish => dish.id), ['empanadas', 'tarta']);
  assert.deepEqual(sorted.get('Tortillas y pasteles').map(dish => dish.id), ['pastel', 'tortilla']);
  assert.deepEqual(sorted.get('Salteados').map(dish => dish.id), ['salteado-veggie', 'salteado-carne', 'salteado-pollo']);
  assert.deepEqual(groupByCategory(catalog).map(([, dishes]) => dishes.length), [3, 3, 3, 2, 2, 2, 9, 16]);
  assert.equal(new Set(catalog.map(dish => categoryPhoto(dish.category))).size, 8);
  assert.equal(catalog.filter(dish => dish.description.includes('sobrecito de mayonesa')).length, 11);
  const milanesas = sorted.get('Milanesas');
  assert.deepEqual(milanesas.map(dish => dish.id), ['milanesa-berenjena', 'milanesa-pollo', 'milanesa-ternera']);
  const milanesa = find('milanesa-pollo');
  const [preparations, side] = optionsForDish(milanesa);
  assert.deepEqual([preparations.id, side.id], ['preparation', 'side']);
  assert.deepEqual(preparations.choices.map(([id]) => id), ['comun', 'napolitana']);
  assert.deepEqual(side.choices.map(([, label]) => label), [
    'Papas al horno', 'Puré de papas', 'Puré de calabaza', 'Ensalada de lechuga, zanahoria y tomate'
  ]);
  assert.strictEqual(optionsForDish(find('carne-horno'))[0], side);
  assert.strictEqual(optionsForDish(find('pechuga'))[0], side);

  const combinations = new Set();
  for (const dish of milanesas) {
    assert.deepEqual(optionsForDish(dish), [preparations, side]);
    for (const [preparation] of preparations.choices) {
      for (const [accompaniment] of side.choices) {
        combinations.add(resolveDishSelection(dish, { preparation, side: accompaniment }).dishName);
      }
    }
  }
  assert.equal(combinations.size, 24);
  assert.equal(isDishSelectionComplete(milanesa, { base: 'pollo' }), false);
  assert.equal(isDishSelectionComplete(milanesa, { preparation: 'napolitana', side: ['pure-papas'] }), false);
  assert.equal(isDishSelectionComplete(milanesa, { base: 'pollo', preparation: 'napolitana', side: 'pure-papas', extra: 'otro' }), false);

  const day = '2026-11-24';
  const at = toTimestamp('2026-11-23', '09:00');
  const state = createDemoState(toTimestamp(day, '09:00'));
  state.clock = at;
  const historicOrders = structuredClone(state.orders);
  const historicSends = structuredClone(state.sends);
  assert.equal(migrateCatalog(state), true);
  assert.equal(migrateCatalog(state), false);
  assert.deepEqual(state.orders, historicOrders);
  assert.deepEqual(state.sends, historicSends);
  assert.equal(state.dishes.find(dish => dish.id === 'd0').active, false);

  const formerCatalog = {
    catalogVersion: 1,
    dishes: [
      { id: 'milanesa', name: 'Milanesa', recipe: 'milanesa', active: true },
      { id: 'tarta', name: 'Tarta personalizada', active: false }
    ],
    orders: [{
      dish: 'milanesa',
      dishName: 'Milanesa de pollo a la napolitana con puré de papas',
      options: { base: 'pollo', preparation: 'napolitana', side: 'pure-papas' },
      details: 'Sin sal'
    }],
    sends: [{ body: 'Pedido histórico', signature: 'sin cambios' }]
  };
  const formerOrder = structuredClone(formerCatalog.orders[0]);
  const formerSends = structuredClone(formerCatalog.sends);
  assert.equal(migrateCatalog(formerCatalog), true);
  assert.deepEqual(formerCatalog.orders[0], {
    ...formerOrder, dish: 'milanesa-pollo', options: { preparation: 'napolitana', side: 'pure-papas' }
  });
  assert.deepEqual(formerCatalog.sends, formerSends);
  assert.equal(formerCatalog.dishes.find(dish => dish.id === 'milanesa').active, false);
  assert.equal(formerCatalog.dishes.find(dish => dish.id === 'tarta').name, 'Tarta personalizada');
  assert.equal(formerCatalog.dishes.some(dish => dish.id === 'lasana'), false);

  const old = findOrder(state, day, 'u1');
  const originalName = old.dishName;
  changeOrder(state, 'admin', { day, dish: old.dish, user: 'u1', details: 'Detalle actualizado' }, at);
  assert.equal(old.dishName, originalName);

  const stirFries = catalog.filter(dish => dish.category === 'Salteados');
  assert.equal(stirFries.length, 3);
  for (const [index, dish] of stirFries.entries()) {
    assert.deepEqual(optionsForDish(dish), []);
    changeOrder(state, 'u' + index, { day, dish: dish.id }, at);
    assert.equal(findOrder(state, day, 'u' + index).dishName, dish.name);
  }

  const napolitana = { preparation: 'napolitana' };
  const potatoes = 'Milanesa de ternera a la napolitana con papas al horno';
  const mash = 'Milanesa de ternera a la napolitana con puré de papas';
  changeOrder(state, 'u3', { day, dish: 'milanesa-ternera', options: { ...napolitana, side: 'papas-horno' }, details: 'Poca sal' }, at);
  changeOrder(state, 'u4', { day, dish: 'milanesa-ternera', options: { ...napolitana, side: 'pure-papas' } }, at);
  changeOrder(state, 'u5', { day, dish: 'milanesa-ternera', options: { ...napolitana, side: 'papas-horno' }, details: 'Sin cebolla' }, at);
  assert.equal(new Map(orderTotals(state, day)).get(potatoes), 2);
  assert.equal(new Map(orderTotals(state, day)).get(mash), 1);
  const body = previewShipment(state, day).body;
  assert.ok(body.includes(potatoes + ' — 2'));
  assert.ok(body.includes(mash + ' — 1'));
  assert.ok(body.includes('Poca sal') && body.includes('Sin cebolla'));
  console.log('✓ Catálogo de 40 platos, 24 milanesas, acompañamientos compartidos y migración histórica');
}

module.exports = { catalogChecks };
