import { trimmedField } from '../../components/form-data.js';
import { SelectField, TextAreaField, TextField } from '../../components/form-fields.jsx';
import { CategoryForm } from './CategoryForm.jsx';
import { DishOptionEditor } from './DishOptionEditor.jsx';
import { categoryKey, menuCategoryNames, validateCategoryName, validateOptionGroups } from '../../domain/menu-configuration.js';
import { currentTime, dateOf } from '../../domain/dates.js';
import { activeAdminIds, requireActor } from '../../domain/employees.js';
import { fail } from '../../domain/errors.js';
import { notify } from '../../domain/notifications.js';
function createMenuHandlers({
  getState,
  openDialog,
  commit,
  finish
}) {
  function dishForm(id) {
    const state = getState();
    const d = state.dishes.find(item => item.id === id) || {};
    const categories = menuCategoryNames(state);
    openDialog(id ? 'Editar plato' : 'Crear plato', <>
        <TextField label="Nombre" name="name" value={d.name} />
        <TextAreaField label="Descripción" name="description" value={d.description} />
        <TextField label="Ingredientes principales" name="ingredients" value={d.ingredients} required={false} />
        <SelectField label="Categoría" name="category" value={d.category ?? ''} items={[[  '', 'Elegí una categoría'], ...categories.map(name => [name, name])]} />
        <TextField label="Etiquetas alimentarias" name="tags" value={d.tags} type="text" required={false} placeholder="Separadas por comas" />
        <DishOptionEditor dish={d} />
      </>, async data => {
      const entry = Object.fromEntries(['name', 'description', 'ingredients', 'category', 'tags'].map(k => [k, trimmedField(data, k)]));
      if (!entry.name || !entry.category) fail('Completá el nombre y la categoría del plato.');
      entry.optionGroups = validateOptionGroups(JSON.parse(data.optionGroups));
      await commit(state => {
        requireActor(state, state.session, true);
        const previous = state.dishes.find(x => x.id === id);
        if (id && !previous) fail('El plato ya no está disponible para editar.');
        if (previous) Object.assign(previous, entry);else state.dishes.push({
          ...entry,
          id: crypto.randomUUID(),
          active: true
        });
      });
      finish('Guardamos el plato.');
    }, 'Guardar plato');
  }
  function categoryForm() {
    openDialog('Crear categoría', <CategoryForm />, async data => {
      const name = validateCategoryName(data.name);
      const photo = trimmedField(data, 'photo');
      if (!photo) fail('Elegí una foto válida para la categoría.');
      await commit(state => {
        requireActor(state, state.session, true);
        if (menuCategoryNames(state).some(existing => categoryKey(existing) === categoryKey(name))) {
          fail('Ya existe una categoría con ese nombre.');
        }
        state.menuCategories = [...(state.menuCategories ?? []), { name, photo }];
      });
      finish('Guardamos la categoría.');
    }, 'Guardar categoría');
  }
  function toggleDish(id) {
    const dish = getState().dishes.find(d => d.id === id);
    if (!dish) fail('No encontramos ese plato.');
    const future = getState().orders.filter(order => order.dish === id && order.day > dateOf(currentTime(getState())) && order.status === 'Confirmado');
    const update = async () => {
      await commit(state => {
        requireActor(state, state.session, true);
        const entry = state.dishes.find(d => d.id === id);
        if (!entry) fail('No encontramos ese plato.');
        entry.active = !entry.active;
        if (!entry.active && future.length) notify(state, activeAdminIds(state), 'El plato «' + entry.name + '» fue deshabilitado y tiene ' + future.length + ' pedidos futuros.');
      });
      finish(dish.active ? 'Deshabilitamos el plato.' : 'Habilitamos el plato.');
    };
    if (dish.active && future.length) openDialog('¿Deshabilitar este plato?', <p>{"Hay "}{future.length}{" pedidos futuros con este plato. Revisalos desde Gestión de pedidos."}</p>, update, 'Deshabilitar plato');else update();
  }
  return {
    actions: {
      'category-form': categoryForm,
      'dish-form': b => dishForm(b.dataset.id),
      'dish-toggle': b => toggleDish(b.dataset.id),
      'dish-delete': b => {
        const id = b.dataset.id;
        openDialog('¿Eliminar este plato?', <p>Se quitará el plato del menú.</p>, async () => {
          await commit(state => {
            requireActor(state, state.session, true);
            if (state.orders.some(order => order.dish === id)) fail('El plato tiene pedidos asociados y debe conservarse.');
            state.dishes = state.dishes.filter(dish => dish.id !== id);
          });
          finish('Eliminamos el plato.');
        }, 'Eliminar plato', true);
      }
    },
    forms: {}
  };
}
export { createMenuHandlers };
