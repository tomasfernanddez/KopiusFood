import { ActionButton } from '../../components/ActionButton.jsx';
import { Icon } from '../../components/Icon.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { shipmentStatus } from '../../domain/catering.js';
function DeliveryActions({
  state,
  day,
  delivery
}) {
  return <section className="panel quick">
          <div className="section-head">
            <div>
              <h2>Gestión de la jornada</h2>
              <p>Envío al catering y acciones rápidas</p>
            </div>
          </div>
          <div className="send-state">
            <Icon name="mail" />
            <div>
              <strong>{state.catering.provider}</strong>
              <StatusBadge>{shipmentStatus(state, day)}</StatusBadge>
            </div>
          </div>
          <ActionButton action="nav" icon="bag" data-page="orders">Gestionar pedidos</ActionButton>
          <ActionButton action="nav" icon="export" data-page="catering">Exportar y enviar</ActionButton>
          <ActionButton action="remind" icon="bell">Recordar a pendientes</ActionButton>
          {delivery.canReopen ? <ActionButton action="reopen" icon="clock">Reabrir jornada</ActionButton> : null}
        </section>;
}
export { DeliveryActions };
