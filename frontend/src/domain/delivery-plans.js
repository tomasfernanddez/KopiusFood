import { addDays, currentTime, dateOf, dayOfWeek, formatLocalTime, toTimestamp } from './dates.js';
function getDeliveryPlan(state, day, at = currentTime(state)) {
  const exception = state.exceptions[day];
  const weekly = state.settings.week[dayOfWeek(day)];
  const enabled = exception?.enabled ?? weekly?.enabled ?? false;
  const time = exception?.time || weekly?.time || state.settings.cutoff;
  const reopen = state.reopened[day];
  const cutoffDay = reopen ? dateOf(reopen) : exception?.cutoffDay || addDays(day, -1);
  const cutoff = reopen || toTimestamp(cutoffDay, time);
  const status = !enabled ? 'No habilitada' : at >= cutoff ? 'Cerrada' : reopen ? 'Reabierta' : 'Abierta';
  return {
    id: day,
    day,
    enabled,
    exception,
    cutoff,
    cutoffDay,
    time: reopen ? formatLocalTime(reopen).slice(11, 16) : time,
    status,
    canReopen: status === 'Cerrada' && at < toTimestamp(addDays(day, -1), '23:59')
  };
}
function listDeliveryDates(state, at = currentTime(state)) {
  const today = dateOf(at);
  const upcoming = Array.from({
    length: state.settings.advance + 1
  }, (_, i) => addDays(today, i)).filter(day => getDeliveryPlan(state, day, at).enabled);
  const reopened = Object.keys(state.reopened).filter(day => day < today && getDeliveryPlan(state, day, at).status === 'Reabierta');
  return [...upcoming, ...reopened.sort()];
}
function personalOrderBlock(state, plan, at) {
  if (!plan.enabled) return 'La jornada no está habilitada.';
  if (at >= plan.cutoff) return 'La hora límite ya pasó.';
  const today = dateOf(at);
  if (plan.status !== 'Reabierta' && (plan.day < today || plan.day > addDays(today, state.settings.advance))) {
    return 'Ya no podés cambiar pedidos para esta fecha.';
  }
  return null;
}

function listPersonalOrderDates(state, user, at = currentTime(state), selected) {
  const today = dateOf(at);
  const last = addDays(today, state.settings.advance);
  const relevant = [selected, ...Object.keys(state.exceptions), ...state.orders.filter(order => order.user === user).map(order => order.day)];
  return [...new Set([...listDeliveryDates(state, at), ...relevant.filter(day => day && day >= today && day <= last)])].sort();
}
export { getDeliveryPlan, listDeliveryDates, listPersonalOrderDates, personalOrderBlock };
