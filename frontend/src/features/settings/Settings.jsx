import { ActionButton } from '../../components/ActionButton.jsx';
import { stamp } from '../../components/format-dates.js';
import { PageHeading } from '../../components/PageHeading.jsx';
import { currentTime } from '../../domain/dates.js';
function Settings({
  state
}) {
  return <>
      <PageHeading title="Configuración" subtitle="Administrá el reloj de demostración." />
      <div className="settings-grid">
        <section className="panel config">
          <h2>Reloj de demostración</h2>
          <p>{"Zona horaria de Buenos Aires. Hora actual de la app · "}{stamp(currentTime(state))}</p>
          <div className="actions"><ActionButton action="clock" icon="clock" kind="primary">Simular tiempo</ActionButton></div>
        </section>
        
      </div>
    </>;
}
export { Settings };
