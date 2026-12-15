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
const preparation = { id: 'preparation', label: 'Preparación', choices: [['comun', 'Común'], ['napolitana', 'Napolitana']] };

const recipes = {
  milanesa: [preparation, side],
  milanesaAnterior: [{ id: 'base', label: 'Base', choices: milanesaBases }, preparation, side],
  conAcompanamiento: [side],
  conSalsa: [sauce],
  tarta: [{
    id: 'filling',
    label: 'Relleno',
    choices: [
      ['jamon-queso', 'Jamón y queso'], ['espinaca-queso', 'Espinaca y queso'], ['zapallito', 'Zapallito'],
      ['choclo-queso', 'Choclo y queso'], ['tricolor', 'Tricolor'], ['calabaza', 'Calabaza'], ['atun', 'Atún']
    ]
  }],
  empanadas: [{ id: 'filling', label: 'Relleno de la porción', choices: [['carne', 'Carne'], ['jamon-queso', 'Jamón y queso']] }]
};

const sandwiches = [
  ['peceto', 'Peceto, queso, lechuga y tomate', true],
  ['vacio-morron-huevo', 'Vacío, morrón y huevo a la plancha', true],
  ['vacio-coleslaw', 'Vacío y coleslaw', true],
  ['pollo-palta-queso', 'Pollo, palta y queso', true],
  ['vegetales-guacamole', 'Vegetales, guacamole y queso', true],
  ['vegetales-grillados', 'Vegetales grillados', true],
  ['milanesa', 'Milanesa, queso, lechuga y tomate', true],
  ['jamon-cocido', 'Jamón cocido, queso, tomate y lechuga', true],
  ['jamon-crudo', 'Jamón crudo, rúcula y queso', true],
  ['salame', 'Salame y queso', true],
  ['pollo-lechuga', 'Pollo, lechuga, palta y queso', true],
  ['verduras-queso', 'Verduras grilladas y queso'],
  ['pollo-salteado', 'Pollo con queso, cebolla y morrón salteado'],
  ['vacio-desmenuzado', 'Vacío desmenuzado con queso, cebolla y morrón salteado'],
  ['atun', 'Atún, lechuga, huevo, palta y zanahoria'],
  ['pollo-vegetales', 'Pollo, palta y vegetales']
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
    { id: 'salteado-pollo', name: 'Salteado oriental de arroz con vegetales y pollo' },
    { id: 'salteado-carne', name: 'Salteado oriental de arroz con vegetales y carne' },
    { id: 'salteado-veggie', name: 'Salteado oriental de arroz con vegetales veggie' }
  ]],
  ['Carnes y pollo', 'carnes.jpg', [
    { id: 'carne-horno', name: 'Carne al horno', recipe: 'conAcompanamiento' },
    { id: 'pechuga', name: 'Pechuga grillada', recipe: 'conAcompanamiento' }
  ]],
  ['Tortillas y pasteles', 'tortilla.jpg', [
    { id: 'tortilla', name: 'Tortilla de papas con ensalada incluida' },
    { id: 'pastel', name: 'Pastel de papas' }
  ]],
  ['Tartas y empanadas', 'empanadas.jpg', [
    { id: 'tarta', name: 'Tarta individual con ensalada incluida', recipe: 'tarta' },
    { id: 'empanadas', name: 'Empanadas', recipe: 'empanadas', description: 'Porción de tres unidades del mismo relleno.' }
  ]],
  ['Ensaladas', 'ensaladas.jpg', [
    { id: 'pollo-thai', name: 'Pollo Thai', ingredients: 'Espinaca, pollo desmenuzado, tomates cherry, crutones y aderezo Thai.' },
    { id: 'panceta-crispy', name: 'Panceta crispy', ingredients: 'Lechuga morada, pollo en tiras, panceta crocante, crutones y aderezo honey.' },
    { id: 'caprese', name: 'Caprese' },
    { id: 'cesar', name: 'César' },
    { id: 'zanahoria-choclo', name: 'Zanahoria y choclo', ingredients: 'Zanahoria, huevo, tomate y choclo.' },
    { id: 'mixta', name: 'Mixta con queso y huevo', ingredients: 'Lechuga, tomate, queso en cubos, zanahoria y huevo duro.' },
    { id: 'palta-rucula', name: 'Palta y rúcula', ingredients: 'Zanahoria, lechuga, rúcula, choclo, palta, huevo y vinagreta.' },
    { id: 'atun-palta', name: 'Atún y palta', ingredients: 'Lechuga/rúcula, zanahoria, atún y palta.' },
    { id: 'ensalada-pasta', name: 'Ensalada de pasta', ingredients: 'Fideos, zanahoria, tomate, queso, rúcula, repollo y huevo duro.' }
  ]],
  ['Sándwiches', 'sanguches.jpg', sandwiches.map(([id, ingredients, mayo]) => ({
    id: 'sandwich-' + id,
    name: ingredients + (mayo ? ', con mayonesa' : ''),
    description: mayo ? 'Incluye un sobrecito de mayonesa.' : ''
  }))]
];

const catalogVersion = 2;
const categoryOrder = categories.map(([category]) => category);
const dishNames = new Intl.Collator('es-AR', { sensitivity: 'base' });

function groupByCategory(dishes) {
  const groups = new Map(categoryOrder.map(category => [category, []]));
  for (const dish of dishes) {
    if (!groups.has(dish.category)) groups.set(dish.category, []);
    groups.get(dish.category).push(dish);
  }
  return [...groups]
    .filter(([, group]) => group.length)
    .map(([category, group]) => [category, group.sort((a, b) => dishNames.compare(a.name, b.name))]);
}

function categoryPhoto(category) {
  const entry = categories.find(([name]) => name === category);
  return entry ? '/assets/' + entry[1] : undefined;
}

function createCatalog() {
  return categories.flatMap(([category, , dishes]) => dishes.map(dish => ({
    category,
    description: '',
    ingredients: '',
    tags: '',
    active: true,
    ...dish
  })));
}

function optionsForDish(dish) {
  return dish && Object.hasOwn(recipes, dish.recipe) ? recipes[dish.recipe] : [];
}

function migrateCatalog(state) {
  if ((state.catalogVersion ?? 0) >= catalogVersion) return false;
  const catalog = createCatalog();
  if (!state.catalogVersion) {
    const ids = new Set(catalog.map(dish => dish.id));
    const existing = state.dishes.filter(dish => !ids.has(dish.id)).map(dish =>
      /^d[0-7]$/.test(dish.id) ? { ...dish, active: false, archived: true } : dish
    );
    state.dishes = [...catalog, ...existing];
  } else {
    // Keep existing edits to the rest of the catalog when adding the three variants.
    const known = new Set(state.dishes.map(dish => dish.id));
    const splitMilanesas = catalog.filter(dish => dish.recipe === 'milanesa' && !known.has(dish.id));
    state.dishes.push(...splitMilanesas);
  }

  const oldMilanesa = state.dishes.find(dish => dish.id === 'milanesa');
  if (oldMilanesa) {
    Object.assign(oldMilanesa, { active: false, archived: true, recipe: 'milanesaAnterior' });
  }
  for (const order of state.orders) {
    if (order.dish !== 'milanesa') continue;
    const { base, ...options } = order.options ?? {};
    if (!milanesaBases.some(([id]) => id === base)) continue;
    order.dish = 'milanesa-' + base;
    order.options = options;
  }

  state.catalogVersion = catalogVersion;
  return true;
}

export { catalogVersion, groupByCategory, categoryPhoto, createCatalog, migrateCatalog, optionsForDish };
