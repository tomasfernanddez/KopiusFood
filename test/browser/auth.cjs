async function register(tools, profile) {
  await tools.click('[data-mode=register]');
  await tools.submit('#register-form', { ...profile, email: 'juan@example.com' });
  await tools.text('#login-error', '@kopiustech.com');
  await tools.submit('#register-form', profile);
  await tools.text('[role=status]', 'Revisá tu correo');
}

async function verify(tools, password) {
  await tools.text('h1', 'Confirmá tu cuenta');
  await tools.submit('#verify-form', { password });
  await tools.text('[role=status]', 'Correo confirmado');
}

async function forgot(tools, email) {
  await tools.click('[data-mode=forgot]');
  await tools.submit('#forgot-form', { email });
  await tools.text('[role=status]', 'Si el correo tiene una cuenta');
}

async function reset(tools, email, password) {
  await tools.text('h1', 'Elegí una contraseña nueva');
  await tools.submit('#reset-form', { password });
  await tools.text('[role=status]', 'Contraseña actualizada');
  await tools.submit('#login-form', { email, password });
  await tools.text('h1', 'Hola, Juan');
}

module.exports = { register, verify, forgot, reset };
