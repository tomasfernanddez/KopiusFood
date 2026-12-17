import { optionsForDish } from './catalog.js';
import { fail } from './errors.js';

function currentDishOptions(dish, options = {}) {
  return Object.fromEntries(optionsForDish(dish).flatMap(({ id, choices }) =>
    choices.some(([value]) => value === options?.[id]) ? [[id, options[id]]] : []
  ));
}

function isDishSelectionComplete(dish, options = {}) {
  if (!dish || !options || typeof options !== 'object' || Array.isArray(options)) return false;
  const fields = optionsForDish(dish);
  return Object.keys(options).length === fields.length && Object.keys(currentDishOptions(dish, options)).length === fields.length;
}

function formatDishSelection(dish, selection) {
  const fields = optionsForDish(dish);
  const chosen = (field) => field.choices.find(([value]) => value === selection[field.id])?.[1];
  const defaults = optionsForDish({ ...dish, optionGroups: undefined });
  const sameRecipe = fields.length === defaults.length && fields.every((field, index) => {
    const original = defaults[index];
    return field.id === original.id && field.label === original.label && chosen(field) === chosen(original);
  });
  if (!sameRecipe) {
    return [dish.name, ...fields.map(field => field.label + ': ' + chosen(field))].join(' · ');
  }

  const labels = Object.fromEntries(fields.map(field => [field.id, chosen(field).toLocaleLowerCase('es-AR')]));
  switch (dish.recipe) {
    case 'milanesa':
    case 'milanesaAnterior': {
      const preparation = selection.preparation === 'napolitana' ? ' a la napolitana' : ' común';
      const name = labels.base ? dish.name + ' de ' + labels.base : dish.name;
      return name + preparation + ' con ' + labels.side;
    }
    case 'conAcompanamiento': return dish.name + ' con ' + labels.side;
    case 'conSalsa': return dish.name + ' con salsa ' + labels.sauce;
    case 'tarta': return 'Tarta individual de ' + labels.filling + ' con ensalada incluida';
    case 'empanadas': return dish.name + ' de ' + labels.filling + ' (3 unidades)';
    default: return dish.name;
  }
}

function needsOriginalSelection(dish, previous) {
  if (!dish || previous?.dish !== dish.id || previous.status !== 'Confirmado') return false;
  const options = previous.options ?? {};
  return !isDishSelectionComplete(dish, options) || formatDishSelection(dish, options) !== previous.dishName;
}

function resolveDishSelection(dish, options = {}, previous, useCurrentOptions = false) {
  const original = previous?.options ?? {};
  const matchesOriginal = dish && previous?.dish === dish.id && options && typeof options === 'object' && !Array.isArray(options) &&
    Object.keys(options).length === Object.keys(original).length &&
    Object.entries(options).every(([key, value]) => Object.hasOwn(original, key) && original[key] === value);

  // A confirmed order's saved name is its snapshot, independent of the current menu.
  if (matchesOriginal && !useCurrentOptions) {
    return { options: { ...original }, dishName: previous.dishName, sameSelection: true };
  }
  if (!isDishSelectionComplete(dish, options)) fail('Completá las opciones obligatorias del plato.');
  const selection = currentDishOptions(dish, options);
  const dishName = formatDishSelection(dish, selection);
  return { options: selection, dishName, sameSelection: Boolean(matchesOriginal && dishName === previous.dishName) };
}

export { currentDishOptions, isDishSelectionComplete, needsOriginalSelection, resolveDishSelection };
