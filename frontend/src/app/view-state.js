import { currentTime, dateOf } from '../domain/dates.js';
import { getDeliveryPlan, listDeliveryDates } from '../domain/delivery-plans.js';
import { findOrder } from '../domain/order-queries.js';

function createViewState(state) {
  const today = dateOf(currentTime(state));
  const adminDay = getDeliveryPlan(state, today).enabled ? today : listDeliveryDates(state)[0] || today;
  return {
    page: '',
    adminDay,
    myDay: '',
    editingOrder: false,
    calendarDay: today,
    month: today.slice(0, 7),
    mobile: false,
    category: '',
    menuCategory: '',
    search: '',
    peopleSearch: '',
    filterDish: '',
    filterStatus: '',
    sort: 'recent',
    historyDay: '',
    sendDay: '',
    draft: {
      dish: '', options: {},
      details: ''
    }
  };
}

function loadOrderDraft(state, ui, employee) {
  ui.editingOrder = false;
  const available = listDeliveryDates(state);
  if (!available.includes(ui.myDay)) {
    ui.myDay = available.find(day => getDeliveryPlan(state, day).status !== 'Cerrada') || available[0] || dateOf(currentTime(state));
  }
  const existing = employee && findOrder(state, ui.myDay, employee.id);
  ui.draft = existing?.status === 'Confirmado' ? {
    dish: existing.dish,
    options: existing.options ?? {},
    details: existing.details
  } : {
    dish: '', options: {},
    details: ''
  };
}

export { createViewState, loadOrderDraft };
