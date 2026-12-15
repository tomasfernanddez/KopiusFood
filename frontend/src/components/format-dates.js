import { TIME_ZONE, toTimestamp } from '../domain/dates.js';

const cap = value => value.charAt(0).toUpperCase() + value.slice(1);
const dayNames = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const dtf = options => new Intl.DateTimeFormat('es-AR', {
  timeZone: TIME_ZONE,
  ...options
});
const longDay = dtf({
  weekday: 'long',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric'
});
const shortDay = dtf({
  day: '2-digit',
  month: '2-digit',
  year: 'numeric'
});
const fmtStamp = dtf({
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23'
});
const monthFmt = dtf({
  month: 'long',
  year: 'numeric'
});
const date = (day, fmt = shortDay) => fmt.format(toTimestamp(day, '12:00'));
const stamp = n => n == null ? '—' : fmtStamp.format(n) + ' hs';
const cutoffLabel = p => 'Límite de carga: ' + date(p.cutoffDay) + ' a las ' + p.time + ' hs';

export { cap, dayNames, longDay, monthFmt, date, stamp, cutoffLabel };
