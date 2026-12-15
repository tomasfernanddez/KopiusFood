import { ActionButton } from '../../components/ActionButton.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { cap, cutoffLabel, date, longDay } from '../../components/format-dates.js';
import { Icon } from '../../components/Icon.jsx';
import { PageHeading } from '../../components/PageHeading.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { dateOf } from '../../domain/dates.js';
import { getDeliveryPlan, listDeliveryDates } from '../../domain/delivery-plans.js';
import { findOrder } from '../../domain/order-queries.js';
function Upcoming({
  state,
  actor,
  ui,
  at
}) {
  const today = dateOf(at);
  const dates = listDeliveryDates(state, at).filter(day => day > today);
  return <>
      <PageHeading title="Próximos pedidos" subtitle="Elegí una fecha habilitada y reservá tu almuerzo con anticipación." />
      {dates.length ? <div className="upcoming-list">
        {dates.map(day => {
        const p = getDeliveryPlan(state, day, at);
        const order = findOrder(state, day, actor.id);
        return <article key={day} className="panel upcoming-row">
          <span className="stat-icon blue"><Icon name="calendar" size={19} /></span>
          <div>
            <h2>{cap(date(day, longDay))}</h2>
            <p>{cutoffLabel(p)}{order?.status === 'Confirmado' ? ' · ' + order.dishName : ''}</p>
          </div>
          <StatusBadge>{p.status === 'Cerrada' ? 'Cerrada' : order?.status || 'Sin pedido'}</StatusBadge>
          <ActionButton action="select-day" data-day={day}>{order?.status === 'Confirmado' || p.status === 'Cerrada' ? 'Ver jornada' : 'Elegir plato'}</ActionButton>
        </article>;
      })}
      </div> : <section className="panel"><EmptyState title="Sin próximas fechas habilitadas" message="Las próximas jornadas aparecen al habilitarlas en el calendario." symbol="calendar" /></section>}
    </>;
}
export { Upcoming };
