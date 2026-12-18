import { ActionButton } from '../../components/ActionButton.jsx';
import { Brand } from '../../components/Brand.jsx';
import { ThemeToggle } from '../../components/ThemeToggle.jsx';
import { Field } from '../../components/form-fields.jsx';

const screens = {
  'employee-login': { title: 'Ingresá a Kopius Food', text: 'Ingresá tu correo laboral para continuar.', action: 'Continuar' },
  admin: { title: 'Ingresá a Kopius Food', text: 'Ingresá tu contraseña para continuar.', action: 'Iniciar sesión' },
  forgot: { title: 'Recuperá tu contraseña', text: 'Te enviamos un enlace para elegir una contraseña nueva.', action: 'Enviar enlace' },
  reset: { title: 'Elegí una contraseña nueva', text: 'Después de guardarla, volvé a iniciar sesión.', action: 'Guardar contraseña' }
};

function AuthFields({ mode, adminEmail }) {
  return (
    <>
      {mode !== 'reset' && (
        <Field label="Correo electrónico">
          {mode === 'admin'
            ? <input name="email" type="email" value={adminEmail} readOnly autoComplete="username" />
            : <input name="email" type="email" required autoComplete="email" defaultValue={mode === 'forgot' ? adminEmail : ''} placeholder="nombre@kopiustech.com" />}
        </Field>
      )}
      {['admin', 'reset'].includes(mode) && (
        <Field label={mode === 'reset' ? 'Nueva contraseña' : 'Contraseña'}>
          <input name="password" type="password" required autoFocus={mode === 'admin'} autoComplete={mode === 'reset' ? 'new-password' : 'current-password'} />
        </Field>
      )}
    </>
  );
}

function Login({ mode, adminEmail, error, message, loading }) {
  const screen = screens[mode];
  return (
    <main className="login-layout">
      <section className="login-panel">
        <div className="login-top">
          <div className="brand"><Brand /></div>
          <ThemeToggle />
        </div>
        <div className="login-content">
          <h1>{screen.title}</h1>
          {loading ? <p role="status">Cargando tu sesión…</p> : (
            <>
              <p>{screen.text}</p>
              <form id={mode === 'admin' ? 'login-form' : mode + '-form'} key={mode}>
                <AuthFields mode={mode} adminEmail={adminEmail} />
                <p id="login-error" className="form-error" role="alert" hidden={!error}>{error}</p>
                {message && <p role="status">{message}</p>}
                <button className="btn primary wide">{screen.action}</button>
              </form>
              {mode !== 'employee-login' && (
                <div className="actions wrap">
                  {mode === 'admin' && <ActionButton kind="quiet" action="auth-screen" data-mode="forgot">Olvidé mi contraseña</ActionButton>}
                  <ActionButton kind="quiet" action="auth-screen" data-mode="employee-login">
                    {mode === 'admin' ? 'Cambiar correo' : 'Volver al inicio de sesión'}
                  </ActionButton>
                </div>
              )}
            </>
          )}
        </div>
        <div className="login-foot">Kopius · Portal interno de almuerzos</div>
      </section>
    </main>
  );
}

export { Login };
