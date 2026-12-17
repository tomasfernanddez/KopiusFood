import { EmptyState } from '../../components/EmptyState.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { groupByCategory } from '../../domain/catalog.js';
import { OriginalSelection } from './OriginalSelection.jsx';
import { DishOptions } from './DishOptions.jsx';
import { focusOrderControl, openDishOption } from './focus-order-control.js';

function DishChoice({ dish, selected, options, originalOrder, keepOriginal, editable, onControlChange }) {
  function chooseDish(event) {
    const radio = event.currentTarget;
    const card = radio.closest('.dish-card');
    onControlChange(event);
    if (!openDishOption(card)) focusOrderControl(radio, card);
  }

  return (
    <article className={'dish-card' + (selected ? ' picked' : '')}>
      <label className="dish-choice">
        <span className="dish-description">
          <span className="dish-category">{dish.category}</span>
          <span className="dish-title">{dish.name}</span>
          {dish.description && <span>{dish.description}</span>}
          {dish.ingredients && <small>{dish.ingredients}</small>}
          <span className="tags">
            {dish.tags.split(',').map(tag => tag.trim()).filter(Boolean).map((tag, index) =>
              <span key={index} className="tag">{tag}</span>
            )}
            {!dish.active && <StatusBadge>Inactivo</StatusBadge>}
          </span>
        </span>
        <input aria-label={dish.name} type="radio" name="dish" value={dish.id} checked={selected} onChange={chooseDish} disabled={!editable} />
      </label>
      {selected && originalOrder && <OriginalSelection order={originalOrder} keep={keepOriginal} onChange={onControlChange} />}
      {selected && !keepOriginal && <DishOptions dish={dish} options={options} onChange={onControlChange} disabled={!editable} />}
    </article>
  );
}

function DishPicker({ dishes, draft, originalOrder, onControlChange, editable }) {
  if (!dishes.length) {
    return <EmptyState title="Sin platos disponibles" message="Consultá al equipo de Administración." />;
  }

  return (
    <div role="group" aria-label="Elegí un plato" className="dish-categories">
      {groupByCategory(dishes).map(([category, group]) => (
        <section key={category} aria-label={category}>
          <h3>{category}</h3>
          <div className="dish-grid">
            {group.map(dish => (
              <DishChoice
                key={dish.id}
                dish={dish}
                selected={draft.dish === dish.id}
                options={draft.options}
                originalOrder={originalOrder?.dish === dish.id ? originalOrder : null}
                keepOriginal={originalOrder?.dish === dish.id && !draft.useCurrentOptions}
                editable={editable}
                onControlChange={onControlChange}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export { DishPicker };
