import { currentTime, formatDeliveryDate, isValidDate } from './dates.js';
import { activeAdminIds, employeeName, requireActor } from './employees.js';
import { fail } from './errors.js';
import { notify } from './notifications.js';
import { orderTotals, formatOrderList, orderRows, orderSignature } from './order-queries.js';
const latestShipment = (state, day) => state.sends.find(e => e.day === day && e.status !== 'Error de simulación');
function shipmentStatus(state, day) {
  const entry = latestShipment(state, day);
  if (entry && entry.signature !== orderSignature(orderRows(state, day))) return 'Desactualizado';
  return state.sends.find(e => e.day === day)?.status || 'Pendiente de envío';
}
const parseRecipients = text => String(text).split(/[\s,;]+/).filter(Boolean);
const isValidEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
function previewShipment(state, day) {
  const list = orderRows(state, day);
  const c = state.catering;
  const body = [c.intro, 'Kopius · ' + formatDeliveryDate(day), formatOrderList(list) || 'Sin pedidos confirmados.', ['Resumen de cantidades', ...orderTotals(state, day).map(([dish, qty]) => dish + ' — ' + qty), 'Total de pedidos: ' + list.length].join('\n'), c.signature].filter(Boolean).join('\n\n');
  return {
    recipients: parseRecipients(c.to),
    subject: c.subject.replaceAll('{fecha}', formatDeliveryDate(day)),
    body,
    count: list.length,
    signature: orderSignature(list)
  };
}
function sendShipment(state, day, actorId, type = 'Manual', at = currentTime(state)) {
  const auto = type === 'Automático';
  const operator = auto ? null : requireActor(state, actorId, true);
  if (!isValidDate(day)) fail('Elegí una fecha válida.');
  const message = previewShipment(state, day);
  const previous = latestShipment(state, day);
  if (auto && state.sends.some(e => e.day === day && e.signature === message.signature && e.status !== 'Error de simulación')) return false;
  const invalid = !message.recipients.length || message.recipients.some(value => !isValidEmail(value)) || !message.subject.trim();
  const status = invalid ? 'Error de simulación' : previous ? 'Reenviado (simulado)' : 'Enviado (simulado)';
  const entry = {
    id: crypto.randomUUID(),
    ...message,
    day,
    at,
    type,
    status,
    by: operator ? employeeName(operator) : 'Sistema',
    byId: operator?.id || null
  };
  state.sends.unshift(entry);
  notify(state, activeAdminIds(state), invalid ? 'Error de configuración del correo para el ' + formatDeliveryDate(day) + '.' : status + ' · pedidos del ' + formatDeliveryDate(day) + '.', at);
  return entry;
}
export { latestShipment, shipmentStatus, parseRecipients, isValidEmail, previewShipment, sendShipment };
