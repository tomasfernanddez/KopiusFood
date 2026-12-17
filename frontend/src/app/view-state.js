import { currentTime, dateOf } from '../domain/dates.js';
import { getDeliveryPlan, listDeliveryDates, listPersonalOrderDates, personalOrderBlock } from '../domain/delivery-plans.js';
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
  const at = currentTime(state);
  const available = listPersonalOrderDates(state, employee?.id, at, ui.myDay);
  if (!available.includes(ui.myDay)) {
    ui.myDay = available.find(day => !personalOrderBlock(state, getDeliveryPlan(state, day, at), at)) || available[0] || '';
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
