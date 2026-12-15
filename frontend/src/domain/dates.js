const TIME_ZONE = 'America/Argentina/Buenos_Aires';
const clockFormat = new Intl.DateTimeFormat('sv-SE', {
  timeZone: TIME_ZONE,
  dateStyle: 'short',
  timeStyle: 'medium'
});
const formatLocalTime = n => clockFormat.format(new Date(n)).replace(' ', 'T');
const dateOf = n => formatLocalTime(n).slice(0, 10);
const toTimestamp = (day, time) => Date.parse(day + 'T' + time + (time.length === 5 ? ':00' : '') + '-03:00');
const addDays = (day, delta) => new Date(Date.parse(day + 'T12:00:00Z') + delta * 86400000).toISOString().slice(0, 10);
const dayOfWeek = day => new Date(day + 'T12:00:00Z').getUTCDay();
const isValidDate = day => /^\d{4}-\d\d-\d\d$/.test(day) && Number.isFinite(Date.parse(day)) && addDays(day, 0) === day;
const isValidTime = time => /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
const formatDeliveryDate = day => day.split('-').reverse().join('/');
const currentTime = state => state.clock ?? Date.now();
export { TIME_ZONE, formatLocalTime, dateOf, toTimestamp, addDays, dayOfWeek, isValidDate, isValidTime, formatDeliveryDate, currentTime };
