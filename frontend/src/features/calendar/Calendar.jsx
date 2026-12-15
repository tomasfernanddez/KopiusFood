import { WeeklyScheduleForm } from './WeeklyScheduleForm.jsx';
import { MonthCalendar } from './MonthCalendar.jsx';
import { PageHeading } from '../../components/PageHeading.jsx';
import { addDays, dayOfWeek } from '../../domain/dates.js';
import { getDeliveryPlan } from '../../domain/delivery-plans.js';
function Calendar({
  state,
  actor,
  ui,
  at
}) {
  const first = ui.month + '-01';
  const start = addDays(first, -((dayOfWeek(first) + 6) % 7));
  const days = Array.from({
    length: 42
  }, (_, i) => addDays(start, i));
  const delivery = getDeliveryPlan(state, ui.calendarDay, at);
  const symbols = {
    open: '✓',
    closed: '×',
    off: '−',
    extra: '+',
    holiday: '!'
  };
  return <>
      <PageHeading title="Calendario y horarios" subtitle="Configurá los días de entrega y sus fechas límite de carga." />
      <div className="settings-grid">
        <MonthCalendar first={first} days={days} state={state} at={at} ui={ui} symbols={symbols} delivery={delivery} />
        <WeeklyScheduleForm settings={state.settings} />
      </div>
    </>;
}
export { Calendar };
