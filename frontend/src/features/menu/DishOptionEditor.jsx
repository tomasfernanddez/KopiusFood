import { useState } from 'react';
import { optionsForDish } from '../../domain/catalog.js';

const blankChoice = () => [crypto.randomUUID(), ''];

export function DishOptionEditor({ dish }) {
  const [groups, setGroups] = useState(() => structuredClone(optionsForDish(dish)));

  function editGroup(id, update) {
    setGroups(previous => previous.map(group => group.id === id ? update(group) : group));
  }

  function addGroup() {
    const group = { id: crypto.randomUUID(), label: '', choices: [blankChoice()] };
    setGroups(previous => [...previous, group]);
  }

  return <details className="option-picker menu-option-editor">
    <summary>Opciones del plato</summary>
    <div className="menu-config-fields">
      <input type="hidden" name="optionGroups" value={JSON.stringify(groups)} />
      <p className="hint">Se elige una alternativa de cada grupo. Si el plato no tiene opciones, dejá esta sección vacía.</p>
      {groups.map((group, index) => <fieldset key={group.id} className="option-picker menu-config-fields" data-menu-group={group.id}>
        <legend>Grupo {index + 1}</legend>
        <label className="field">
          Nombre del grupo
          <input maxLength={80} value={group.label} onChange={event => {
            const label = event.target.value;
            editGroup(group.id, item => ({ ...item, label }));
          }} />
        </label>
        {group.choices.map(([id, label], choiceIndex) => <div key={id} className="menu-choice-row">
          <label className="field">
            Alternativa {choiceIndex + 1}
            <input maxLength={120} data-menu-choice={id} value={label} onChange={event => {
              const text = event.target.value;
              editGroup(group.id, item => ({
                ...item, choices: item.choices.map(choice => choice[0] === id ? [id, text] : choice)
              }));
            }} />
          </label>
          <button type="button" className="btn quiet" data-remove-choice={id}
            aria-label={'Quitar alternativa ' + (choiceIndex + 1) + ' del grupo ' + (index + 1)}
            onClick={() => editGroup(group.id, item => ({ ...item, choices: item.choices.filter(choice => choice[0] !== id) }))}>
            Quitar
          </button>
        </div>)}
        <div className="actions wrap">
          <button type="button" className="btn quiet" data-add-choice disabled={group.choices.length >= 32} onClick={() => {
            const choice = blankChoice();
            editGroup(group.id, item => ({ ...item, choices: [...item.choices, choice] }));
          }}>
            Agregar alternativa
          </button>
          <button type="button" className="btn quiet danger-text" data-remove-group
            onClick={() => setGroups(previous => previous.filter(item => item.id !== group.id))}>
            Quitar grupo
          </button>
        </div>
      </fieldset>)}
      <button type="button" className="btn secondary" data-add-group disabled={groups.length >= 12} onClick={addGroup}>
        Agregar grupo
      </button>
    </div>
  </details>;
}
