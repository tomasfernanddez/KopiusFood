import { ActionButton } from '../../components/ActionButton.jsx';
import { TextField } from '../../components/form-fields.jsx';
import { date } from '../../components/format-dates.js';
import { currentTime, dateOf, formatLocalTime, isValidDate, isValidTime, toTimestamp } from '../../domain/dates.js';
import { processDeadlines } from '../../domain/deadlines.js';
import { getDeliveryPlan } from '../../domain/delivery-plans.js';
import { requireActor } from '../../domain/employees.js';
import { fail } from '../../domain/errors.js';
export function createClockHandlers({
  getState,
  getUi,
  openDialog,
  commit,
  loadDraft,
  finish
}) {
  function clockModal() {
    const simulatedDay = dateOf(currentTime(getState()));
    const time = formatLocalTime(currentTime(getState())).slice(11, 16);
    const plan = getDeliveryPlan(getState(), getUi().adminDay);
    openDialog('Simular el paso del tiempo', <>
      <p>El reloj de prueba aplica a toda la app y queda guardado. Adelantalo para ejecutar recordatorios, cierres y envíos pendientes.</p>
      <div className="form-grid">
        <TextField label="Fecha simulada" name="day" value={simulatedDay} type="date" />
        <TextField label="Hora de Argentina" name="time" value={time} type="time" />
      </div>
      {plan.enabled ? <p className="hint">{"Entrega del "}{date(getUi().adminDay)}{" · límite el "}{date(plan.cutoffDay)}{" a las "}{plan.time}{" hs."}</p> : null}
      <div className="actions wrap">
        <ActionButton action="set-clock" data-minutes="15">Avanzar 15 min</ActionButton>
        <ActionButton action="set-clock" data-close="1">Pasar el cierre</ActionButton>
        <ActionButton action="set-clock" data-real="1">Volver a hora real</ActionButton>
      </div>
    </>, async data => {
      if (!isValidDate(data.day) || !isValidTime(data.time)) fail('Revisá la fecha y la hora.');
      await setClock(toTimestamp(data.day, data.time));
    }, 'Aplicar hora simulada');
  }
  async function setClock(at) {
    await commit(state => {
      requireActor(state, state.session, true);
      state.clock = at;
      processDeadlines(state, currentTime(state));
    });
    getUi().myDay = '';
    loadDraft();
    finish(at === null ? 'Restauramos la hora real.' : 'Actualizamos el reloj de demostración.');
  }
  return {
    actions: {
      clock: clockModal,
      'set-clock': async b => {
        requireActor(getState(), getState().session, true);
        const p = getDeliveryPlan(getState(), getUi().adminDay);
        if (b.dataset.close && (!p.enabled || p.cutoff <= currentTime(getState()))) fail('Seleccioná una jornada habilitada que todavía esté abierta.');
        await setClock(b.dataset.real ? null : b.dataset.close ? p.cutoff + 60000 : currentTime(getState()) + Number(b.dataset.minutes) * 60000);
      }
    },
    forms: {}
  };
}
