# Kopius Food

Aplicación interna de pedidos de almuerzo. Las cuentas, las jornadas, el menú, los pedidos y el historial se comparten desde el servidor.

## Iniciar la aplicación

Usá Node.js 22.13 o superior. Desde la raíz, en PowerShell:

    npm ci
    Copy-Item .env.example .env

Completá en `.env` los valores de **ADMIN_EMAIL** y **ADMIN_PASSWORD**. Son las credenciales del único administrador. Node.js lo crea al iniciar una base nueva. Una vez creada la cuenta, podés quitar **ADMIN_PASSWORD** de `.env`. Cambiar esa variable después no cambia la contraseña. Usá el flujo de recuperación para eso.

    npm run build
    npm start

Abrí **http://127.0.0.1:4173**. Para editar el frontend con recarga automática, ejecutá **npm run dev** en otra terminal y abrí la dirección que indique Vite. El backend debe seguir corriendo. Al cambiar **PORT**, actualizá **APP_URL** y definí el mismo puerto en la terminal de Vite antes de iniciar el frontend (por ejemplo, `$env:PORT = "4180"`).

## Acceso de empleados y Administración

- Todos empiezan en la misma pantalla, con su correo laboral. El empleado entra directo a **Mi pedido**. La app crea su cuenta en el primer ingreso y reutiliza la misma cuenta y los mismos pedidos en los siguientes. El acceso de empleados no requiere contraseña ni envío de correo.
- En **Configuración**, Administración puede editar los dominios autorizados. La lista inicial contiene `kopiustech.com`. Se compara el dominio completo, y una lista vacía bloquea el acceso de empleados.
- Cuando el servidor reconoce el correo administrador, la misma pantalla pide la contraseña antes de abrir la sesión. **Olvidé mi contraseña** conserva el enlace de recuperación de 30 minutos.
- El acceso de empleados valida el dominio declarado. Cualquier persona con acceso a la app podría ingresar con el correo de otro empleado. Usá este flujo provisional en un entorno interno controlado.

### Correo local y correo real

Con **MAIL_MODE=outbox**, los correos se escriben en **backend/data/outbox/**. Abrí el archivo JSON más reciente y copiá el enlace del campo **text** en el navegador. La bandeja local se usa para probar la recuperación de contraseña de Administración.

Para entregar mensajes a los buzones, configurá **MAIL_MODE=resend**, **RESEND_API_KEY**, **MAIL_FROM** con un remitente de un dominio verificado y **APP_URL** con la dirección desde la que se abrirán los enlaces. Si publicás la aplicación, usá una dirección HTTPS. Los correos al catering siguen siendo simulados.

## Probar pedidos

1. Ingresá como administrador y seleccioná una fecha de entrega habilitada. El plazo inicial vence a las **13:00 del día anterior**, hora de Buenos Aires. La aplicación usa la hora real.
2. Ingresá con un correo de empleado de un dominio autorizado. En **Próximos pedidos**, seleccioná una fecha futura habilitada que todavía admita pedidos. En **Mi pedido**, elegí un plato y completá sus opciones obligatorias, si corresponde. Podés agregar una aclaración, revisar el nombre completo y confirmar. Al editar, se cargan las opciones guardadas. En **Mi pedido**, ambos roles pueden crear, editar y cancelar antes del cierre; luego solo pueden consultar.
3. Volvé al perfil administrador. En **Pedidos**, el pedido del empleado ya aparece incluso desde otro navegador. Podés revisar pendientes y gestionar pedidos, incluido el propio, aunque haya pasado el cierre. En **Menú**, seleccioná una categoría y elegí **Editar categoría** para cambiar su nombre o foto sin perder sus platos.
4. En **Enviar pedido**, revisá el listado, descargá el XLSX y seleccioná **Confirmar envío simulado** en la ventana de revisión. Verificá que la planilla incluya el plato con sus opciones y que el envío figure en **Historial de envíos**.

## Datos

SQLite guarda las cuentas y el estado compartido en **backend/data/kopius.sqlite**. **DATA_DIR** cambia esa ubicación. Conservá ese directorio si volvés a instalar o actualizar la app. La primera base compartida arranca con el catálogo y el historial vacío. En una base existente, el servidor actualiza el catálogo una vez al arrancar, conserva los pedidos y envíos históricos y archiva el menú de demostración anterior. El resumen del catering y la hoja de cantidades del Excel agrupan por combinación. El historial del prototipo anterior sigue en su navegador original, fuera de la base compartida.

La contraseña de Administración se almacena con **scrypt**. La sesión usa una cookie **HttpOnly** y un identificador aleatorio revocable. Los empleados reciben del servidor sus propios pedidos y notificaciones.

## Pruebas

    npm run lint
    npm run test:model
    npm test

El lint revisa las referencias y variables en el backend y el frontend. `npm run test:model` ejecuta las reglas y los flujos HTTP de cuentas y pedidos. `npm test` también compila la app y prueba el circuito en Chromium, con vistas de escritorio y móvil. Para indicar otra instalación, usá **KOPIUS_BROWSER**. Las pruebas crean una base aislada, controlan el reloj y capturan los correos en memoria. GitHub Actions ejecuta estos controles en los pull requests con una versión fija de Chrome for Testing.

## Dónde modificar cada parte

| Área | Ubicación |
| --- | --- |
| Acceso, sesión y formularios de recuperación | `frontend/src/features/session/` y `backend/auth/` |
| Configuración de la base y datos compartidos | `backend/database.cjs` y `backend/workspace.cjs` |
| Pantallas y acciones de pedidos, menú, calendario y catering | `frontend/src/features/` |
| Componentes compartidos y estado de la interfaz | `frontend/src/components/` y `frontend/src/app/` |
| Reglas de negocio y planilla Excel | `frontend/src/domain/` y `frontend/src/domain/exports/` |
| Pruebas y servidor HTTP | `test/`, `acceptance.cjs` y `backend/server.cjs` |

El logo, la tipografía y las fotos de las categorías están en `frontend/public/assets/`. Los autores y las licencias de las fotos figuran en **CREDITOS-FOTOS.md**.
