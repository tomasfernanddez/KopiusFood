import { groupByCategory } from '../../domain/catalog.js';
import { useContext, useLayoutEffect, useRef, useState } from 'react';
import { DialogSubmitContext } from '../../components/dialog-submit-context.js';
import { Field, TextAreaField } from '../../components/form-fields.jsx';
import { isDishSelectionComplete, resolveDishSelection } from '../../domain/dish-selection.js';
import { employeeName } from '../../domain/employees.js';
import { DishOptions } from './DishOptions.jsx';
import { openDishOption } from './focus-order-control.js';

export function AdminOrderFields({ employee, candidates, dishes, existing }) {
  const setCanSubmit = useContext(DialogSubmitContext);
  const [employeeId, setEmployeeId] = useState(employee?.id ?? '');
  const [dishId, setDishId] = useState(existing?.dish ?? '');
  const [options, setOptions] = useState(existing?.options ?? {});
  const optionsRegion = useRef(null);
  const revealOptions = useRef(false);
  const dish = dishes.find(item => item.id === dishId);
  const complete = isDishSelectionComplete(dish, options);
  const canSubmit = Boolean(employeeId && complete);

  useLayoutEffect(() => {
    setCanSubmit(canSubmit);
  }, [setCanSubmit, canSubmit]);

  useLayoutEffect(() => {
    if (!revealOptions.current) return;
    revealOptions.current = false;
    openDishOption(optionsRegion.current);
  }, [dishId]);

  return (
    <>
      {employee ? <p><strong>{employeeName(employee)}</strong></p> : (
        <Field label="Empleado">
          <select name="user" value={employeeId} onChange={event => setEmployeeId(event.target.value)} required>
            <option value="">Elegí una cuenta</option>
            {candidates.map(candidate => <option value={candidate.id} key={candidate.id}>{employeeName(candidate)}</option>)}
          </select>
        </Field>
      )}
      <Field label="Plato">
        <select
          name="dish"
          value={dishId}
          onChange={event => {
            const nextId = event.target.value;
            revealOptions.current = true;
            setDishId(nextId);
            setOptions(nextId === existing?.dish ? existing.options ?? {} : {});
          }}
          required
        >
          <option value="">Elegí un plato</option>
          {groupByCategory(dishes).map(([category, group]) => (
            <optgroup key={category} label={category}>
              {group.map(item => (
                <option value={item.id} key={item.id}>
                  {item.active ? item.name : (existing?.dishName ?? item.name)}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </Field>
      <DishOptions dish={dish} options={options} fieldsetRef={optionsRegion} onChange={event => {
        const { dishOption } = event.currentTarget.dataset;
        const { value } = event.currentTarget;
        setOptions(current => ({ ...current, [dishOption]: value }));
      }} />
      {complete && (
        <p className="hint">
          <strong>Plato seleccionado:</strong> {resolveDishSelection(dish, options, existing).dishName}
        </p>
      )}
      <TextAreaField label="Detalles del pedido" name="details" value={existing?.details ?? ''} maxLength={250} />
    </>
  );
}
