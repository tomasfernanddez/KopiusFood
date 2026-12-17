import { groupByCategory } from '../../domain/catalog.js';
import { menuCategoryNames } from '../../domain/menu-configuration.js';
import { EmptyState } from '../../components/EmptyState.jsx';
import { ActionButton } from '../../components/ActionButton.jsx';
import { CategoryPicker } from '../../components/CategoryPicker.jsx';
import { PageHeading } from '../../components/PageHeading.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { dateOf } from '../../domain/dates.js';
function Menu({
  state,
  actor,
  ui,
  at
}) {
  const today = dateOf(at);
  const groups = groupByCategory(state.dishes.filter(dish => !dish.archived), state.menuCategories);
  const categories = menuCategoryNames(state);
  const selected = categories.includes(ui.menuCategory) ? ui.menuCategory : '';
  const visibleGroups = selected ? [[selected, groups.find(([category]) => category === selected)?.[1] ?? []]] : groups;
  return <>
      <PageHeading title="Gestión del menú" subtitle="Administrá los platos disponibles para todas las jornadas." actions={<div className="actions wrap">
        <ActionButton action="dish-form" kind="primary" icon="plus">Crear plato</ActionButton>
        <ActionButton action="category-form">Crear categoría</ActionButton>
      </div>} />
      <CategoryPicker categories={categories} selected={selected} custom={state.menuCategories} />
      {!visibleGroups.length && <EmptyState title="Sin platos en esta categoría" message="Podés asignarla al crear o editar un plato." />}
      <div className="dish-categories">
        {visibleGroups.map(([category, dishes]) => (
          <section key={category}>
            <div className="category-heading">
              <h3>{category}</h3>
              {selected && <ActionButton action="edit-category" data-category={category}>Editar categoría</ActionButton>}
            </div>
            {dishes.length === 0 && <EmptyState title="Sin platos en esta categoría" message="Podés asignarla al crear o editar un plato." />}
            <div className="dish-grid admin-dishes">
              {dishes.map(dish => {
        const linked = state.orders.some(order => order.dish === dish.id);
        const future = state.orders.filter(order => order.dish === dish.id && order.status === 'Confirmado' && order.day > today).length;
        const description = dish.description?.trim();
        const ingredients = dish.ingredients?.trim();
        const tags = dish.tags?.trim();
        const needsReview = !dish.active && future > 0;
        const hasDetails = Boolean(description || ingredients || tags || needsReview);
        return <article key={dish.id} className="dish-card">
          <div className="dish-description">
            <span className="dish-category">
              <span title={dish.category}>{dish.category}</span>
              <StatusBadge>{dish.active ? 'Activo' : 'Inactivo'}</StatusBadge>
            </span>
            <h3 className="admin-dish-title" title={dish.name}>{dish.name}</h3>
            <div className="admin-dish-details" tabIndex={hasDetails ? 0 : undefined}
              role={hasDetails ? 'region' : undefined} aria-label={hasDetails ? 'Detalles del plato: ' + dish.name : undefined}>
              {description && <p>{description}</p>}
              {ingredients && <small>{ingredients}</small>}
              {tags && <div className="tags">{tags}</div>}
              {needsReview && <p className="form-error">{future}{" pedidos futuros requieren revisión."}</p>}
            </div>
            <div className="row-actions admin-dish-actions">
              <ActionButton action="dish-form" kind="quiet" data-id={dish.id}>Editar</ActionButton>
              <ActionButton action="dish-toggle" kind="quiet" data-id={dish.id}>{dish.active ? 'Deshabilitar' : 'Habilitar'}</ActionButton>
              {!linked ? <ActionButton action="dish-delete" kind="quiet danger-text" data-id={dish.id}>Eliminar</ActionButton> : null}
            </div>
          </div>
        </article>;
              })}
            </div>
          </section>
        ))}
      </div>
    </>;
}
export { Menu };
