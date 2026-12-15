import { EmailPreview } from './EmailPreview.jsx';
import { ActionButton } from '../../components/ActionButton.jsx';
import { Icon } from '../../components/Icon.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { shipmentStatus } from '../../domain/catering.js';
function ShipmentPanel({
  message,
  state,
  ui
}) {
  return <section className="panel config">
          <div className="section-head">
            <div>
              <h2>Envío al catering</h2>
              <p>{message.count}{" pedidos confirmados de la jornada"}</p>
            </div>
            <StatusBadge>{shipmentStatus(state, ui.adminDay)}</StatusBadge>
          </div>
          <div className="callout">
            <Icon name="mail" size={18} />
            <span>Envío simulado. Se registra en el historial local.</span>
          </div>
          <EmailPreview message={message} />
          <div className="actions wrap">
            <ActionButton action="text-preview" icon="export">Vista previa del texto</ActionButton>
            <ActionButton action="xlsx" icon="export">Descargar Excel</ActionButton>
            <ActionButton action="send" kind="primary" icon="mail">{shipmentStatus(state, ui.adminDay) === 'Desactualizado' ? 'Reenviar al catering' : 'Enviar al catering'}</ActionButton>
          </div>
        </section>;
}
export { ShipmentPanel };
