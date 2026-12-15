import { ControlContext } from '../app/control-context.js';
import { useContext } from 'react';

function DateField({
  value,
  id,
  label = 'Fecha de entrega',
  required = true
}) {
  const onControlChange = useContext(ControlContext);
  return <label className="field compact">
      {label}
      <input type="date" data-control={id} value={value} onChange={onControlChange} required={required} />
    </label>;
}

export { DateField };
