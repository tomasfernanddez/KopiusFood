import { ActionButton } from '../../components/ActionButton.jsx';
import { DateField } from '../../components/DateField.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { date, stamp } from '../../components/format-dates.js';
import { PageHeading } from '../../components/PageHeading.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { latestShipment, shipmentStatus } from '../../domain/catering.js';
function Shipments({
  state,
  actor,
  ui
}) {
  const sends = state.sends.map((e, i) => ({
    e,
    i
  })).filter(({
    e
  }) => !ui.sendDay || e.day === ui.sendDay);
  return <>
      <PageHeading title="Historial de envíos" subtitle="Consultá los listados simulados y el contenido original de cada envío." />
      <section className="panel table-panel">
        <div className="filter-row">
          <DateField value={ui.sendDay} id="sendDay" label="Filtrar por fecha" required={false} />
          <ActionButton action="clear-send">Ver todos</ActionButton>
        </div>
        {sends.length ? <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Fecha de pedidos</th>
                <th>Fecha y hora del envío</th>
                <th>Destinatarios</th>
                <th>Pedidos</th>
                <th>Tipo</th>
                <th>Estado</th>
                <th>Responsable</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {sends.map(({
              e,
              i
            }) => <tr key={e.id ?? i}>
                <td>
                  <strong>{date(e.day)}</strong>
                </td>
                <td>{stamp(e.at)}</td>
                <td>{e.recipients.join(', ')}</td>
                <td>{e.count}</td>
                <td>{e.type}</td>
                <td><StatusBadge>{latestShipment(state, e.day) === e && shipmentStatus(state, e.day) === 'Desactualizado' ? 'Desactualizado' : e.status}</StatusBadge></td>
                <td>{e.by}</td>
                <td>
                  <div className="row-actions">
                    <ActionButton action="sent-preview" kind="quiet" data-id={e.id || i}>Ver correo</ActionButton>
                    {latestShipment(state, e.day) === e && shipmentStatus(state, e.day) === 'Desactualizado' ? <ActionButton action="send" kind="quiet" data-day={e.day}>Reenviar</ActionButton> : null}
                  </div>
                </td>
              </tr>)}
            </tbody>
          </table>
        </div> : <EmptyState title="Sin envíos para mostrar" message="Los envíos simulados aparecerán en esta sección." symbol="mail" />}
      </section>
    </>;
}
export { Shipments };
