import { useId } from 'react';
import { optionsForDish } from '../../domain/catalog.js';
import { focusOrderControl, openDishOption } from './focus-order-control.js';

function OptionPicker({ id, label, choices, selected, onChange, group }) {
  const selectedLabel = choices.find(([value]) => value === selected)?.[1];

  function revealChoices(event) {
    const picker = event.currentTarget;
    if (picker.open) focusOrderControl(picker.querySelector('summary'), picker);
  }

  function choose(event) {
    const picker = event.currentTarget.closest('.option-picker');
    const region = picker.closest('.dish-options');
    onChange(event);
    picker.open = false;
    if (!openDishOption(region, picker)) {
      focusOrderControl(picker.querySelector('summary'), picker);
    }
  }

  return (
    <details
      className="option-picker"
      name={group}
      data-option-picker={id}
      data-option-set={Boolean(selectedLabel)}
      onToggle={revealChoices}
    >
      <summary>{label}: {selectedLabel ?? 'Elegí una opción'}</summary>
      {selectedLabel && <input type="hidden" name={'option-' + id} value={selected} />}
      <div className="option-choices" role="group" aria-label={label}>
        {choices.map(([value, text]) => (
          <button
            key={value}
            type="button"
            data-dish-option={id}
            value={value}
            aria-pressed={selected === value}
            onClick={choose}
          >
            {text}
          </button>
        ))}
      </div>
    </details>
  );
}

export function DishOptions({ dish, options, onChange, disabled = false, fieldsetRef }) {
  const group = useId();
  const fields = optionsForDish(dish);
  if (!fields.length) return null;

  return (
    <fieldset className="dish-options" disabled={disabled} ref={fieldsetRef}>
      <legend className="sr-only">Opciones del plato</legend>
      {fields.map(field => (
        <OptionPicker key={field.id} {...field} selected={options[field.id]} onChange={onChange} group={group} />
      ))}
    </fieldset>
  );
}
