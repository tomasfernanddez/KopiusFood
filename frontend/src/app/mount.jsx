import { currentDishOptions } from '../domain/dish-selection.js';
import { findOrder } from '../domain/order-queries.js';
import { createDialogController } from './dialog-controller.jsx';
import { createViewState, loadOrderDraft } from './view-state.js';
import { App } from './App.jsx';
import { pageNames, personalPages } from './navigation.js';
import { createStore, removeLegacyPasswords } from './store.js';
import { api } from './api.js';
import { readAuthRoute } from '../features/session/route.js';
import { createTheme } from './theme.js';
import { currentTime, isValidDate } from '../domain/dates.js';
import { listDeliveryDates, listPersonalOrderDates } from '../domain/delivery-plans.js';
import { findEmployee, requireActor } from '../domain/employees.js';
import { fail } from '../domain/errors.js';
import { createCalendarHandlers } from '../features/calendar/handlers.jsx';
import { createCateringHandlers } from '../features/catering/handlers.jsx';
import { createMenuHandlers } from '../features/menu/handlers.jsx';
import { createNoticeHandlers } from '../features/notices/handlers.jsx';
import { createOrderHandlers } from '../features/orders/handlers.jsx';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
const app = document.getElementById('app');
const dialog = document.getElementById('dialog');
const root = createRoot(app);
const toastRoot = createRoot(document.getElementById('toast'));
let authError = '';
let adminEmail = '';
let authMessage = '';
let loading = true;
const adminActions = new Set(['order-form', 'cancel-order', 'pending', 'reopen', 'remind', 'category-form', 'edit-category', 'dish-form', 'dish-toggle', 'dish-delete', 'month', 'calendar-day', 'exception', 'exception-remove', 'text-preview', 'copy', 'txt', 'xlsx', 'send', 'sent-preview', 'clear-send']);
const adminForms = new Set(['schedule-form', 'catering-form', 'reminder-form']);
const store = createStore(endSession);
const { getState, refresh, clear, commit, changeMyOrder, changeEmployeeOrder, readMyNotices } = store;
const authForms = new Set(['employee-login-form', 'login-form', 'forgot-form', 'reset-form']);
let ui = createViewState(getState());
const getUi = () => ui;
const toggleTheme = createTheme(render);
const {
  openDialog,
  showError,
  submitHandler,
  focusedBeforeDialog
} = createDialogController(dialog, {
  handleClick,
  handleSubmit
});
const loadDraft = () => loadOrderDraft(getState(), ui, currentUser());
let toastTimer;
const mobileViewport = matchMedia('(max-width: 760px)');
const currentUser = () => findEmployee(getState(), getState().session);
function route() {
  const u = currentUser();
  const requested = location.hash.slice(1);
  const fallback = u?.role === 'admin' ? 'dashboard' : 'mine';
  const next = pageNames.has(requested) && (personalPages.has(requested) || u?.role === 'admin') ? requested : fallback;
  if (u?.active && requested !== next) history.replaceState(null, '', '#' + next);
  if (next !== ui.page) {
    Object.assign(ui, {
      page: next,
      search: '',
      filterDish: '',
      filterStatus: '',
      sort: 'recent',
      historyDay: '',
      mobile: false
    });
    if (next === 'mine') loadDraft();
  }
}
function go(page) {
  requireActor(getState(), getState().session, !personalPages.has(page));
  if (location.hash !== '#' + page) history.pushState(null, '', '#' + page);
  ui.mobile = false;
  render();
  window.scrollTo(0, 0);
  document.getElementById('main')?.focus({
    preventScroll: true
  });
}
function render() {
  const actor = currentUser();
  const at = currentTime(getState());
  const authRoute = readAuthRoute(location.hash);
  if (actor?.active && !authRoute.token && !loading) {
    route();
    if (ui.page === 'mine') {
      const available = listPersonalOrderDates(getState(), actor.id, at, ui.myDay);
      if (!available.includes(ui.myDay) && (available.length || ui.myDay)) loadDraft();
    }
  }
  flushSync(() => root.render(<App state={getState()} ui={ui} actor={actor} at={at} {...{
    handleClick,
    handleSubmit,
    handleControlChange,
    authScreen: {
      ...authRoute,
      mode: authRoute.mode === 'employee-login' && adminEmail ? 'admin' : authRoute.mode,
      adminEmail,
      error: authError,
      message: authMessage,
      loading
    }
  }} />));
}
function notifyUser(message) {
  toastRoot.render(<div className="visible">{message}</div>);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastRoot.render(null), 3900);
}
function finish(message, reloadDraft = false) {
  const focused = focusedBeforeDialog();
  if (dialog.open) dialog.close();
  if (reloadDraft) loadDraft();
  render();
  const action = focused?.dataset.action;
  const counterpart = action && [...app.querySelectorAll('[data-action]')].find(button => button.dataset.action === action && button.dataset.id === focused.dataset.id && button.dataset.day === focused.dataset.day);
  const orderSummary = reloadDraft && ui.page === 'mine' && app.querySelector('[data-action=edit-mine]');
  (counterpart || orderSummary || document.getElementById('main') || app.querySelector('.login-content input[name=email]'))?.focus({
    preventScroll: true
  });
  if (message) notifyUser(message);
}
const values = form => Object.fromEntries(new FormData(form));
const featureHandlers = [createOrderHandlers, createCalendarHandlers, createMenuHandlers, createCateringHandlers, createNoticeHandlers].map(createHandlers => createHandlers({
  getState,
  getUi,
  currentUser,
  loadDraft,
  commit,
  changeMyOrder,
  changeEmployeeOrder,
  readMyNotices,
  finish,
  openDialog,
  notifyUser,
  render,
  app,
  dialog
}));
const actions = Object.assign({
  nav: b => go(b.dataset.page),
  'filter-category': button => {
    const field = ui.page === 'menu' ? 'menuCategory' : 'category';
    ui[field] = button.dataset.category;
    render();
  },
  'edit-mine': () => {
    loadDraft();
    ui.editingOrder = true;
    render();
    document.getElementById('order-menu')?.focus();
  },
  'stop-editing-mine': () => {
    loadDraft();
    render();
    app.querySelector('[data-action=edit-mine]')?.focus();
  },
  skip: () => document.getElementById('main')?.focus(),
  theme: () => {
    toggleTheme();
    app.querySelector('[data-action=theme]')?.focus({
      preventScroll: true
    });
  },
  'select-day': b => {
    if (!listDeliveryDates(getState()).includes(b.dataset.day)) fail('Esa jornada ya no está disponible.');
    ui.myDay = b.dataset.day;
    loadDraft();
    go('mine');
  },
  mobile: () => toggleNavigation(!ui.mobile),
  'auth-screen': button => {
    const { mode } = button.dataset;
    if (mode === 'employee-login') adminEmail = '';
    history.replaceState(null, '', mode === 'employee-login' ? location.pathname : '#' + mode);
    authError = '';
    authMessage = '';
    render();
    if (mode === 'employee-login') app.querySelector('#employee-login-form [name=email]')?.focus();
  },
  logout: async () => {
    await api('auth/logout', { method: 'POST', data: {} });
    endSession();
    finish('Cerraste sesión.');
  },
  dismiss: () => dialog.close()
}, ...featureHandlers.map(feature => feature.actions));

function endSession() {
  adminEmail = '';
  clear();
  if (dialog.open) dialog.close();
  ui = createViewState(getState());
  history.replaceState(null, '', location.pathname);
  authError = '';
  authMessage = '';
  render();
}

async function submitAuth(mode, data) {
  authError = '';
  authMessage = '';
  const { token } = readAuthRoute(location.hash);
  const action = mode === 'employee-login' ? 'start' : mode;
  const result = await api('auth/' + action, { method: 'POST', data: { ...data, token } });

  if (action === 'start' && result.next === 'password') {
    adminEmail = result.email;
    render();
    return;
  }

  if (mode === 'login' || mode === 'employee-login') {
    adminEmail = '';
    await refresh();
    ui = createViewState(getState());
    history.replaceState(null, '', result.account.role === 'admin' ? '#dashboard' : '#mine');
  } else {
    if (mode === 'reset') {
      adminEmail = '';
      clear();
      ui = createViewState(getState());
      history.replaceState(null, '', location.pathname);
    }
    authMessage = result.message;
  }
  render();
}

const forms = Object.assign(
  Object.fromEntries([...authForms].map(id => [id, data => submitAuth(id.replace('-form', ''), data)])),
  ...featureHandlers.map(feature => feature.forms)
);
function showProblem(error, id) {
  const message = error?.message || 'No pudimos completar la acción.';
  if (id === 'login-error') {
    authError = message;
    authMessage = '';
    render();
  } else if (id === 'modal-error') {
    showError(message);
  } else notifyUser(message);
}
async function handleClick(event) {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  if (action === 'skip') event.preventDefault();
  try {
    if (adminActions.has(action)) requireActor(getState(), getState().session, true);
    await actions[action]?.(button);
  } catch (error) {
    showProblem(error, dialog.open ? 'modal-error' : '');
  }
}
async function handleSubmit(event) {
  const form = event.target;
  const run = form.id === 'modal-form' ? submitHandler() : forms[form.id];
  if (!run) return;
  event.preventDefault();
  const submit = form.querySelector('button:not([type=button])');
  if (submit) submit.disabled = true;
  try {
    if (adminForms.has(form.id)) requireActor(getState(), getState().session, true);
    await run(values(form));
  } catch (error) {
    showProblem(error, form.id === 'modal-form' ? 'modal-error' : authForms.has(form.id) ? 'login-error' : '');
  } finally {
    if (submit) submit.disabled = false;
  }
}
function handleControlChange(event) {
  const target = event.currentTarget;
  const control = target.dataset.control;
  if (control && Object.hasOwn(ui, control)) {
    if (['adminDay', 'myDay'].includes(control) && !isValidDate(target.value)) return;
    ui[control] = target.value;
    if (control === 'myDay') loadDraft();
    if (control === 'adminDay') ui.filterDish = '';
  } else if (target.name === 'dish' && target.type === 'radio') {
    if (ui.draft.dish !== target.value) {
      ui.draft.dish = target.value;
      const previous = findOrder(getState(), ui.myDay, currentUser().id);
      ui.draft.options = previous?.status === 'Confirmado' && previous.dish === target.value ? previous.options ?? {} : {};
      ui.draft.useCurrentOptions = false;
    }
  } else if (Object.hasOwn(target.dataset, 'orderOriginal')) {
    const state = getState();
    const previous = findOrder(state, ui.myDay, currentUser().id);
    if (previous?.status !== 'Confirmado' || previous.dish !== ui.draft.dish) return;
    const dish = state.dishes.find(item => item.id === previous.dish);
    ui.draft.useCurrentOptions = !target.checked;
    ui.draft.options = target.checked ? previous.options ?? {} : currentDishOptions(dish, previous.options ?? {});
  } else if (target.dataset.dishOption) {
    const key = target.dataset.dishOption;
    if (target.value) ui.draft.options = { ...ui.draft.options, [key]: target.value };
    else delete ui.draft.options[key];
  } else if (target.id === 'details') {
    ui.draft.details = target.value;
  }
  render();
}
function toggleNavigation(open, restore = true) {
  ui.mobile = open && mobileViewport.matches;
  render();
  const opener = app.querySelector('.hamburger');
  if (ui.mobile) app.querySelector('.drawer-close')?.focus();else if (restore) opener?.focus();
}
mobileViewport.addEventListener('change', () => {
  if (ui.mobile && !mobileViewport.matches) toggleNavigation(false, false);
});
document.addEventListener('keydown', event => {
  if (!ui.mobile || dialog.open) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    toggleNavigation(false);
  } else if (event.key === 'Tab') {
    const buttons = [...app.querySelectorAll('.sidebar button:not([disabled])')];
    const first = buttons[0],
      last = buttons.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    }
    if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }
});
window.addEventListener('hashchange', () => {
  authError = '';
  authMessage = '';
  render();
});

async function start() {
  removeLegacyPasswords(localStorage);
  render();
  try {
    const { account } = await api('auth/session');
    if (account) {
      await refresh();
      ui = createViewState(getState());
    }
  } catch (error) {
    authError = error.message;
  } finally {
    loading = false;
    render();
  }
}

setInterval(async () => {
  if (!currentUser() || dialog.open || document.hidden) return;
  const previousUser = currentUser().id;
  try {
    const changed = await refresh();
    if (!currentUser()) return;
    if (currentUser().id !== previousUser) ui = createViewState(getState());
    if (changed || ui.page === 'mine' || app.querySelector('[data-countdown]')) render();
  } catch (error) {
    if (error.status !== 401) notifyUser(error.message);
  }
}, 5000);

void start();
