import { sendShipment } from './catering.js';
import { addDays, currentTime, dateOf, formatDeliveryDate } from './dates.js';
import { getDeliveryPlan } from './delivery-plans.js';
import { activeAdminIds } from './employees.js';
import { notify, sendReminder } from './notifications.js';
import { confirmedOrders } from './order-queries.js';
function processDeadlines(state, at = currentTime(state)) {
  const since = state.checked;
  state.checked = at;
  if (at <= since) return at < since;
  let changed = false;
  const today = dateOf(at);
  const first = dateOf(since);
  const candidates = new Set([...Object.keys(state.reopened), ...Object.keys(state.exceptions)]);
  for (let day = addDays(first, 1); day <= addDays(today, 2); day = addDays(day, 1)) candidates.add(day);
  for (const day of [...candidates].sort()) {
    const p = getDeliveryPlan(state, day, at);
    if (!p.enabled) continue;
    for (const minutes of state.settings.reminders) {
      const threshold = p.cutoff - minutes * 60000;
      const key = day + '/' + p.cutoff + '/' + minutes;
      if (threshold > since && threshold <= at && at < p.cutoff && !state.jobs[key]) {
        state.jobs[key] = true;
        changed = true;
        const total = sendReminder(state, day, null, at, minutes);
        notify(state, activeAdminIds(state), 'Cierre en menos de ' + minutes + ' min para el ' + formatDeliveryDate(day) + '. Pendientes: ' + total + '.', at);
      }
    }
    if (p.cutoff > since && p.cutoff <= at && closeJourney(state, day, p, at)) changed = true;
  }
  return changed;
}
function reconcileDeadline(state, day, previous, at = currentTime(state)) {
  const next = getDeliveryPlan(state, day, at);
  if (day < dateOf(at) || next.status !== 'Cerrada' || previous.status === 'Cerrada' && previous.cutoff === next.cutoff) return;
  closeJourney(state, day, next, at);
}
function closeJourney(state, day, plan, at) {
  const key = 'cierre/' + day + '/' + plan.cutoff;
  if (state.jobs[key]) return false;
  state.jobs[key] = true;
  notify(state, activeAdminIds(state), 'Cierre automático de pedidos para el ' + formatDeliveryDate(day) + '. Pedidos confirmados: ' + confirmedOrders(state, day).length + '.', at);
  if (state.catering.auto) sendShipment(state, day, null, 'Automático', at);
  return true;
}
export { processDeadlines, reconcileDeadline };
