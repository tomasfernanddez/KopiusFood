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
export { getDeliveryPlan, listDeliveryDates };
