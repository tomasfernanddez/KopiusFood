import { ActionButton } from '../../components/ActionButton.jsx';
import { cap, cutoffLabel, date, longDay, monthFmt } from '../../components/format-dates.js';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { getDeliveryPlan } from '../../domain/delivery-plans.js';
function MonthCalendar({
  first,
  days,
  state,
  at,
  ui,
  symbols,
  delivery
}) {
  return <section className="panel month">
          <div className="section-head">
            <h2>{cap(date(first, monthFmt))}</h2>
            <div className="actions">
              <ActionButton action="month" data-step="-1">Mes anterior</ActionButton>
              <ActionButton action="month" data-step="1">Mes siguiente</ActionButton>
            </div>
          </div>
          <div className="calendar-grid">
            {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(v => <span key={v} className="weekday">{v}</span>)}
            {days.map(day => {
        const plan = getDeliveryPlan(state, day, at);
        const tone = plan.exception ? plan.enabled ? 'extra' : 'holiday' : plan.enabled ? plan.status === 'Cerrada' ? 'closed' : 'open' : 'off';
        const classes = (day === ui.calendarDay ? ' chosen' : '') + (day.slice(0, 7) !== ui.month ? ' other' : '') + ' ' + tone;
        return <button key={day} className={"date-cell" + classes} type="button" data-action="calendar-day" data-day={day} aria-pressed={day === ui.calendarDay} aria-label={cap(date(day, longDay)) + ', ' + plan.status + (plan.exception ? ', ' + (plan.exception.reason || 'Excepción') : '')}>
              {Number(day.slice(-2))}
              <span className="date-status" aria-hidden="true">{symbols[tone]}</span>
            </button>;
      })}
          </div>
          <div className="legend">
            {[['open', 'Abierta'], ['closed', 'Cerrada'], ['off', 'No habilitada'], ['extra', 'Extraordinaria'], ['holiday', 'Feriado o excepción']].map(([tone, label]) => <span key={tone} className="dot">
              <span className="legend-symbol" aria-hidden="true">{symbols[tone]}</span>
              {label}
            </span>)}
          </div>
          <div className="calendar-selection">
            <strong>{"Entrega · "}{cap(date(ui.calendarDay, longDay))}</strong>
            <StatusBadge>{delivery.status}</StatusBadge>
            {delivery.enabled ? <p className="order-deadline">{cutoffLabel(delivery)}</p> : null}
            {delivery.exception ? <p>{delivery.exception.reason || 'Excepción'}</p> : null}
            <div className="actions">
              <ActionButton action="exception" icon="edit">{delivery.enabled ? 'Configurar jornada' : 'Agregar jornada'}</ActionButton>
              {delivery.exception ? <ActionButton action="exception-remove" kind="danger">Quitar excepción</ActionButton> : null}
              {delivery.canReopen ? <ActionButton action="reopen" data-day={ui.calendarDay} icon="clock">Reabrir jornada</ActionButton> : null}
            </div>
          </div>
        </section>;
}
export { MonthCalendar };
