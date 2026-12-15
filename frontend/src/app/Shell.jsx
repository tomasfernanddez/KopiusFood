import { navLabel, navigation, personalPages } from './navigation.js';
import { ActionButton } from '../components/ActionButton.jsx';
import { Brand } from '../components/Brand.jsx';
import { Icon } from '../components/Icon.jsx';
import { ThemeToggle } from '../components/ThemeToggle.jsx';
import { employeeName } from '../domain/employees.js';
function Shell({
  state: s,
  actor,
  ui,
  children
}) {
  const admin = actor.role === 'admin';
  const unread = s.notices.filter(n => n.user === actor.id && !n.read).length;
  const links = subset => subset.map(([key, label, glyph]) => <button key={key} type="button" data-action="nav" data-page={key} className={"nav-link" + (ui.page === key ? ' selected' : '')} aria-current={ui.page === key ? "page" : undefined}>
      <Icon name={glyph} size={19} />
      <span>{label}</span>
      {key === 'notices' && unread ? <span className="unread">{unread}</span> : null}
    </button>);
  return <div className={"layout" + (ui.mobile ? ' mobile-open' : '')} id="layout">
      <a className="skip-link" href="#main" data-action="skip" tabIndex={ui.mobile ? -1 : 0}>Saltar al contenido principal</a>
      <button className="scrim" type="button" data-action="mobile" tabIndex="-1" aria-hidden="true"></button>
      <aside className="sidebar" id="navigation">
        <div className="sidebar-top">
          <div className="brand"><Brand /></div>
          <button className="icon-btn drawer-close" type="button" data-action="mobile" aria-label="Cerrar navegación"><Icon name="close" /></button>
        </div>
        <nav aria-label="Navegación principal">
          {admin ? <>
            <p className="nav-label">ADMINISTRACIÓN</p>
            {links(navigation.filter(([page]) => !personalPages.has(page) || page === 'notices'))}
          </> : null}
          <p className="nav-label">{admin ? 'MI ESPACIO' : 'PEDIDOS'}</p>
          {links(navigation.filter(([page]) => personalPages.has(page) && page !== 'notices'))}
          {admin ? null : links(navigation.filter(([page]) => page === 'notices'))}
        </nav>
        <div className="sidebar-foot">
          <span className="avatar">{initials(actor)}</span>
          <span>
            <strong>{employeeName(actor)}</strong>
            <small>{admin ? 'Administrador' : 'Empleado'}</small>
          </span>
          <button className="icon-btn" data-action="logout" title="Cerrar sesión" aria-label="Cerrar sesión"><Icon name="logout" size={18} /></button>
        </div>
      </aside>
      <div className="main-shell" inert={ui.mobile ? "" : undefined}>
        <header className="topbar">
          <div className="topbar-title">
            <button className="icon-btn hamburger" data-action="mobile" aria-label="Abrir navegación" aria-controls="navigation" aria-expanded={ui.mobile}><Icon name="nav" /></button>
            <span>{navLabel(ui.page)}</span>
          </div>
          <div className="topbar-right">
            {s.clock !== null ? <span className="mode">Reloj simulado</span> : null}
            {admin ? <ActionButton action="clock" icon="clock" kind="quiet">Simular tiempo</ActionButton> : null}
            <ThemeToggle />
            <button className="icon-btn notice-button" data-action="nav" data-page="notices" title="Notificaciones" aria-label={"Notificaciones" + (unread ? ', ' + unread + ' sin leer' : '')}>
              <Icon name="bell" />
              {unread ? <i></i> : null}
            </button>
            <span className="avatar top-avatar" aria-hidden="true">{initials(actor)}</span>
          </div>
        </header>
        <main id="main" tabIndex="-1">{children}</main>
      </div>
    </div>;
}
const initials = user => (user.first[0] || '') + (user.last[0] || '');
export { Shell };
