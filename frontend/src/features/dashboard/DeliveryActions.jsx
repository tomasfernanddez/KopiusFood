import { navLabel } from '../../app/navigation.js';
import { ActionButton } from '../../components/ActionButton.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { shipmentStatus } from '../../domain/catering.js';

function DeliveryActions({ state, day, delivery, waiting }) {
  const shipping = shipmentStatus(state, day);
  const open = delivery.status === 'Abierta' || delivery.status === 'Reabierta';
  const stale = shipping === 'Desactualizado';
  const review = stale || delivery.status === 'Cerrada' && ['Pendiente de envío', 'Error de simulación'].includes(shipping);
  const pending = open && waiting > 0;
  return <>
    {delivery.enabled && <div><StatusBadge>{shipping}</StatusBadge></div>}
    <div className="actions wrap">
      {review ? <ActionButton action="send" data-day={day} kind="primary" icon="mail">
        {stale ? 'Revisar cambios y reenviar' : 'Revisar envío'}
      </ActionButton> : null}
      {pending && <ActionButton action="pending" kind={review ? 'secondary' : 'primary'} icon="users">Ver personas sin pedido</ActionButton>}
      <ActionButton action="nav" data-page="orders" icon="bag">Gestionar pedidos</ActionButton>
      <ActionButton action="nav" data-page="catering" icon="export">{navLabel('catering')}</ActionButton>
      {pending && <ActionButton action="remind" icon="bell">Recordar a pendientes</ActionButton>}
      {delivery.canReopen && <ActionButton action="reopen" icon="clock">Reabrir jornada</ActionButton>}
    </div>
  </>;
}

export { DeliveryActions };
