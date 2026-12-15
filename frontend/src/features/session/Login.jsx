import { ActionButton } from '../../components/ActionButton.jsx';
import { Brand } from '../../components/Brand.jsx';
import { ThemeToggle } from '../../components/ThemeToggle.jsx';
import { Field } from '../../components/form-fields.jsx';

const screens = {
  login: { title: 'Ingresá a Kopius Food', text: 'Elegí tu almuerzo o gestioná los pedidos de tu equipo.', action: 'Iniciar sesión' },
  register: { title: 'Creá tu cuenta', text: 'Usá tu correo de Kopius para confirmar el registro.', action: 'Registrarme' },
  forgot: { title: 'Recuperá tu contraseña', text: 'Te enviamos un enlace para elegir una contraseña nueva.', action: 'Enviar enlace' },
  verify: { title: 'Confirmá tu cuenta', text: 'Ingresá la contraseña que elegiste al registrarte.', action: 'Confirmar cuenta' },
  reset: { title: 'Elegí una contraseña nueva', text: 'Después de guardarla, volvé a iniciar sesión.', action: 'Guardar contraseña' }
};

function AuthFields({ mode }) {
  return (
    <>
      {mode === 'register' && (
        <div className="form-grid">
          <Field label="Nombre"><input name="first" required autoComplete="given-name" maxLength={100} /></Field>
          <Field label="Apellido"><input name="last" required autoComplete="family-name" maxLength={100} /></Field>
        </div>
      )}
      {['login', 'register', 'forgot'].includes(mode) && (
        <Field label="Correo electrónico">
          <input name="email" type="email" required autoComplete="email" placeholder={mode === 'register' ? 'nombre@kopiustech.com' : 'Tu correo electrónico'} />
        </Field>
      )}
      {mode !== 'forgot' && (
        <Field label={mode === 'reset' ? 'Nueva contraseña' : 'Contraseña'}>
          <input name="password" type="password" required autoComplete={['register', 'reset'].includes(mode) ? 'new-password' : 'current-password'} />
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
              <form id={mode + '-form'} key={mode}>
                <AuthFields mode={mode} />
                <p id="login-error" className="form-error" role="alert" hidden={!error}>{error}</p>
                {message && <p role="status">{message}</p>}
                <button className="btn primary wide">{screen.action}</button>
              </form>
              <div className="actions wrap">
                {mode === 'login' ? (
                  <>
                    <ActionButton kind="quiet" action="auth-screen" data-mode="register">Crear cuenta</ActionButton>
                    <ActionButton kind="quiet" action="auth-screen" data-mode="forgot">Olvidé mi contraseña</ActionButton>
                  </>
                ) : (
                  <ActionButton kind="quiet" action="auth-screen" data-mode="login">Volver al inicio de sesión</ActionButton>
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
