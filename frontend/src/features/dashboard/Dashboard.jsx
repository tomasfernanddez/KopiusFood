import { DeliveryBanner } from '../../components/DeliveryBanner.jsx';
import { DeliveryActions } from './DeliveryActions.jsx';
import { OrderDistribution } from './OrderDistribution.jsx';
import { OrderMetrics } from './OrderMetrics.jsx';
import { DateField } from '../../components/DateField.jsx';
import { cap, date, longDay } from '../../components/format-dates.js';
import { PageHeading } from '../../components/PageHeading.jsx';
import { getDeliveryPlan } from '../../domain/delivery-plans.js';
import { activeEmployees } from '../../domain/employees.js';
import { orderTotals, employeesWithoutOrders, orderRows } from '../../domain/order-queries.js';
function Dashboard({
  state,
  actor,
  ui,
  at
}) {
  const day = ui.adminDay;
  const delivery = getDeliveryPlan(state, day, at);
  const list = orderRows(state, day);
  const stats = orderTotals(state, day);
  const employees = activeEmployees(state).length;
  const waiting = employeesWithoutOrders(state, day).length;
  const ordered = employees - waiting;
  const percent = employees ? Math.round(ordered / employees * 100) : 0;
  const group = [['Empleados activos', employees, 'users', 'blue', 'Cuentas de empleados habilitadas'], ['Con pedido confirmado', ordered, 'check', 'green', percent + '% de los empleados activos'], ['Pendientes', waiting, 'clock', 'amber', 'Empleados sin pedido vigente'], ['Platos solicitados', list.length, 'menu', 'violet', 'Pedidos vigentes de la jornada']];
  return <>
      <PageHeading title="Dashboard" subtitle="Consultá y gestioná los pedidos de almuerzo de tu equipo." actions={<DateField value={day} id="adminDay" />} />
      <DeliveryBanner title={cap(date(day, longDay))} label="DÍA DE ENTREGA" delivery={delivery} day={day} at={at} />
      <OrderMetrics group={group} />
      <div className="dashboard-bottom">
        <OrderDistribution list={list} stats={stats} />
        <DeliveryActions state={state} day={day} delivery={delivery} />
      </div>
    </>;
}
export { Dashboard };
