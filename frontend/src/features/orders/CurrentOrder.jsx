import { Option } from '../../components/form-fields.jsx';
import { cap, cutoffLabel, date, longDay } from '../../components/format-dates.js';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { ActionButton } from '../../components/ActionButton.jsx';
import { getDeliveryPlan } from '../../domain/delivery-plans.js';

function CurrentOrder({ day, today, delivery, onControlChange, available, state, at, currentOrder, editable, editing }) {
  return <section className="panel my-date">
    <label className="field compact">
      Fecha de entrega
      <select data-control="myDay" value={day} onChange={onControlChange}>
        {available.map(optionDay => <Option
          value={optionDay}
          key={optionDay}
          children={(optionDay === today ? 'Hoy · ' : '') + cap(date(optionDay, longDay)) +
            ' · ' + getDeliveryPlan(state, optionDay, at).status.toLocaleLowerCase('es-AR')}
        />)}
      </select>
    </label>
    <div className="delivery-meta">
      <StatusBadge>{currentOrder?.status || 'Sin pedido'}</StatusBadge>
      <span>{cutoffLabel(delivery)}</span>
    </div>
    {currentOrder && !editing && <div className="order-current">
      <h2>Pedido {currentOrder.status.toLocaleLowerCase('es-AR')}</h2>
      <strong>{currentOrder.dishName}</strong>
      {currentOrder.details && <p>{currentOrder.details}</p>}
      {editable && currentOrder.status === 'Confirmado' && <div className="actions wrap">
        <ActionButton action="edit-mine" kind="primary">Modificar pedido</ActionButton>
        <ActionButton action="cancel-mine" kind="quiet danger-text">Cancelar pedido</ActionButton>
      </div>}
    </div>}
  </section>;
}
export { CurrentOrder };
