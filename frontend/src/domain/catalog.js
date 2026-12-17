const sides = [
  ['papas-horno', 'Papas al horno'],
  ['pure-papas', 'Puré de papas'],
  ['pure-calabaza', 'Puré de calabaza'],
  ['ensalada', 'Ensalada de lechuga, zanahoria y tomate']
];

const side = { id: 'side', label: 'Acompañamiento', choices: sides };
const sauce = {
  id: 'sauce',
  label: 'Salsa',
  choices: [['tomate', 'Tomate'], ['parisienne', 'Parisienne'], ['bolonesa', 'Boloñesa'], ['crema', 'Crema']]
};

const milanesaBases = [['ternera', 'Ternera'], ['pollo', 'Pollo'], ['berenjena', 'Berenjena']];
const preparation = { id: 'preparation', label: 'Preparación', choices: [['comun', 'Común'], ['napolitana', 'A la napolitana']] };
const tartFillings = [
  ['jamon-queso', 'Jamón y queso'], ['espinaca-queso', 'Espinaca y queso'], ['zapallito', 'Zapallito'],
  ['choclo-queso', 'Choclo y queso'], ['tricolor', 'Tricolor'], ['calabaza', 'Calabaza'], ['atun', 'Atún']
];
const empanadaFillings = [['carne', 'Carne'], ['jamon-queso', 'Jamón y queso']];
const recipes = {
  milanesa: [preparation, side],
  milanesaAnterior: [{ id: 'base', label: 'Base', choices: milanesaBases }, preparation, side],
  conAcompanamiento: [side],
  conSalsa: [sauce],
  tarta: [{ id: 'filling', label: 'Relleno', choices: tartFillings }],
  empanadas: [{ id: 'filling', label: 'Relleno de la porción', choices: empanadaFillings }]
};

const sandwiches = [
  ['peceto', 'peceto, queso, lechuga y tomate'],
  ['vacio-morron-huevo', 'vacío, morrón y huevo a la plancha'],
  ['vacio-coleslaw', 'vacío y coleslaw'],
  ['pollo-palta-queso', 'pollo, palta y queso'],
  ['vegetales-guacamole', 'vegetales, guacamole y queso'],
  ['vegetales-grillados', 'vegetales grillados'],
  ['milanesa', 'milanesa, queso, lechuga y tomate'],
  ['jamon-cocido', 'jamón, queso, tomate y lechuga'],
  ['jamon-crudo', 'jamón crudo, rúcula y queso'],
  ['salame', 'salame y queso'],
  ['pollo-lechuga', 'pollo, lechuga, palta y queso']
];

const wraps = [
  ['verduras-queso', 'verduras grilladas y queso'],
  ['pollo-salteado', 'pollo con queso, cebolla y morrón salteado'],
  ['vacio-desmenuzado', 'vacío desmenuzado con queso, cebolla y morrón salteado'],
  ['atun', 'atún, lechuga, huevo, palta y zanahoria'],
  ['pollo-vegetales', 'pollo, palta y vegetales']
];

const categories = [
  ['Milanesas', 'milanesa.jpg', milanesaBases.map(([base, label]) => ({
    id: 'milanesa-' + base,
    name: 'Milanesa de ' + label.toLocaleLowerCase('es-AR'),
    recipe: 'milanesa'
  }))],
  ['Pastas', 'pastas.jpg', [
    { id: 'lasana', name: 'Lasaña de carne' },
    { id: 'noquis', name: 'Ñoquis de papa', recipe: 'conSalsa' },
    { id: 'tallarines', name: 'Tallarines', recipe: 'conSalsa' }
  ]],
  ['Salteados', 'salteado.jpg', [
    { id: 'salteado-pollo', name: 'Salteado de arroz con vegetales oriental y pollo' },
    { id: 'salteado-carne', name: 'Salteado de arroz con vegetales oriental y carne' },
    { id: 'salteado-veggie', name: 'Salteado de arroz con vegetales oriental veggie' }
  ]],
  ['Carnes y pollo', 'carnes.jpg', [
    { id: 'carne-horno', name: 'Carne al horno', recipe: 'conAcompanamiento' },
    { id: 'pechuga', name: 'Pechuga grillé', recipe: 'conAcompanamiento' }
  ]],
  ['Tortillas y Pasteles', 'tortilla.jpg', [
    { id: 'tortilla', name: 'Tortilla de papas con ensalada' },
    { id: 'pastel', name: 'Pastel de papas' }
  ]],
  ['Tartas', 'tartas.jpg', tartFillings.map(([id, filling]) => ({
    id: 'tarta-' + id,
    name: id === 'tricolor' ? 'Tarta tricolor' : 'Tarta de ' + filling.toLocaleLowerCase('es-AR'),
    description: 'Individual, con ensalada incluida.'
  }))],
  ['Empanadas', 'empanadas.jpg', empanadaFillings.map(([id, filling]) => ({
    id: 'empanadas-' + id,
    name: 'Empanadas de ' + filling.toLocaleLowerCase('es-AR') + ' (3 unidades)'
  }))],
  ['Ensaladas', 'ensaladas.jpg', [
    { id: 'pollo-thai', name: 'Ensalada Pollo Thai', ingredients: 'Espinaca, pollo desmenuzado, tomates cherry, crutones y aderezo thai.' },
    { id: 'panceta-crispy', name: 'Ensalada Panceta Crispy', ingredients: 'Lechuga morada, pollo en tiras, crocante de panceta, crutones y aderezo honey.' },
    { id: 'caprese', name: 'Ensalada caprese' },
    { id: 'cesar', name: 'Ensalada César' },
    { id: 'zanahoria-choclo', name: 'Ensalada de zanahoria, huevo, tomate y choclo', ingredients: 'Zanahoria, huevo, tomate y choclo.' },
    { id: 'mixta', name: 'Ensalada de lechuga, tomate, queso en cubos, zanahoria y huevo duro', ingredients: 'Lechuga, tomate, queso en cubos, zanahoria y huevo duro.' },
    { id: 'palta-rucula', name: 'Ensalada de zanahoria, lechuga, rúcula, choclo, palta y huevo con vinagreta', ingredients: 'Zanahoria, lechuga, rúcula, choclo, palta, huevo y vinagreta.' },
    { id: 'atun-palta', name: 'Ensalada de lechuga, rúcula, zanahoria, atún y palta', ingredients: 'Lechuga, rúcula, zanahoria, atún y palta.' },
    { id: 'ensalada-pasta', name: 'Ensalada de pasta', ingredients: 'Fideos, zanahoria, tomate, queso, rúcula, repollo y huevo duro.' }
  ]],
  ['Sándwiches', 'sanguches.jpg', sandwiches.map(([id, ingredients]) => ({
    id: 'sandwich-' + id,
    name: 'Sándwich de ' + ingredients,
    description: 'Incluye un sobrecito de mayonesa.'
  }))],
  ['Wraps', 'wraps.jpg', wraps.map(([id, ingredients]) => ({
    // Keep the original IDs so existing orders still point at the same dishes.
    id: 'sandwich-' + id,
    name: 'Wrap de ' + ingredients
  }))]
];

const catalogVersion = 4;
const categoryOrder = categories.map(([category]) => category);
const dishNames = new Intl.Collator('es-AR', { sensitivity: 'base' });

function groupByCategory(dishes, custom = []) {
  const groups = new Map(categoryOrder.map(category => [categoryName(category, custom), []]));
  for (const dish of dishes) {
    if (!groups.has(dish.category)) groups.set(dish.category, []);
    groups.get(dish.category).push(dish);
  }
  return [...groups]
    .filter(([, group]) => group.length)
    .map(([category, group]) => [category, group.sort((a, b) => dishNames.compare(a.name, b.name))]);
}

function categoryName(source, custom = []) {
  return custom.find(item => item.source === source)?.name ?? source;
}

function categoryPhoto(category, custom = []) {
  const override = custom.find(item => item.name === category);
  const photo = override?.photo;
  if (photo) return photo;
  const entry = categories.find(([name]) => name === (override?.source ?? category));
  return entry ? '/assets/' + entry[1] : undefined;
}

function catalogDefinitions() {
  return categories.flatMap(([category, , dishes]) => dishes.map(dish => ({ category, ...dish })));
}

function newDish(definition) {
  return { description: '', ingredients: '', tags: '', active: true, ...definition };
}

function createCatalog() {
  return catalogDefinitions().map(newDish);
}

function optionsForDish(dish) {
  if (Array.isArray(dish?.optionGroups)) return dish.optionGroups;
  return dish && Object.hasOwn(recipes, dish.recipe) ? recipes[dish.recipe] : [];
}

function archive(dish) {
  Object.assign(dish, { active: false, archived: true });
}

function migrateLegacyMilanesa(state, dish) {
  if (dish) {
    archive(dish);
    dish.recipe = 'milanesaAnterior';
  }
  for (const order of state.orders) {
    if (order.dish !== 'milanesa') continue;
    const { base, ...options } = order.options ?? {};
    if (!milanesaBases.some(([id]) => id === base)) continue;
    order.dish = 'milanesa-' + base;
    order.options = options;
  }
}

function migrateCatalog(state) {
  const previousVersion = state.catalogVersion ?? 0;
  if (previousVersion >= catalogVersion) return false;
  if (previousVersion < 3) migrateProviderCatalog(state, previousVersion);
  for (const dish of state.dishes) {
    if (dish.category === 'Caseros') dish.category = 'Tortillas y Pasteles';
  }
  state.catalogVersion = catalogVersion;
  return true;
}

function migrateProviderCatalog(state, previousVersion) {
  const byId = new Map(state.dishes.map(dish => [dish.id, dish]));
  for (const definition of catalogDefinitions()) {
    const existing = byId.get(definition.id);
    if (existing) Object.assign(existing, definition);
    else state.dishes.push(newDish(definition));
  }

  if (previousVersion < 2) migrateLegacyMilanesa(state, byId.get('milanesa'));
  if (previousVersion === 0) {
    for (const dish of byId.values()) {
      if (/^d[0-7]$/.test(dish.id)) archive(dish);
    }
  }
  for (const [id, category] of [['tarta', 'Tartas'], ['empanadas', 'Empanadas']]) {
    const old = byId.get(id);
    if (old?.recipe !== id) continue;
    // Keep legacy selectors usable when editing a previously confirmed order.
    old.category = category;
    archive(old);
  }

}

export { catalogVersion, categoryName, categoryOrder, groupByCategory, categoryPhoto, createCatalog, migrateCatalog, optionsForDish };
