import { groupByCategory } from '../../domain/catalog.js';
import { isDishSelectionComplete } from '../../domain/dish-selection.js';
import { DeliveryBanner } from '../../components/DeliveryBanner.jsx';
import { OrderDetails } from './OrderDetails.jsx';
import { DishPicker } from './DishPicker.jsx';
import { CurrentOrder } from './CurrentOrder.jsx';
import { ControlContext } from '../../app/control-context.js';
import { CategoryPicker } from '../../components/CategoryPicker.jsx';
import { cap, date, longDay } from '../../components/format-dates.js';
import { Icon } from '../../components/Icon.jsx';
import { PageHeading } from '../../components/PageHeading.jsx';
import { dateOf } from '../../domain/dates.js';
import { getDeliveryPlan, listDeliveryDates } from '../../domain/delivery-plans.js';
import { findOrder } from '../../domain/order-queries.js';
import { useContext } from 'react';
function Mine({
  state,
  actor,
  ui,
  at
}) {
  const onControlChange = useContext(ControlContext);
  const available = listDeliveryDates(state, at);
  const day = ui.myDay;
  const today = dateOf(at);
  const delivery = getDeliveryPlan(state, day, at);
  const currentOrder = findOrder(state, day, actor.id);
  const editable = delivery.enabled && (actor.role === 'admin' || ['Abierta', 'Reabierta'].includes(delivery.status));
  const dishes = state.dishes.filter(dish => dish.active || currentOrder?.status === 'Confirmado' && dish.id === currentOrder.dish);
  const categories = groupByCategory(dishes).map(([category]) => category);
  const category = categories.includes(ui.category) ? ui.category : '';
  const filtered = category ? dishes.filter(dish => dish.category === category) : dishes;
  const complete = isDishSelectionComplete(dishes.find(dish => dish.id === ui.draft.dish), ui.draft.options);
  return <>
      <PageHeading title={'Hola, ' + actor.first} subtitle="Elegí tu almuerzo y consultá tus pedidos." />
      <DeliveryBanner title="Mi pedido" label={'HOY · ' + cap(date(today, longDay))} delivery={delivery} day={day} at={at} personal />
      <CurrentOrder day={day} onControlChange={onControlChange} available={available} state={state} at={at} currentOrder={currentOrder} />
      {!editable ? <div className="callout">
        <Icon name="alert" size={19} />
        <span>{delivery.enabled ? 'La jornada cerró. Podés consultar tu pedido desde Mi historial.' : 'No hay servicio de catering para esta fecha.'}</span>
      </div> : null}
      <div className="menu-head">
        <div>
          <h2>Menú disponible</h2>
          <p>Seleccioná un plato para esta fecha.</p>
        </div>
      </div>
      <CategoryPicker categories={categories} selected={category} />
      <DishPicker dishes={filtered} draft={ui.draft} onControlChange={onControlChange} editable={editable} />
      {editable ? <OrderDetails canReview={complete} draft={ui.draft} onControlChange={onControlChange} hasOrder={currentOrder?.status === 'Confirmado'} /> : null}
    </>;
}
export { Mine };
