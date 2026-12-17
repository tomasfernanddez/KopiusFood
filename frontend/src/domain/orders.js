import { resolveDishSelection } from './dish-selection.js';
import { shipmentStatus } from './catering.js';
import { addDays, currentTime, dateOf, formatDeliveryDate, isValidDate } from './dates.js';
import { getDeliveryPlan } from './delivery-plans.js';
import { activeAdminIds, employeeName, findEmployee, requireActor } from './employees.js';
import { fail } from './errors.js';
import { notify } from './notifications.js';
import { findOrder } from './order-queries.js';
function changeOrder(state, actorId, form, at = currentTime(state)) {
  const operator = requireActor(state, actorId);
  const {
    day,
    dish,
    cancel
  } = form;
  const id = form.user || operator.id;
  const target = findEmployee(state, id);
  if (!isValidDate(day) || !target || id !== operator.id && operator.role !== 'admin') fail('No tenés acceso a ese pedido.');
  const old = findOrder(state, day, id);
  const p = getDeliveryPlan(state, day, at);
  if (!p.enabled && !cancel) fail('La jornada no está habilitada.');
  const inWindow = day >= dateOf(at) && day <= addDays(dateOf(at), state.settings.advance);
  if (operator.role !== 'admin' && p.status !== 'Reabierta' && (p.status !== 'Abierta' || !inWindow)) fail('Ya no podés cambiar pedidos para esta fecha.');
  const wasConfirmed = old?.status === 'Confirmado';
  if (cancel) {
    if (!wasConfirmed) fail('No hay un pedido confirmado para cancelar.');
    old.status = 'Cancelado';
  } else {
    const item = state.dishes.find(d => d.id === dish);
    const details = String(form.details ?? '').trim();
    const keep = wasConfirmed && old.dish === dish;
    if (!target.active && !wasConfirmed) fail('La cuenta está inactiva.');
    if (!item || !item.active && !keep) fail('Elegí un plato disponible.');
    if (details.length > 250) fail('Los detalles admiten hasta 250 caracteres.');
    const { options, dishName, sameSelection } = resolveDishSelection(item, form.options, keep ? old : undefined, form.useCurrentOptions === true);
    if (typeof form.expectedDishName === 'string' && form.expectedDishName !== dishName) {
      fail('Las opciones del plato cambiaron. Volvé a revisar el pedido.');
    }
    if (sameSelection && details === old.details) return false;
    const values = {
      day,
      user: id,
      name: old?.name || employeeName(target),
      dish,
      options,
      dishName,
      details,
      status: 'Confirmado',
      created: wasConfirmed ? old.created : at
    };
    if (old) Object.assign(old, values);else state.orders.push({
      id: crypto.randomUUID(),
      ...values
    });
  }
  Object.assign(findOrder(state, day, id), {
    updated: at,
    by: operator.id,
    byName: employeeName(operator),
    byRole: operator.role,
    modified: Boolean(wasConfirmed || old?.modified)
  });
  const action = cancel ? 'cancelado' : wasConfirmed ? 'modificado' : 'confirmado';
  notify(state, id, 'Pedido del ' + formatDeliveryDate(day) + ' ' + action + (operator.role === 'admin' && operator.id !== id ? ' por Administración.' : '.'), at);
  if (shipmentStatus(state, day) === 'Desactualizado') notify(state, activeAdminIds(state), 'El listado del ' + formatDeliveryDate(day) + ' cambió después del envío y requiere reenvío.', at);
  return true;
}
export { changeOrder };
