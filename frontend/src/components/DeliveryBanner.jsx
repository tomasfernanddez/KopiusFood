import { Countdown } from './Countdown.jsx';
import { Icon } from './Icon.jsx';
import { StatusBadge } from './StatusBadge.jsx';
import { cutoffLabel } from './format-dates.js';

export function DeliveryBanner({ title, label, delivery, day, at, personal = false }) {
  return (
    <section className={personal ? 'day-banner personal' : 'day-banner'}>
      <div className="banner-text">
        <span className="banner-label"><Icon name="calendar" size={16} />{' '}{label}</span>
        <h2>{title}</h2>
        <div className="banner-meta">
          <StatusBadge>{delivery.status}</StatusBadge>
          <span><Icon name="clock" size={16} />{' '}{delivery.enabled ? cutoffLabel(delivery) : 'Sin servicio'}</span>
          {personal
            ? <Countdown plan={delivery} day={day} at={at} />
            : <span><Countdown plan={delivery} day={day} at={at} /></span>}
        </div>
      </div>
      <div className="banner-art"><Icon name="menu" size={155} /></div>
    </section>
  );
}
