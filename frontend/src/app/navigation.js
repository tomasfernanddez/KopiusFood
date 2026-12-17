const navigation = [['dashboard', 'Dashboard', 'dashboard'], ['orders', 'Pedidos', 'bag'], ['menu', 'Menú', 'menu'], ['calendar', 'Calendario y horarios', 'calendar'], ['catering', 'Enviar pedido', 'mail'], ['shipments', 'Historial de envíos', 'history'], ['notices', 'Notificaciones', 'bell'], ['settings', 'Configuración', 'settings'], ['mine', 'Mi pedido', 'bag'], ['upcoming', 'Próximos pedidos', 'calendar'], ['history', 'Mi historial', 'history']];
const navLabel = page => navigation.find(n => n[0] === page)?.[1] || 'Kopius Food';
const personalPages = new Set(['mine', 'upcoming', 'history', 'notices']);
const pageNames = new Set(navigation.map(([page]) => page));

export { navigation, navLabel, personalPages, pageNames };
