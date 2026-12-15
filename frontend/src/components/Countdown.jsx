function remaining(plan, at) {
  if (!plan.enabled) return 'Fuera del calendario';
  const minutes = Math.ceil((plan.cutoff - at) / 60000);
  if (minutes <= 0) return 'Cierre alcanzado';
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  if (days) return 'Faltan ' + days + ' d ' + hours % 24 + ' h';
  if (hours) return 'Faltan ' + hours + ' h ' + minutes % 60 + ' min';
  return 'Faltan ' + minutes + ' min';
}
const Countdown = ({
  plan,
  day,
  at
}) => <span data-countdown={day}>{remaining(plan, at)}</span>;

export { Countdown };
