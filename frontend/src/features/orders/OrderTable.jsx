import { ControlContext } from '../../app/control-context.js';
import { ActionButton } from '../../components/ActionButton.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { Option } from '../../components/form-fields.jsx';
import { date, stamp } from '../../components/format-dates.js';
import { normalize } from '../../components/normalize-search.js';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { dateOf } from '../../domain/dates.js';
import { employeeName, findEmployee } from '../../domain/employees.js';
import { useContext } from 'react';
function Filters({
  ui,
  dishes,
  own
}) {
  const onControlChange = useContext(ControlContext);
  return <div className="filter-row">
      {own ? <label className="field compact">
        Fecha del pedido
        <input type="date" data-control="historyDay" value={ui.historyDay} onChange={onControlChange} />
      </label> : <label className="field compact">
        Buscar empleado
        <input type="search" data-control="search" placeholder="Nombre o apellido" defaultValue={ui.search} />
      </label>}
      <label className="field compact">
        Plato
        <select data-control="filterDish" value={ui.filterDish} onChange={onControlChange}>
          <Option value="" children="Todos los platos" key={''} />
          {dishes.map(dish => <Option value={dish} children={dish} key={dish} />)}
        </select>
      </label>
      <label className="field compact">
        Estado
        <select data-control="filterStatus" value={ui.filterStatus} onChange={onControlChange}>
          <Option value="" children="Todos los estados" key={''} />
          {['Confirmado', 'Cancelado'].map(v => <Option value={v} children={v} key={v} />)}
        </select>
      </label>
      <label className="field compact">
        Ordenar
        <select data-control="sort" value={ui.sort} onChange={onControlChange}>{(own ? [['recent', 'Fecha más reciente'], ['old', 'Fecha más antigua'], ['dish', 'Plato de A a Z'], ['status', 'Estado de A a Z']] : [['recent', 'Carga más reciente'], ['old', 'Carga más antigua'], ['name', 'Empleado de A a Z'], ['dish', 'Plato de A a Z'], ['status', 'Estado de A a Z']]).map(([v, l]) => <Option value={v} children={l} key={v} />)}</select>
      </label>
    </div>;
}
function OrderTable({
  state: s,
  actor: u,
  ui,
  at,
  own = false
}) {
  const today = dateOf(at);
  const scope = s.orders.filter(order => own ? order.user === u.id : order.day === ui.adminDay);
  const list = scope.filter(order => (!ui.filterDish || order.dishName === ui.filterDish) && (!ui.filterStatus || order.status === ui.filterStatus) && (own ? !ui.historyDay || order.day === ui.historyDay : normalize(order.name).includes(normalize(ui.search))));
  const compare = (a, b) => own ? a.day.localeCompare(b.day) : a.created - b.created;
  const keys = {
    name: 'name',
    dish: 'dishName',
    status: 'status'
  };
  list.sort((a, b) => keys[ui.sort] ? a[keys[ui.sort]].localeCompare(b[keys[ui.sort]], 'es-AR') : ui.sort === 'old' ? compare(a, b) : compare(b, a));
  return <>
      <Filters ui={ui} dishes={[...new Set(scope.map(order => order.dishName))].sort((a, b) => a.localeCompare(b, 'es-AR'))} own={own} />
      {list.length ? <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>{own ? 'Fecha' : 'Empleado'}</th>
              <th>Plato</th>
              <th>Detalles del pedido</th>
              <th>{own ? 'Confirmación' : 'Fecha y hora de carga'}</th>
              {!own ? <th>Última modificación</th> : null}
              <th>Estado</th>
              {!own ? <th>Acciones</th> : null}
            </tr>
          </thead>
          <tbody>
            {list.map(order => <tr key={order.id}>
              <td>
                <strong>{own ? date(order.day) : order.name}</strong>
                {own && order.day > today ? <small className="future">Pedido futuro</small> : null}
              </td>
              <td>{order.dishName}</td>
              <td>{order.details || '—'}</td>
              <td>{stamp(order.created)}</td>
              {!own ? <td>
                {stamp(order.updated)}
                {order.modified ? <small>{order.byName || employeeName(findEmployee(s, order.by))}{order.byRole === 'admin' ? ' · Administración' : ''}</small> : null}
              </td> : null}
              <td><StatusBadge>{order.status}</StatusBadge></td>
              {!own ? <td>
                <div className="row-actions">
                  <ActionButton action="order-form" kind="quiet" data-id={order.user}>Editar</ActionButton>
                  {order.status === 'Confirmado' ? <ActionButton action="cancel-order" kind="quiet danger-text" data-id={order.user}>Cancelar</ActionButton> : null}
                </div>
              </td> : null}
            </tr>)}
          </tbody>
        </table>
      </div> : <EmptyState title="Sin pedidos para mostrar" message="Probá con otra fecha o ajustá los filtros." symbol="bag" />}
    </>;
}
export { OrderTable };
