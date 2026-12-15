import { catalogVersion, createCatalog } from './catalog.js';
import { sendShipment } from './catering.js';
import { TIME_ZONE, addDays, currentTime, dateOf, toTimestamp } from './dates.js';
import { getDeliveryPlan, listDeliveryDates } from './delivery-plans.js';
import { employeeName } from './employees.js';

function migrateDemoState(s, at = currentTime(s)) {
  if (s.deadlineVersion === 2) return s;
  s.deadlineVersion = 2;
  if (s.settings.cutoff === '11:00') s.settings.cutoff = '13:00';
  s.settings.advance = Math.max(1, s.settings.advance);
  for (const [day, cutoff] of Object.entries(s.reopened)) if (dateOf(cutoff) >= day) delete s.reopened[day];
  s.checked = Math.min(s.checked, toTimestamp(addDays(dateOf(at), -1), '00:00'));
  return s;
}

const dishes = [['Milanesa de carne con papas fritas', 'Carne rebozada y crocante con papas doradas.', 'Carne vacuna, pan rallado, huevo, papas', 'Carnes', ''], ['Pollo grillado con puré', 'Pechuga a la plancha con puré de papa cremoso.', 'Pollo, papa, leche, manteca', 'Pollo', 'Sin TACC'], ['Ravioles de ricota con salsa fileto', 'Pasta rellena con salsa de tomate y albahaca.', 'Harina, ricota, tomate, albahaca', 'Pastas', 'Vegetariano'], ['Ensalada César con pollo', 'Lechuga fresca, pollo y croutones con aderezo César.', 'Lechuga, pollo, parmesano, pan', 'Ensaladas', ''], ['Bowl vegetariano de arroz y vegetales', 'Arroz integral con vegetales asados y un toque de limón.', 'Arroz, zanahoria, zapallo, garbanzos', 'Vegetariano', 'Vegetariano, Sin TACC'], ['Hamburguesa completa con papas', 'Hamburguesa a la plancha con queso, tomate y papas fritas.', 'Carne, pan, queso, tomate, papas', 'Carnes', ''], ['Tarta de verduras con ensalada', 'Tarta de estación con una ensalada fresca.', 'Acelga, cebolla, huevo, harina, lechuga', 'Vegetariano', 'Vegetariano'], ['Bowl vegano de quinoa y vegetales', 'Quinoa, vegetales de estación y aderezo de limón.', 'Quinoa, garbanzos, pepino, tomate, limón', 'Vegano', 'Vegano, Sin TACC']];

const names = ['Juan Pérez', 'María García', 'Martín López', 'Lucía Fernández', 'Sofía Rodríguez', 'Nicolás Martínez', 'Camila González', 'Agustín Romero', 'Valentina Díaz', 'Santiago Torres'];

function createInitialState(at = Date.now()) {
  const today = dateOf(at);
  const s = {
    deadlineVersion: 2,
    clock: null,
    checked: Math.min(at, toTimestamp(addDays(today, -1), '08:00')),
    session: null,
    settings: {
      week: Array.from({
        length: 7
      }, (_, i) => ({
        enabled: i === 2 || i === 4,
        time: ''
      })),
      cutoff: '13:00',
      advance: 30,
      reminders: [60, 15],
      zone: TIME_ZONE
    },
    catering: {
      provider: 'Catering Demo',
      to: 'pedidos@example.com',
      subject: 'Pedidos de almuerzo Kopius · {fecha}',
      intro: 'Hola, equipo. Les compartimos los pedidos de almuerzo.',
      signature: 'Equipo de Kopius',
      auto: true
    },
    users: [],
    catalogVersion,
    dishes: createCatalog(),
    orders: [],
    sends: [],
    notices: [],
    exceptions: {},
    reopened: {},
    jobs: {}
  };
  return s;
}

// Historical fixtures for model tests.
function createDemoState(at = Date.now()) {
  const s = createInitialState(at);
  delete s.catalogVersion;
  s.dishes = dishes.map(([name, description, ingredients, category, tags], i) => ({
      id: 'd' + i,
      name,
      description,
      ingredients,
      category,
      tags,
      image: 'assets/plato-' + (i + 1) + '.jpg',
      active: true
    }));
  const today = dateOf(at);
  s.users = [{
      id: 'admin',
      first: 'Alex',
      last: 'Morgan',
      email: 'admin@example.com',
      role: 'admin',
      active: true
    }, ...names.map((n, i) => {
      const [first, last] = n.split(' ');
      return {
        id: 'u' + i,
        first,
        last,
            email: 'empleado' + (i + 1) + '@example.com',
        role: 'employee',
        active: true
      };
    })];
  if (!getDeliveryPlan(s, today, at).enabled) s.exceptions[today] = {
    enabled: true,
    time: '',
    reason: 'Jornada de demostración'
  };
  function sample(day, i, dish, status = 'Confirmado') {
    const u = s.users[i + 1];
    const created = Math.min(at, getDeliveryPlan(s, day, at).cutoff - 30 * 60000);
    s.orders.push({
      id: crypto.randomUUID(),
      day,
      user: u.id,
      name: employeeName(u),
      dish: 'd' + dish,
      dishName: s.dishes[dish].name,
      details: i % 3 === 1 ? 'Sin cebolla' : i % 3 === 2 ? 'Guarnición por separado' : '',
      status,
      created,
      updated: created,
      by: u.id,
      byRole: 'employee'
    });
  }
  for (let i = 1; i <= 6; i++) sample(today, i, [0, 0, 1, 1, 4, 7][i - 1]);
  const history = Array.from({
    length: 28
  }, (_, i) => addDays(today, -i - 1)).filter(day => getDeliveryPlan(s, day, at).enabled);
  history.forEach((day, i) => {
    for (let j = 0; j < 5; j++) sample(day, j, (i + j) % 8, (i + j) % 6 === 0 ? 'Cancelado' : 'Confirmado');
  });
  history.slice(0, 4).reverse().forEach(day => sendShipment(s, day, null, 'Automático', getDeliveryPlan(s, day, at).cutoff));
  listDeliveryDates(s, at).filter(day => day > today).slice(0, 3).forEach((day, i) => {
    sample(day, i, i + 3);
    sample(day, i + 4, i + 1, i === 1 ? 'Cancelado' : 'Confirmado');
  });
  return s;
}

export { migrateDemoState, createDemoState, createInitialState };
