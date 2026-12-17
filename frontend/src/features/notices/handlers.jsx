import { trimmedField } from '../../components/form-data.js';
import { date } from '../../components/format-dates.js';
import { getDeliveryPlan } from '../../domain/delivery-plans.js';
import { requireActor } from '../../domain/employees.js';
import { fail } from '../../domain/errors.js';
import { sendReminder } from '../../domain/notifications.js';
import { employeesWithoutOrders } from '../../domain/order-queries.js';
function createNoticeHandlers({
  getUi,
  getState,
  notifyUser,
  openDialog,
  commit,
  readMyNotices,
  finish
}) {
  return {
    actions: {
      remind: () => {
        const day = getUi().adminDay;
        const total = employeesWithoutOrders(getState(), day).length;
        if (!['Abierta', 'Reabierta'].includes(getDeliveryPlan(getState(), day).status)) fail('Los recordatorios se envían para jornadas abiertas.');
        if (!total) {
          notifyUser('No hay personas sin pedido para esta fecha.');
          return;
        }
        openDialog('¿Enviar un recordatorio?', <p>{"Se registrará una notificación interna simulada para "}{total}{total === 1 ? ' persona sin pedido del ' : ' personas sin pedido del '}{date(day)}.</p>, async () => {
          const count = await commit(state => {
            if (!['Abierta', 'Reabierta'].includes(getDeliveryPlan(state, day).status)) fail('La jornada ya está cerrada.');
            return sendReminder(state, day, state.session);
          });
          finish('Registramos ' + count + (count === 1 ? ' recordatorio simulado.' : ' recordatorios simulados.'));
        }, 'Enviar recordatorio');
      },
      'read-notices': async () => {
        await readMyNotices();
        finish('Marcamos las notificaciones como leídas.');
      }
    },
    forms: {
      'reminder-form': async data => {
        const raw = trimmedField(data, 'minutes');
        const minutes = raw ? raw.split(',').map(v => Number(v.trim())) : [];
        if (minutes.some(m => !Number.isInteger(m) || m < 1 || m > 1440)) fail('Ingresá minutos enteros de 1 a 1440 separados por comas.');
        await commit(state => {
          requireActor(state, state.session, true);
          state.settings.reminders = [...new Set(minutes)].sort((a, b) => b - a);
        });
        finish('Guardamos los recordatorios.');
      }
    }
  };
}
export { createNoticeHandlers };
