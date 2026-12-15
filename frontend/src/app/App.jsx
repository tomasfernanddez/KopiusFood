import { Shell } from './Shell.jsx';
import { Login } from '../features/session/Login.jsx';
import { ControlContext } from './control-context.js';
import { Calendar } from '../features/calendar/Calendar.jsx';
import { Catering } from '../features/catering/Catering.jsx';
import { Shipments } from '../features/catering/Shipments.jsx';
import { Dashboard } from '../features/dashboard/Dashboard.jsx';
import { Menu } from '../features/menu/Menu.jsx';
import { Notices } from '../features/notices/Notices.jsx';
import { History } from '../features/orders/History.jsx';
import { Mine } from '../features/orders/Mine.jsx';
import { Orders } from '../features/orders/Orders.jsx';
import { Upcoming } from '../features/orders/Upcoming.jsx';
import { Settings } from '../features/settings/Settings.jsx';

const screens = {
  dashboard: Dashboard,
  orders: Orders,
  menu: Menu,
  calendar: Calendar,
  catering: Catering,
  shipments: Shipments,
  notices: Notices,
  settings: Settings,
  mine: Mine,
  upcoming: Upcoming,
  history: History
};
function App({
  state,
  ui,
  actor,
  at,
  handleClick,
  handleSubmit,
  handleControlChange,
  authScreen
}) {
  const Screen = screens[ui.page];
  return <div className="react-events" onClick={handleClick} onSubmit={handleSubmit}>
        <ControlContext.Provider value={handleControlChange}>
          {actor?.active && !authScreen.loading && !authScreen.token ? <Shell state={state} actor={actor} ui={ui}>
            <Screen state={state} actor={actor} ui={ui} at={at} />
          </Shell> : <Login {...authScreen} />}
        </ControlContext.Provider>
      </div>;
}

export { App };
