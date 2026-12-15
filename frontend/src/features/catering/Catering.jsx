import { ShipmentPanel } from './ShipmentPanel.jsx';
import { CateringForm } from './CateringForm.jsx';
import { DateField } from '../../components/DateField.jsx';
import { PageHeading } from '../../components/PageHeading.jsx';
import { previewShipment } from '../../domain/catering.js';
function Catering({
  state,
  actor,
  ui
}) {
  const catering = state.catering;
  const message = previewShipment(state, ui.adminDay);
  return <>
      <PageHeading title="Configuración del catering" subtitle="Prepará el listado y gestioná los envíos simulados." actions={<DateField value={ui.adminDay} id="adminDay" />} />
      <div className="settings-grid">
        <CateringForm catering={catering} />
        <ShipmentPanel message={message} state={state} ui={ui} />
      </div>
    </>;
}
export { Catering };
