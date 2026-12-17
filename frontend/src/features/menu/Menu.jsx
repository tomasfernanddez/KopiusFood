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
  const visibleGroups = selected ? groups.filter(([category]) => category === selected) : groups;
  return <>
      <PageHeading title="Gestión del menú" subtitle="Administrá los platos disponibles para todas las jornadas." actions={<div className="actions wrap">
        <ActionButton action="dish-form" kind="primary" icon="plus">Crear plato</ActionButton>
        <ActionButton action="category-form">Crear categoría</ActionButton>
      </div>} />
      <CategoryPicker categories={categories} selected={selected} custom={state.menuCategories} />
      {selected && <ActionButton action="edit-category" data-category={selected}>Editar categoría</ActionButton>}
      {!visibleGroups.length && <EmptyState title="Sin platos en esta categoría" message="Podés asignarla al crear o editar un plato." />}
      <div className="dish-categories">
        {visibleGroups.map(([category, dishes]) => (
          <section key={category}>
            <h3>{category}</h3>
            <div className="dish-grid admin-dishes">
              {dishes.map(dish => {
        const linked = state.orders.some(order => order.dish === dish.id);
        const future = state.orders.filter(order => order.dish === dish.id && order.status === 'Confirmado' && order.day > today).length;
        return <article key={dish.id} className="dish-card">
          <div className="dish-description">
            <span className="dish-category">
              {dish.category}
              {" "}
              <StatusBadge>{dish.active ? 'Activo' : 'Inactivo'}</StatusBadge>
            </span>
            <h3>{dish.name}</h3>
            <p>{dish.description}</p>
            <small>{dish.ingredients}</small>
            {dish.tags ? <div className="tags">{dish.tags}</div> : null}
            {!dish.active && future ? <p className="form-error">{future}{" pedidos futuros requieren revisión."}</p> : null}
            <div className="row-actions">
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
