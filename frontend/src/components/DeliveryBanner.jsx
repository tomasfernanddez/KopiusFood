import { Countdown } from './Countdown.jsx';
import { StatusBadge } from './StatusBadge.jsx';
import { cutoffLabel } from './format-dates.js';

export function DeliveryBanner({ children, delivery, day, at }) {
  const open = delivery.status === 'Abierta' || delivery.status === 'Reabierta';
  const urgent = open && delivery.cutoff - at <= 30 * 60 * 1000;
  return <section className="panel dashboard-heading" aria-label="Jornada seleccionada">
    {children}
    <div className="delivery-meta">
      <StatusBadge>{delivery.status}</StatusBadge>
      {delivery.enabled && <span>{cutoffLabel(delivery)}</span>}
      {open && <span className={urgent ? 'cutoff-urgent' : 'hint'}><Countdown plan={delivery} day={day} at={at} /></span>}
    </div>
  </section>;
}
