import { groupByCategory, optionsForDish } from '../../domain/catalog.js';
import { isDishSelectionComplete, needsOriginalSelection } from '../../domain/dish-selection.js';
import { EmptyState } from '../../components/EmptyState.jsx';
import { OrderDetails, ReviewOrder } from './OrderDetails.jsx';
import { DishPicker } from './DishPicker.jsx';
import { CurrentOrder } from './CurrentOrder.jsx';
import { ControlContext } from '../../app/control-context.js';
import { CategoryPicker } from '../../components/CategoryPicker.jsx';
import { Icon } from '../../components/Icon.jsx';
import { PageHeading } from '../../components/PageHeading.jsx';
import { dateOf } from '../../domain/dates.js';
import { getDeliveryPlan, listDeliveryDates } from '../../domain/delivery-plans.js';
import { findOrder } from '../../domain/order-queries.js';
import { useContext } from 'react';

function Mine({ state, actor, ui, at }) {
  const onControlChange = useContext(ControlContext);
  const available = listDeliveryDates(state, at);
  const day = ui.myDay;
  if (!available.length) return <>
    <PageHeading title="Mi pedido" />
    <EmptyState title="Sin fechas de entrega habilitadas" message="Volvé a consultar cuando se publique una nueva jornada." />
  </>;

  const delivery = getDeliveryPlan(state, day, at);
  const currentOrder = findOrder(state, day, actor.id);
  const confirmed = currentOrder?.status === 'Confirmado';
  const closed = delivery.status === 'Cerrada';
  const editable = delivery.enabled && (actor.role === 'admin' || !closed);
  const editing = editable && confirmed && ui.editingOrder;
  const dishes = state.dishes.filter(dish => dish.active || confirmed && dish.id === currentOrder.dish);
  const categories = groupByCategory(dishes.filter(dish => dish.active)).map(([category]) => category);
  const category = categories.includes(ui.category) ? ui.category : '';
  const filtered = category ? dishes.filter(dish => dish.category === category) : dishes;
  const selected = dishes.find(dish => dish.id === ui.draft.dish);
  const originalOrder = editing && needsOriginalSelection(selected, currentOrder) ? currentOrder : null;
  const keepOriginal = Boolean(originalOrder && !ui.draft.useCurrentOptions);
  const missing = selected ? optionsForDish(selected).filter(({ id, choices }) =>
    !choices.some(([value]) => ui.draft.options[id] === value)).map(({ label }) => label) : [];

  return <>
    <PageHeading title="Mi pedido" />
    <CurrentOrder day={day} today={dateOf(at)} delivery={delivery} onControlChange={onControlChange} available={available}
      state={state} at={at} currentOrder={currentOrder} editable={editable} editing={editing} />
    {closed && <div className="callout">
      <Icon name="alert" size={19} />
      <span>La hora límite ya pasó.{editable ? ' Como administrador, todavía podés editar el pedido.' : ''}</span>
    </div>}
    {editable && (!confirmed || editing) && <div className="order-editor" key={day}>
      <div className="menu-head">
        <h2 id="order-menu" tabIndex="-1">Menú disponible</h2>
      </div>
      <CategoryPicker categories={categories} selected={category} custom={state.menuCategories} />
      <DishPicker dishes={filtered} draft={ui.draft} originalOrder={originalOrder} onControlChange={onControlChange} editable={editable} />
      <OrderDetails draft={ui.draft} onControlChange={onControlChange} />
      <ReviewOrder canReview={keepOriginal || isDishSelectionComplete(selected, ui.draft.options)} missing={missing} selected={selected} editing={editing} />
    </div>}
  </>;
}
export { Mine };
