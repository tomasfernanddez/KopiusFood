import { ActionButton } from '../../components/ActionButton.jsx';
import { Brand } from '../../components/Brand.jsx';
import { ThemeToggle } from '../../components/ThemeToggle.jsx';
import { Field } from '../../components/form-fields.jsx';

const screens = {
  'employee-login': { title: 'Ingresá a Kopius Food', text: 'Usá tu correo laboral para elegir tu almuerzo.', action: 'Iniciar sesión' },
  admin: { title: 'Acceso de Administración', text: 'Ingresá con tu correo y contraseña.', action: 'Iniciar sesión' },
  forgot: { title: 'Recuperá tu contraseña', text: 'Te enviamos un enlace para elegir una contraseña nueva.', action: 'Enviar enlace' },
  reset: { title: 'Elegí una contraseña nueva', text: 'Después de guardarla, volvé a iniciar sesión.', action: 'Guardar contraseña' }
};

function AuthFields({ mode }) {
  return (
    <>
      {mode !== 'reset' && (
        <Field label="Correo electrónico">
          <input name="email" type="email" required autoComplete="email" placeholder={mode === 'employee-login' ? 'nombre@kopiustech.com' : 'Tu correo electrónico'} />
        </Field>
      )}
      {['admin', 'reset'].includes(mode) && (
        <Field label={mode === 'reset' ? 'Nueva contraseña' : 'Contraseña'}>
          <input name="password" type="password" required autoComplete={mode === 'reset' ? 'new-password' : 'current-password'} />
        </Field>
      )}
    </>
  );
}

function Login({ mode, error, message, loading }) {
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
                <AuthFields mode={mode} />
                <p id="login-error" className="form-error" role="alert" hidden={!error}>{error}</p>
                {message && <p role="status">{message}</p>}
                <button className="btn primary wide">{screen.action}</button>
              </form>
              <div className="actions wrap">
                {mode === 'employee-login' ? (
                  <ActionButton kind="quiet" action="auth-screen" data-mode="admin">Acceso de Administración</ActionButton>
                ) : (
                  <>
                    {mode === 'admin' && <ActionButton kind="quiet" action="auth-screen" data-mode="forgot">Olvidé mi contraseña</ActionButton>}
                    <ActionButton kind="quiet" action="auth-screen" data-mode={mode === 'admin' ? 'employee-login' : 'admin'}>Volver al inicio de sesión</ActionButton>
                  </>
                )}
              </div>
            </>
          )}
        </div>
        <div className="login-foot">Kopius · Portal interno de almuerzos</div>
      </section>
    </main>
  );
}

export { Login };
