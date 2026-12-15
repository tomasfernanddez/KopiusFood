import { currentTime, formatDeliveryDate } from './dates.js';
import { requireActor } from './employees.js';
import { employeesWithoutOrders } from './order-queries.js';
function notify(state, ids, message, at = currentTime(state), type = 'Interna') {
  [ids].flat().forEach(id => state.notices.unshift({
    id: crypto.randomUUID(),
    user: id,
    message,
    at,
    type,
    read: false
  }));
}
function sendReminder(state, day, actorId, at = currentTime(state), minutes) {
  if (actorId) requireActor(state, actorId, true);
  const waiting = employeesWithoutOrders(state, day);
  notify(state, waiting.map(employee => employee.id), 'Tu pedido del ' + formatDeliveryDate(day) + ' está pendiente.' + (minutes ? ' Faltan menos de ' + minutes + ' min para el cierre.' : ''), at, 'Recordatorio simulado');
  return waiting.length;
}
export { notify, sendReminder };
