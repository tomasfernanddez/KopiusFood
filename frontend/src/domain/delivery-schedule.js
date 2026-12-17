import { addDays, currentTime, dateOf, dayOfWeek, formatDeliveryDate, isValidDate, isValidTime, toTimestamp } from './dates.js';
import { reconcileDeadline } from './deadlines.js';
import { getDeliveryPlan } from './delivery-plans.js';
import { requireActor } from './employees.js';
import { fail } from './errors.js';
import { notify } from './notifications.js';
import { confirmedOrders } from './order-queries.js';
import { changeOrder } from './orders.js';
function reopenDelivery(state, id, day, date, time, at = currentTime(state)) {
  requireActor(state, id, true);
  const cutoff = isValidDate(date) && isValidTime(time) && toTimestamp(date, time);
  if (!cutoff || date >= day || !getDeliveryPlan(state, day, at).canReopen || cutoff <= at) fail('Elegí una fecha y hora futuras, anteriores al día de entrega.');
  state.reopened[day] = cutoff;
  notify(state, state.users.filter(employee => employee.active).map(employee => employee.id), 'Se reabrió la jornada del ' + formatDeliveryDate(day) + ' hasta el ' + formatDeliveryDate(date) + ' a las ' + time + ' hs.', at);
}
function setDeliveryException(state, id, day, value, approved = false, at = currentTime(state)) {
  requireActor(state, id, true);
  if (!isValidDate(day) || value?.time && !isValidTime(value.time)) fail('Revisá la fecha y la hora.');
  if (value?.cutoffDay && (!isValidDate(value.cutoffDay) || value.cutoffDay >= day)) fail('La fecha límite debe ser anterior al día de entrega.');
  const previous = getDeliveryPlan(state, day, at);
  const enabled = value?.enabled ?? state.settings.week[dayOfWeek(day)]?.enabled;
  const orders = confirmedOrders(state, day);
  if (!enabled && orders.length && !approved) fail('Confirmá la cancelación de los pedidos de esa fecha.');
  if (value) state.exceptions[day] = value;else delete state.exceptions[day];
  delete state.reopened[day];
  if (!enabled) {
    orders.forEach(order => changeOrder(state, id, {
      day,
      user: order.user,
      cancel: true
    }, at, { administrative: true }));
    notify(state, state.users.filter(employee => employee.active).map(employee => employee.id), 'Se canceló la jornada del ' + formatDeliveryDate(day) + '.', at);
  }
  reconcileDeadline(state, day, previous, at);
}
function affectedOrdersForWeek(state, week, at = currentTime(state)) {
  const today = dateOf(at);
  return state.orders.filter(({
    day,
    status
  }) => day >= today && status === 'Confirmado' && !state.exceptions[day] && getDeliveryPlan(state, day, at).enabled && !week[dayOfWeek(day)].enabled);
}
function validateWeeklySchedule({
  cutoff,
  advance,
  week
}) {
  const validAdvance = Number.isInteger(advance) && advance >= 1 && advance <= 365;
  const validWeek = week.every(({
    time
  }) => !time || isValidTime(time));
  if (!isValidTime(cutoff) || !validAdvance || !validWeek) {
    fail('Revisá el horario y la anticipación.');
  }
}
function updateWeeklySchedule(state, actorId, schedule, approved = false) {
  requireActor(state, actorId, true);
  validateWeeklySchedule(schedule);
  const at = currentTime(state);
  const affectedOrders = affectedOrdersForWeek(state, schedule.week, at);
  if (affectedOrders.length && !approved) {
    fail('Confirmá la cancelación de los pedidos de las fechas afectadas.');
  }
  const today = dateOf(at);
  const horizon = Math.max(schedule.advance, state.settings.advance);
  const previousPlans = Array.from({
    length: horizon + 1
  }, (_, offset) => {
    const day = addDays(today, offset);
    return getDeliveryPlan(state, day, at);
  });
  Object.assign(state.settings, schedule);
  const datesToCancel = new Set(affectedOrders.map(({
    day
  }) => day));
  for (const day of datesToCancel) setDeliveryException(state, actorId, day, null, true, at);
  for (const previous of previousPlans) reconcileDeadline(state, previous.day, previous, at);
}
export { affectedOrdersForWeek, reopenDelivery, setDeliveryException, updateWeeklySchedule, validateWeeklySchedule };
