import { Option } from '../../components/form-fields.jsx';
import { cap, date, longDay } from '../../components/format-dates.js';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { getDeliveryPlan } from '../../domain/delivery-plans.js';
function CurrentOrder({
  day,
  onControlChange,
  available,
  state,
  at,
  currentOrder
}) {
  return <section className="panel my-date">
        <label className="field compact">
          Fecha de entrega
          <select data-control="myDay" value={day} onChange={onControlChange}>{available.length ? available.map(dish => <Option value={dish} children={cap(date(dish, longDay)) + (getDeliveryPlan(state, dish, at).status === 'Cerrada' ? ' · cerrada' : '')} key={dish} />) : <Option value={day} children="Sin fechas disponibles" key={day} />}</select>
        </label>
        <div>
          <span className="label">ESTADO DEL PEDIDO</span>
          <div><StatusBadge>{currentOrder?.status || 'Sin pedido'}</StatusBadge></div>
        </div>
        {currentOrder?.status === 'Confirmado' ? <div className="order-current">
          <strong>{currentOrder.dishName}</strong>
          {currentOrder.details ? <small>{currentOrder.details}</small> : null}
        </div> : null}
      </section>;
}
export { CurrentOrder };
