async function rejectEmployeeEmail(tools, adminEmail) {
  await tools.get('#employee-login-form');
  if (document.querySelector('[data-mode=admin], [name=password]')) {
    throw new Error('El primer paso muestra un acceso separado de Administración.');
  }
  await tools.submit('#employee-login-form', { email: 'juan@example.com' });
  await tools.text('#login-error', 'dominio autorizado');
  await tools.submit('#employee-login-form', { email: adminEmail });
  const password = await tools.get('#login-form [name=password]');
  if (document.activeElement !== password) throw new Error('El campo de contraseña no recibió el foco.');
  if ((await fetch('/api/auth/session').then(response => response.json())).account) {
    throw new Error('Se abrió una sesión de Administración sin validar la contraseña.');
  }
  await tools.submit('#login-form', { password: 'clave incorrecta' });
  await tools.text('#login-error', 'son incorrectos');
  await tools.click('[data-mode=employee-login]');
  const email = await tools.get('#employee-login-form [name=email]');
  if (document.activeElement !== email || document.querySelector('[name=password]')) {
    throw new Error('Cambiar correo no volvió al primer paso.');
  }
}

async function editEmployeeDomains(tools) {
  await tools.nav('settings');
  await tools.get('#employee-domains-form [name=domains]');
  await tools.submit('#employee-domains-form', { domains: 'kopiustech.com\nusa.example.com' });
  await tools.text('#main [role=status]', 'Dominios guardados');
  await tools.nav('dashboard');
}

module.exports = { rejectEmployeeEmail, editEmployeeDomains };
