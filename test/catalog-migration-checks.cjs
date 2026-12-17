const assert = require('node:assert/strict');
const { openDatabase } = require('../backend/database.cjs');
const { createWorkspace } = require('../backend/workspace.cjs');
const { createDemoState, createInitialState } = require('../frontend/src/domain/demo-state.js');
const { catalogVersion, migrateCatalog } = require('../frontend/src/domain/catalog.js');
const { toTimestamp } = require('../frontend/src/domain/dates.js');
const { changeOrder } = require('../frontend/src/domain/orders.js');
const { shipmentStatus } = require('../frontend/src/domain/catering.js');
const { orderRows, orderSignature } = require('../frontend/src/domain/order-queries.js');

function catalogMigrationChecks() {
  const day = '2026-11-24';
  const at = toTimestamp('2026-11-23', '09:00');
  const state = createDemoState(toTimestamp(day, '09:00'));
  state.clock = at;
  state.catalogVersion = 2;
  const wrapIds = ['verduras-queso', 'pollo-salteado', 'vacio-desmenuzado', 'atun', 'pollo-vegetales']
    .map(suffix => 'sandwich-' + suffix);
  const legacyWraps = wrapIds.map((id, index) => ({
    id, name: 'Variante anterior ' + index, category: 'Sándwiches', tags: 'Etiqueta existente', active: true
  }));
  const custom = { id: 'a499b600-6d20-42c2-b2d0-cbca5f7c2460', name: 'Plato personalizado', description: 'De administración', category: 'Otra', active: true };
  state.dishes = [
    { id: 'tarta', name: 'Tarta individual con ensalada incluida', category: 'Tartas y empanadas', recipe: 'tarta', active: true },
    { id: 'empanadas', name: 'Empanadas', category: 'Tartas y empanadas', recipe: 'empanadas', active: true },
    { id: 'pechuga', name: 'Pechuga grillada', category: 'Carnes y pollo', recipe: 'conAcompanamiento', active: false },
    custom,
    ...legacyWraps
  ];
  state.orders = [
    { ...state.orders[0], user: 'u1', day, dish: 'tarta', dishName: 'Tarta individual de calabaza con ensalada incluida', options: { filling: 'calabaza' }, status: 'Confirmado' },
    { ...state.orders[1], user: 'u2', day: '2026-11-19', dish: 'empanadas', dishName: 'Empanadas de carne (3 unidades)', options: { filling: 'carne' }, status: 'Confirmado' },
    ...legacyWraps.map((dish, index) => ({
      ...state.orders[index + 2], day: index % 2 ? day : '2026-11-19',
      dish: dish.id, dishName: dish.name, options: {}, status: 'Confirmado'
    }))
  ];
  state.sends = [day, '2026-11-19'].map(delivery => ({
    day: delivery, status: 'Enviado (simulado)', body: 'Listado archivado', signature: orderSignature(orderRows(state, delivery))
  }));
  const original = structuredClone(state);

  assert.equal(migrateCatalog(state), true);
  assert.equal(state.catalogVersion, catalogVersion);
  const migratedById = new Map(state.dishes.map(dish => [dish.id, dish]));
  assert.equal(state.dishes.length, migratedById.size);
  assert.deepEqual(state.orders, original.orders);
  assert.deepEqual(state.sends, original.sends);
  for (const send of original.sends) assert.equal(shipmentStatus(state, send.day), send.status);
  assert.deepEqual(migratedById.get(custom.id), custom);
  assert.equal(migratedById.get('pechuga').name, 'Pechuga grillé');
  assert.equal(migratedById.get('pechuga').active, false);
  for (const wrap of legacyWraps) {
    assert.equal(migratedById.get(wrap.id).category, 'Wraps');
    assert.equal(migratedById.get(wrap.id).tags, wrap.tags);
  }
  for (const [id, category] of [['tarta', 'Tartas'], ['empanadas', 'Empanadas']]) {
    const dish = migratedById.get(id);
    assert.equal(dish.category, category);
    assert.equal(dish.active, false);
    assert.equal(dish.archived, true);
  }
  const snapshot = structuredClone(state);
  assert.equal(migrateCatalog(state), false);
  assert.deepEqual(state, snapshot);
  assert.throws(() => changeOrder(state, 'u3', { day, dish: 'tarta', options: { filling: 'calabaza' } }, at), /Elegí un plato disponible/);
  assert.equal(changeOrder(state, 'u1', { day, dish: 'tarta', options: { filling: 'calabaza' }, details: 'Pedido ajustado' }, at), true);
  assert.equal(state.orders[0].dishName, original.orders[0].dishName);

  const db = openDatabase(':memory:');
  try {
    createWorkspace(db, { initialState: original });
    const read = () => db.prepare('SELECT version, state FROM workspace WHERE id = 1').get();
    const persisted = read();
    const data = JSON.parse(persisted.state);
    assert.equal(persisted.version, 1);
    assert.equal(data.catalogVersion, catalogVersion);
    assert.deepEqual(data.orders, original.orders);
    assert.deepEqual(data.sends, original.sends);
    assert.deepEqual(data.dishes, snapshot.dishes);
    createWorkspace(db, { initialState: original });
    assert.deepEqual(read(), persisted);
  } finally {
    db.close();
  }
  const v3 = createInitialState(at);
  v3.catalogVersion = 3;
  v3.clock = toTimestamp('2030-01-01', '08:00');
  v3.checked = v3.clock;
  const expected = v3.dishes.filter(dish => ['pastel', 'tortilla'].includes(dish.id));
  expected.forEach(dish => { dish.category = 'Caseros'; });
  expected[0].description = 'Descripción administrada';
  const installed = openDatabase(':memory:');
  try {
    createWorkspace(installed, { initialState: v3, now: () => at });
    const saved = JSON.parse(installed.prepare('SELECT state FROM workspace WHERE id = 1').get().state);
    assert.equal(Object.hasOwn(saved, 'clock'), false);
    assert.equal(saved.checked, at);
    assert.equal(saved.settings.zone, v3.settings.zone);
    for (const dish of expected) {
      assert.deepEqual(saved.dishes.find(item => item.id === dish.id), { ...dish, category: 'Tortillas y Pasteles' });
    }
  } finally {
    installed.close();
  }
  console.log('✓ La migración V3 renombra la categoría sin reiniciar platos y descarta el reloj persistido');
  console.log('✓ El catálogo V2 se actualiza una vez en SQLite y conserva referencias, historial y pedidos futuros');
}

module.exports = { catalogMigrationChecks };
