import { activeEmployees } from './employees.js';
const findOrder = (state, day, id) => state.orders.find(order => order.day === day && order.user === id);
const confirmedOrders = (state, day) => state.orders.filter(order => order.day === day && order.status === 'Confirmado');
function employeesWithoutOrders(state, day) {
  const ordered = new Set(confirmedOrders(state, day).map(order => order.user));
  return activeEmployees(state).filter(employee => !ordered.has(employee.id));
}
const orderRows = (state, day) => confirmedOrders(state, day).map(order => [order.name, order.dishName, order.details]).sort((a, b) => a[0].localeCompare(b[0], 'es-AR'));
function orderTotals(state, day) {
  const groups = new Map();
  for (const { dish, dishName, options } of confirmedOrders(state, day)) {
    const entries = Object.entries(options ?? {}).sort(([a], [b]) => a.localeCompare(b));
    // Legacy names may contain a complete recipe even when there are no stored option IDs.
    const key = JSON.stringify([dish, entries.length ? entries : dishName]);
    const group = groups.get(key) ?? [dishName, 0];
    group[1]++;
    groups.set(key, group);
  }
  return [...groups.values()].sort(([nameA, qtyA], [nameB, qtyB]) =>
    qtyB - qtyA || nameA.localeCompare(nameB, 'es-AR')
  );
}

const formatOrderList = list => list.map(row => row.filter(Boolean).join(' — ')).join('\n');
const orderSignature = list => JSON.stringify(list);
export { findOrder, confirmedOrders, employeesWithoutOrders, orderRows, orderTotals, formatOrderList, orderSignature };
