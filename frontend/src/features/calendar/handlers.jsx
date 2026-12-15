import { trimmedField } from '../../components/form-data.js';
import { SelectField, TextField } from '../../components/form-fields.jsx';
import { date } from '../../components/format-dates.js';
import { Icon } from '../../components/Icon.jsx';
import { latestShipment } from '../../domain/catering.js';
import { addDays, currentTime, dateOf, dayOfWeek, formatLocalTime, toTimestamp } from '../../domain/dates.js';
import { getDeliveryPlan } from '../../domain/delivery-plans.js';
import { affectedOrdersForWeek, reopenDelivery, setDeliveryException, updateWeeklySchedule, validateWeeklySchedule } from '../../domain/delivery-schedule.js';
import { fail } from '../../domain/errors.js';
import { confirmedOrders } from '../../domain/order-queries.js';
function createCalendarHandlers({
  getState,
  openDialog,
  commit,
  finish,
  getUi,
  render,
  app
}) {
  function reopenForm(day) {
    const at = currentTime(getState());
    const today = dateOf(at);
    if (!getDeliveryPlan(getState(), day, at).canReopen) fail('La reapertura debe finalizar antes del día de entrega.');
    const suggested = formatLocalTime(Math.min(at + 3600000, toTimestamp(addDays(day, -1), '23:59')));
    const wasSent = latestShipment(getState(), day);
    openDialog('Reabrir jornada', <>
      <p>{"Pedidos del "}{date(day)}. Definí un nuevo cierre.</p>
      {wasSent ? <div className="callout">
        <Icon name="alert" size={18} />
        <span>Ya hay un envío simulado para esta jornada. Los cambios pueden requerir un reenvío.</span>
      </div> : null}
      <div className="form-grid">
        <TextField label="Fecha del nuevo cierre" name="date" value={suggested.slice(0, 10)} type="date" min={today} max={addDays(day, -1)} />
        <TextField label="Nueva hora límite" name="time" value={suggested.slice(11, 16)} type="time" />
      </div>
    </>, async data => {
      await commit(state => reopenDelivery(state, state.session, day, data.date, data.time));
      finish('Reabrimos la jornada.');
    }, 'Reabrir jornada');
  }
  function exceptionForm(day, remove = false) {
    const existing = getState().exceptions[day];
    const weeklyTime = getState().settings.week[dayOfWeek(day)].time || getState().settings.cutoff;
    const saveException = async data => {
      const value = remove ? null : {
        enabled: data.enabled === 'yes',
        cutoffDay: data.cutoffDay,
        time: data.time,
        reason: trimmedField(data, 'reason')
      };
      const enabled = value?.enabled ?? getState().settings.week[dayOfWeek(day)].enabled;
      const count = confirmedOrders(getState(), day).length;
      const save = async approved => {
        await commit(state => setDeliveryException(state, state.session, day, value, approved));
        finish(remove ? 'Quitamos la excepción.' : 'Guardamos la excepción.');
      };
      if (!enabled && count) {
        openDialog('¿Cancelar la jornada y sus pedidos?', <p>{"Se cancelarán "}{count}{" pedidos confirmados del "}{date(day)}. Las personas afectadas recibirán una notificación.</p>, async () => await save(true), 'Cancelar jornada', true);
      } else await save(false);
    };
    if (remove) openDialog('¿Quitar la excepción?', <p>{"El "}{date(day)}{" volverá a usar la configuración semanal."}</p>, saveException, 'Quitar excepción');else openDialog('Configurar jornada · ' + date(day), <>
        <p>{"Entrega el "}{date(day)}. El plazo de carga tiene que terminar antes del día de entrega.</p>
        <SelectField label="Servicio de catering" name="enabled" items={[['yes', 'Habilitado'], ['no', 'Deshabilitado']]} value={existing?.enabled === false ? 'no' : 'yes'} />
        <div className="form-grid">
          <TextField label="Fecha límite de carga" name="cutoffDay" value={existing?.cutoffDay || addDays(day, -1)} type="date" required={false} max={addDays(day, -1)} />
          <TextField label="Hora límite de carga" name="time" value={existing?.time} type="time" required={false} />
        </div>
        <p className="hint">{"Si dejás la hora vacía se usa el horario semanal de las "}{weeklyTime}{" hs."}</p>
        <TextField label="Motivo" name="reason" value={existing?.reason} type="text" required={false} placeholder="Feriado, evento o suspensión" />
      </>, saveException, 'Guardar excepción');
  }
  return {
    actions: {
      reopen: b => reopenForm(b.dataset.day || getUi().adminDay),
      month: b => {
        const date = new Date(getUi().month + '-01T12:00:00Z');
        date.setUTCMonth(date.getUTCMonth() + Number(b.dataset.step));
        getUi().month = date.toISOString().slice(0, 7);
        render();
        app.querySelector('[data-action=month][data-step="' + b.dataset.step + '"]')?.focus({
          preventScroll: true
        });
      },
      'calendar-day': b => {
        getUi().calendarDay = b.dataset.day;
        getUi().adminDay = getUi().calendarDay;
        getUi().month = getUi().calendarDay.slice(0, 7);
        render();
        app.querySelector('.date-cell.chosen')?.focus({
          preventScroll: true
        });
      },
      exception: () => exceptionForm(getUi().calendarDay),
      'exception-remove': () => exceptionForm(getUi().calendarDay, true)
    },
    forms: {
      'schedule-form': async data => {
        const schedule = {
          cutoff: data.cutoff,
          advance: Number(data.advance),
          week: Array.from({
            length: 7
          }, (_, day) => ({
            enabled: data['day' + day] === 'on',
            time: data['time' + day]
          }))
        };
        validateWeeklySchedule(schedule);
        const affected = affectedOrdersForWeek(getState(), schedule.week);
        const apply = async approved => {
          await commit(state => updateWeeklySchedule(state, state.session, schedule, approved));
          finish('Guardamos el calendario semanal.');
        };
        if (affected.length) {
          openDialog('¿Deshabilitar los días seleccionados?', <p>El cambio cancelará {affected.length} pedidos vigentes a partir de hoy.</p>, async () => await apply(true), 'Deshabilitar días', true);
        } else {
          await apply(false);
        }
      }
    }
  };
}
export { createCalendarHandlers };
