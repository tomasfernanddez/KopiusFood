import { ActionButton } from '../../components/ActionButton.jsx';
import { DateField } from '../../components/DateField.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { stamp } from '../../components/format-dates.js';
import { Icon } from '../../components/Icon.jsx';
import { PageHeading } from '../../components/PageHeading.jsx';
function Notices({
  state,
  actor,
  ui
}) {
  const list = state.notices.filter(n => n.user === actor.id);
  return <>
      <PageHeading title="Notificaciones y recordatorios" subtitle="Consultá las novedades de tus jornadas de almuerzo." actions={<ActionButton action="read-notices" icon="check" disabled={!list.some(n => !n.read)}>Marcar como leídas</ActionButton>} />
      <div className={actor.role === "admin" ? "settings-grid notices-grid" : undefined}>
        <section className="panel config">
          <h2>Notificaciones internas</h2>
          {list.length ? <ul className="notifications">
            {list.map(n => <li key={n.id} className={!n.read ? 'new' : ''}>
              <span className="stat-icon blue"><Icon name="bell" size={17} /></span>
              <div>
                <strong>{n.message}</strong>
                <small>{stamp(n.at)}{" · "}{n.type}</small>
              </div>
            </li>)}
          </ul> : <EmptyState title="Estás al día" message="Acá vas a ver las novedades de tus pedidos." symbol="bell" />}
        </section>
        {actor.role === 'admin' ? <section className="panel config">
          <h2>Recordatorios simulados</h2>
          <form id="reminder-form">
            <label className="field">
              Minutos antes del cierre
              <input name="minutes" defaultValue={state.settings.reminders.join(', ')} placeholder="60, 15" />
              <small>Separá los valores con comas.</small>
            </label>
            <button className="btn primary">Guardar recordatorios</button>
          </form>
          <div className="notice-manual">
            <DateField value={ui.adminDay} id="adminDay" />
            <ActionButton action="remind" icon="bell">Recordar a pendientes</ActionButton>
          </div>
        </section> : null}
      </div>
    </>;
}
export { Notices };
