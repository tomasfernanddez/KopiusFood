export function focusOrderControl(control, region = control) {
  control.focus({ preventScroll: true });
  region.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

export function openDishOption(region, completed) {
  const pending = [...(region?.querySelectorAll('.option-picker[data-option-set="false"]') ?? [])];
  const next = pending.find(picker => picker !== completed);
  if (!next) return false;
  next.open = true;
  focusOrderControl(next.querySelector('summary'), next);
  return true;
}
