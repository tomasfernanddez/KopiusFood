async function rejectEmployeeEmail(tools, adminEmail) {
  await tools.submit('#employee-login-form', { email: 'juan@example.com' });
  await tools.text('#login-error', 'dominio autorizado');
  await tools.submit('#employee-login-form', { email: adminEmail });
  await tools.text('#login-error', 'acceso de Administración');
}

async function editEmployeeDomains(tools) {
  await tools.nav('settings');
  await tools.get('#employee-domains-form [name=domains]');
  await tools.submit('#employee-domains-form', { domains: 'kopiustech.com\nusa.example.com' });
  await tools.text('#main [role=status]', 'Dominios guardados');
  await tools.nav('dashboard');
}

module.exports = { rejectEmployeeEmail, editEmployeeDomains };
