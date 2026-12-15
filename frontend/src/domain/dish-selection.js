import { optionsForDish } from './catalog.js';
import { fail } from './errors.js';

function isDishSelectionComplete(dish, options = {}) {
  if (!dish || !options || typeof options !== 'object' || Array.isArray(options)) return false;
  const fields = optionsForDish(dish);
  return Object.keys(options).every(key => fields.some(field => field.id === key)) &&
    fields.every(({ id, choices }) => choices.some(([value]) => value === options[id]));
}

function resolveDishSelection(dish, options = {}, previous) {
  if (!isDishSelectionComplete(dish, options)) {
    fail('Completá las opciones obligatorias del plato.');
  }

  const selection = {};
  const labels = {};
  for (const { id, choices } of optionsForDish(dish)) {
    selection[id] = options[id];
    labels[id] = choices.find(([value]) => value === options[id])[1].toLocaleLowerCase('es-AR');
  }

  const previousOptions = previous?.options ?? {};
  const sameSelection = previous?.dish === dish.id &&
    Object.keys(previousOptions).length === Object.keys(selection).length &&
    Object.entries(selection).every(([key, value]) => previousOptions[key] === value);
  if (sameSelection) return { options: selection, dishName: previous.dishName, sameSelection };

  let dishName = dish.name;
  switch (dish.recipe) {
    case 'milanesa':
    case 'milanesaAnterior': {
      const preparation = selection.preparation === 'napolitana' ? ' a la napolitana' : ' común';
      const name = labels.base ? dish.name + ' de ' + labels.base : dish.name;
      dishName = `${name}${preparation} con ${labels.side}`;
      break;
    }
    case 'conAcompanamiento':
      dishName = `${dish.name} con ${labels.side}`;
      break;
    case 'conSalsa':
      dishName = `${dish.name} con salsa ${labels.sauce}`;
      break;
    case 'tarta':
      dishName = `Tarta individual de ${labels.filling} con ensalada incluida`;
      break;
    case 'empanadas':
      dishName = `${dish.name} de ${labels.filling} (3 unidades)`;
      break;
  }

  return { options: selection, dishName, sameSelection };
}

export { isDishSelectionComplete, resolveDishSelection };
