import { DeliveryBanner } from '../../components/DeliveryBanner.jsx';
import { DeliveryActions } from './DeliveryActions.jsx';
import { OrderDistribution } from './OrderDistribution.jsx';
import { DateField } from '../../components/DateField.jsx';
import { PageHeading } from '../../components/PageHeading.jsx';
import { getDeliveryPlan } from '../../domain/delivery-plans.js';
import { confirmedOrders, employeesWithoutOrders, orderTotals } from '../../domain/order-queries.js';

function Dashboard({ state, ui, at }) {
  const day = ui.adminDay;
  const delivery = getDeliveryPlan(state, day, at);
  const orders = confirmedOrders(state, day).length;
  const waiting = employeesWithoutOrders(state, day).length;
  return <>
    <PageHeading title="Dashboard" />
    <DeliveryBanner day={day} delivery={delivery} at={at}>
      <DateField value={day} id="adminDay" />
    </DeliveryBanner>
    <section className="panel dashboard-summary">
      <h2>{orders} {orders === 1 ? 'pedido confirmado' : 'pedidos confirmados'} · {waiting} {waiting === 1 ? 'persona sin pedido' : 'personas sin pedido'}</h2>
      <DeliveryActions state={state} day={day} delivery={delivery} waiting={waiting} />
    </section>
    <OrderDistribution stats={orderTotals(state, day)} />
  </>;
}

export { Dashboard };
