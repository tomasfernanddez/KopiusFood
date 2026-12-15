import { ActionButton } from '../../components/ActionButton.jsx';
import { DateField } from '../../components/DateField.jsx';
import { cutoffLabel } from '../../components/format-dates.js';
import { PageHeading } from '../../components/PageHeading.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { shipmentStatus } from '../../domain/catering.js';
import { getDeliveryPlan } from '../../domain/delivery-plans.js';
import { orderTotals, employeesWithoutOrders } from '../../domain/order-queries.js';
import { OrderTable } from './OrderTable.jsx';
function Orders({
  state,
  actor,
  ui,
  at
}) {
  const delivery = getDeliveryPlan(state, ui.adminDay, at);
  const waiting = employeesWithoutOrders(state, ui.adminDay);
  const totals = orderTotals(state, ui.adminDay);
  return <>
      <PageHeading title="Gestión de pedidos" subtitle="Consultá y actualizá los almuerzos de cada jornada." actions={<DateField value={ui.adminDay} id="adminDay" />} />
      <div className="toolbar">
        <StatusBadge>{delivery.status}</StatusBadge>
        <StatusBadge>{shipmentStatus(state, ui.adminDay)}</StatusBadge>
        <div className="actions">
          {delivery.enabled ? <span className="order-deadline">{cutoffLabel(delivery)}</span> : null}
          {delivery.canReopen ? <ActionButton action="reopen" icon="clock">Reabrir jornada</ActionButton> : null}
          <ActionButton action="pending" icon="users">{'Ver pendientes (' + waiting.length + ')'}</ActionButton>
          <ActionButton action="order-form" kind="primary" icon="plus" disabled={!delivery.enabled}>Crear pedido</ActionButton>
        </div>
      </div>
      <section className="panel table-panel"><OrderTable state={state} actor={actor} ui={ui} at={at} /></section>
      <section className="panel summary">
        <div className="section-head">
          <div>
            <h2>Resumen de cantidades</h2>
            <p>{totals.reduce((count, [, qty]) => count + qty, 0)}{" pedidos confirmados"}</p>
          </div>
          <ActionButton action="nav" data-page="catering" icon="export">Exportar y enviar</ActionButton>
        </div>
        {totals.length ? <div className="summary-items">
          {totals.map(([d, n]) => <span key={d}>
            <strong>{n}</strong>
            {d}
          </span>)}
        </div> : null}
      </section>
    </>;
}
export { Orders };
