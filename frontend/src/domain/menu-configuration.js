import { categoryName, categoryOrder } from './catalog.js';
import { fail } from './errors.js';

export const CATEGORY_PHOTO_MAX_BYTES = 1024 * 1024;
export const CATEGORY_PHOTO_MAX_DIMENSION = 4096;
export const CATEGORY_PHOTO_TYPES = ['image/jpeg', 'image/png'];
export const CATEGORY_PHOTO_ERROR = 'Elegí una foto JPG o PNG válida, de hasta 1 MB y 4096 × 4096 píxeles.';

function cleanName(value) {
  return typeof value === 'string' ? value.normalize('NFC').trim().replace(/\s+/gu, ' ') : '';
}

export const categoryKey = value => cleanName(value).toLocaleLowerCase('es-AR');

export function validateCategoryName(value) {
  const name = cleanName(value);
  if (!name || name.length > 80) fail('Ingresá un nombre de categoría de hasta 80 caracteres.');
  return name;
}

export function menuCategoryNames(state) {
  return [...new Set([
    ...categoryOrder.map(source => categoryName(source, state.menuCategories)),
    ...(state.menuCategories ?? []).map(category => category.name),
    ...state.dishes.filter(dish => !dish.archived).map(dish => dish.category)
  ])];
}

export function saveCategory(state, previousName, input) {
  const name = validateCategoryName(input.name);
  const categories = state.menuCategories ?? [];
  const names = menuCategoryNames(state);
  if (previousName && !names.includes(previousName)) fail('La categoría ya no está disponible.');
  if (names.some(existing => existing !== previousName && categoryKey(existing) === categoryKey(name))) {
    fail('Ya existe una categoría con ese nombre.');
  }
  const previous = categories.find(category => category.name === previousName);
  const source = previous?.source ?? (categoryOrder.includes(previousName) ? previousName : undefined);
  const photo = input.photo || previous?.photo;
  if (!previousName && !photo) fail('Elegí una foto válida para la categoría.');
  const entry = { name, ...(photo && { photo }), ...(source && { source }) };
  state.menuCategories = previous ? categories.map(category => category === previous ? entry : category) : [...categories, entry];
  for (const dish of state.dishes) {
    if (dish.category === previousName) dish.category = name;
  }
}

export function validateOptionGroups(groups) {
  const validId = id => typeof id === 'string' && /^[a-z0-9][a-z0-9-]{0,63}$/.test(id);
  if (!Array.isArray(groups) || groups.length > 12) fail('Un plato puede tener hasta 12 grupos de opciones.');
  const groupIds = new Set();
  return groups.map(group => {
    if (!validId(group?.id) || groupIds.has(group.id)) fail('Revisá los grupos de opciones del plato.');
    groupIds.add(group.id);
    const label = cleanName(group.label);
    if (!label || label.length > 80) fail('Ingresá un nombre de hasta 80 caracteres para cada grupo.');
    if (!Array.isArray(group.choices) || !group.choices.length || group.choices.length > 32) {
      fail('Cada grupo debe tener entre 1 y 32 alternativas.');
    }
    const choiceIds = new Set();
    const labels = new Set();
    const choices = group.choices.map(choice => {
      if (!Array.isArray(choice) || choice.length !== 2 || !validId(choice[0]) || choiceIds.has(choice[0])) {
        fail('Revisá las alternativas de cada grupo.');
      }
      const [id, value] = choice;
      const text = cleanName(value);
      const key = categoryKey(text);
      if (!text || text.length > 120) fail('Ingresá un nombre de hasta 120 caracteres para cada alternativa.');
      if (labels.has(key)) fail('No repitas alternativas dentro de un mismo grupo.');
      choiceIds.add(id);
      labels.add(key);
      return [id, text];
    });
    return { id: group.id, label, choices };
  });
}
