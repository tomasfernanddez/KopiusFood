import { ActionButton } from '../../components/ActionButton.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { shipmentStatus } from '../../domain/catering.js';

function ShipmentPanel({ message, state, day }) {
  const status = shipmentStatus(state, day);
  return <section className="panel config shipment-panel">
    <div className="section-head">
      <div>
        <h2>Envío simulado</h2>
        <p>{message.count} {message.count === 1 ? 'pedido confirmado' : 'pedidos confirmados'}</p>
      </div>
      <StatusBadge>{status}</StatusBadge>
    </div>
    <dl className="mail-meta">
      <dt>Destinatarios</dt>
      <dd>{message.recipients.join(', ') || 'Sin destinatarios configurados'}</dd>
    </dl>
    <div className="actions wrap">
      <ActionButton action="send" data-day={day} kind="primary" icon="mail">
        {status === 'Desactualizado' ? 'Revisar y simular reenvío' : 'Revisar y simular envío'}
      </ActionButton>
      <ActionButton action="text-preview">Ver listado</ActionButton>
      <ActionButton action="xlsx" icon="export">Descargar Excel</ActionButton>
      <ActionButton action="nav" data-page="shipments">Historial de envíos</ActionButton>
    </div>
  </section>;
}

export { ShipmentPanel };
