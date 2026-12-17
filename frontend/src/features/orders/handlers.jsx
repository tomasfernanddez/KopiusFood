import { ActionButton } from '../../components/ActionButton.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { AdminOrderFields } from './AdminOrderFields.jsx';
import { resolveDishSelection } from '../../domain/dish-selection.js';
import { cap, date, longDay, stamp } from '../../components/format-dates.js';
import { getDeliveryPlan } from '../../domain/delivery-plans.js';
import { employeeName, findEmployee } from '../../domain/employees.js';
import { fail } from '../../domain/errors.js';
import { employeesWithoutOrders, findOrder } from '../../domain/order-queries.js';
function createOrderHandlers({
  getUi,
  currentUser,
  getState,
  openDialog,
  changeEmployeeOrder,
  changeMyOrder,
  finish
}) {
  function review() {
    if (!getUi().draft.dish) fail('Elegí un plato para continuar.');
    const u = currentUser();
    const day = getUi().myDay;
    const {
      dish,
      options,
      details,
      useCurrentOptions
    } = getUi().draft;
    const old = findOrder(getState(), day, u.id);
    const item = getState().dishes.find(d => d.id === dish);
    const editing = old?.status === 'Confirmado';
    if (!item || (!item.active && old?.dish !== dish)) fail('Elegí un plato disponible.');
    const { dishName } = resolveDishSelection(item, options, editing ? old : undefined, useCurrentOptions);
    openDialog(editing ? 'Revisá los cambios' : 'Revisá tu pedido', <dl className="details-list">
        <dt>Empleado</dt>
        <dd>{employeeName(u)}</dd>
        <dt>Fecha de entrega</dt>
        <dd>{cap(date(day, longDay))}</dd>
        <dt>Plato</dt>
        <dd>{dishName}</dd>
        <dt>Detalles del pedido</dt>
        <dd>{details.trim() || 'Sin aclaraciones'}</dd>
      </dl>, async () => {
      const changed = await changeMyOrder({
        day,
        dish,
        options,
        details,
        useCurrentOptions,
        expectedDishName: dishName
      });
      finish(changed ? editing ? 'Guardamos los cambios de tu pedido.' : 'Tu pedido está confirmado.' : 'El pedido ya está actualizado.', true);
    }, editing ? 'Confirmar cambios' : 'Confirmar pedido');
  }
  function cancelOrder(day, id, administrative = false) {
    const order = findOrder(getState(), day, id);
    if (!order || order.status !== 'Confirmado') fail('No hay un pedido confirmado para cancelar.');
    openDialog('¿Cancelar el pedido?', <p>{order.name}{" · "}{order.dishName}{" · "}{date(day)}</p>, async () => {
      if (administrative) await changeEmployeeOrder({ day, user: id, cancel: true });
      else await changeMyOrder({ day, cancel: true });
      finish('Cancelamos el pedido.', true);
    }, 'Cancelar pedido', true);
  }
  function showPending() {
    const day = getUi().adminDay;
    const list = employeesWithoutOrders(getState(), day);
    openDialog('Personas sin pedido · ' + date(day), list.length ? <ul className="pending-list">
      {list.map(employee => <li key={employee.id}>
        <strong>{employeeName(employee)}</strong>
        {getDeliveryPlan(getState(), day).enabled ? <ActionButton action="order-form" kind="quiet" data-id={employee.id}>Crear pedido</ActionButton> : null}
      </li>)}
    </ul> : <EmptyState title="Todos hicieron su pedido" message="No hay personas sin pedido para esta fecha." symbol="check" />);
  }
  function orderForm(id) {
    const day = getUi().adminDay;
    const state = getState();
    const employee = id ? findEmployee(state, id) : undefined;
    if (id && !employee) fail('La cuenta no está disponible.');
    const previous = id && findOrder(state, day, id);
    const existing = previous?.status === 'Confirmado' ? previous : undefined;
    const candidates = state.users.filter(candidate => candidate.active);
    const dishes = state.dishes.filter(dish => dish.active || dish.id === existing?.dish);

    openDialog(existing ? 'Editar pedido' : 'Crear pedido', <>
      <p>Jornada del {date(day)} · {getDeliveryPlan(state, day).status}</p>
      <AdminOrderFields employee={employee} candidates={candidates} dishes={dishes} existing={existing} />
      {previous && <>
        <dl className="details-list">
          <dt>Fecha y hora de carga</dt>
          <dd>{stamp(previous.created)}</dd>
          <dt>Última modificación</dt>
          <dd>{stamp(previous.updated)}{previous.modified && <> · {previous.byName || employeeName(findEmployee(state, previous.by))}{previous.byRole === 'admin' && ' · Administración'}</>}</dd>
          {!existing && previous.details && <><dt>Aclaración del pedido anterior</dt><dd>{previous.details}</dd></>}
        </dl>
        {existing && <ActionButton action="cancel-order" kind="quiet danger-text" data-id={id}>Cancelar pedido</ActionButton>}
      </>}
    </>, async data => {
      const options = Object.fromEntries(Object.entries(data)
        .filter(([name]) => name.startsWith('option-'))
        .map(([name, value]) => [name.slice('option-'.length), value]));
      await changeEmployeeOrder({
        day,
        user: id || data.user,
        createOnly: !id,
        dish: data.dish,
        options,
        useCurrentOptions: data.useCurrentOptions === 'true',
        expectedDishName: data.expectedDishName,
        details: data.details
      });
      finish('Guardamos el pedido.');
    }, 'Guardar pedido');
  }
  return {
    actions: {
      review,
      'cancel-mine': () => cancelOrder(getUi().myDay, getState().session),
      'cancel-order': b => cancelOrder(getUi().adminDay, b.dataset.id, true),
      pending: showPending,
      'order-form': b => orderForm(b.dataset.id)
    },
    forms: {}
  };
}
export { createOrderHandlers };
