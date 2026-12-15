import { fail } from './errors.js';
const employeeName = employee => employee ? employee.first + ' ' + employee.last : 'Cuenta desconocida';
const findEmployee = (state, id) => state.users.find(employee => employee.id === id);
const activeEmployees = state => state.users.filter(employee => employee.active && employee.role === 'employee');
function requireActor(state, id, admin = false) {
  const u = findEmployee(state, id);
  if (!u?.active || admin && u.role !== 'admin') fail('No tenés permiso para realizar esta acción.');
  return u;
}
const activeAdminIds = state => state.users.filter(employee => employee.active && employee.role === 'admin').map(employee => employee.id);
export { employeeName, findEmployee, activeEmployees, requireActor, activeAdminIds };
