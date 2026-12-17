import { navLabel } from '../../app/navigation.js';
import { ShipmentPanel } from './ShipmentPanel.jsx';
import { CateringForm } from './CateringForm.jsx';
import { DateField } from '../../components/DateField.jsx';
import { PageHeading } from '../../components/PageHeading.jsx';
import { previewShipment } from '../../domain/catering.js';

function Catering({ state, ui }) {
  const day = ui.adminDay;
  return <>
    <PageHeading title={navLabel('catering')} actions={<DateField value={day} id="adminDay" />} />
    <div className="catering-layout">
      <ShipmentPanel message={previewShipment(state, day)} state={state} day={day} />
      <CateringForm catering={state.catering} />
    </div>
  </>;
}

export { Catering };
