# Kopius Food — Handover de mantenimiento

**Corte documental:** 23 de diciembre de 2026  
**Base verificada:** [`main` · `b231573`](https://github.com/tomasfernanddez/KopiusFood/commit/b231573592835e76aa03143d3f089776ae0244be)

Kopius Food centraliza los pedidos de almuerzo de la empresa. Los empleados eligen y confirman su pedido. Administración mantiene el menú y el calendario, gestiona los pedidos, exporta el listado y registra envíos simulados al catering.

## 1. Estado del proyecto

| Frente | Estado en el corte |
| --- | --- |
| Documentación | [README.md](README.md) cubre instalación, acceso, demo, datos y pruebas. `odd/tasks/` conserva especificaciones históricas y `CREDITOS-FOTOS.md` registra los créditos de imágenes. Este documento reúne las decisiones vigentes y el mantenimiento. [CLAUDE.md](CLAUDE.md) guía a los agentes. |
| Flujos principales | En `main` están el login unificado de demo, la selección de fecha desde «Próximos pedidos», las opciones de platos, las categorías editables, el cierre en «Mi pedido», las exportaciones y el historial de envíos simulados. |
| Calidad | `main` incorpora ESLint y GitHub Actions para pull requests con Node 24 y una versión fija de Chrome for Testing. La suite cubre modelo, HTTP y recorridos de navegador. |
| Scheduler y deduplicación | En `main`, el servidor valida el límite al operar sobre el pedido. El procesamiento de recordatorios y cierre todavía puede dispararse al consultar el estado. En `feat/server-deadlines-web-push` se reportaron `e5c13ce` para la deduplicación A → B → A y `c2f3e83` para el procesamiento periódico en servidor y un GET de solo lectura. |
| Web Push | Se reportó `325fbc5` en esa misma rama con permiso explícito, baja y mensajes que contienen solo la fecha. Pasaron las pruebas con transporte simulado según el reporte. La recepción real con la pestaña cerrada quedó pendiente. |

La rama `feat/server-deadlines-web-push` y sus tres commits no estuvieron disponibles en el repositorio público durante este corte. Si tu checkout los contiene, revisá el diff con `main`, confirmá la configuración efectiva, ejecutá los controles y actualizá esta tabla al integrar.

## 2. Contrato de producto

### Acceso y roles

- **Empleado.** Comparte la pantalla de inicio de sesión con Administración. En la demo, entra con un correo de un dominio autorizado y la app crea su cuenta al primer ingreso. El dominio inicial es `kopiustech.com`. El empleado accede a sus propios pedidos y avisos.
- **Administración.** El correo administrador requiere contraseña. La cuenta inicial se crea al arrancar una base nueva. Administración gestiona pedidos propios y ajenos, menú, calendario, envíos, recordatorios y dominios autorizados.
- **Uso real.** Evaluar Microsoft Entra ID u otra identidad corporativa. Preservar el historial al vincular cuentas y definir altas, bajas y revocación de sesiones. La gestión individual de empleados, prevista en el alcance inicial, queda pendiente. `main` gestiona dominios y crea cuentas de empleado al iniciar sesión.

### Pedido, estados y permisos

- Pedir almuerzo es opcional. Si la persona no quiere pedir, deja la jornada sin pedido. Puede pedir por adelantado para una fecha habilitada dentro de la anticipación configurada.
- Hay un pedido por persona y fecha, con un plato y una elección por cada grupo obligatorio. La aclaración es opcional, admite hasta **250 caracteres** y está sujeta a disponibilidad. No garantiza ausencia de alérgenos.
- La revisión previa muestra fecha, plato, opciones y aclaración. El historial identifica pedidos futuros, anteriores y cancelados y permite filtrar por fecha, plato y estado.
- En **«Mi pedido»**, ambos roles pueden crear, editar o cancelar antes del cierre. Al llegar a la hora límite, el servidor bloquea esas acciones, incluso si la revisión ya estaba abierta. Una jornada inhabilitada tampoco admite pedidos personales.
- En **«Pedidos»**, Administración conserva la excepción fuera de horario para pedidos propios y ajenos. El servidor verifica que se use el flujo administrativo autorizado.
- **«Confirmado» corresponde al pedido individual.** La expresión histórica «fecha confirmada» se refería a una jornada cuyo límite ya venció. La jornada puede estar «No habilitada», «Abierta», «Cerrada» o «Reabierta». Confirmar un pedido o registrar un envío no agrega un estado de jornada.

### Calendario y cierre

- La configuración inicial vigente habilita **martes y jueves**, con cierre a las **13:00 del día anterior** y **30 días de anticipación**. Los días, horarios y anticipación son configurables. La referencia es la hora real de Buenos Aires.
- Las excepciones pueden habilitar o deshabilitar una fecha o cambiar su plazo. Tienen prioridad sobre la semana base. Cuando se deshabilita una jornada con pedidos confirmados, se pide confirmación y se avisa a las personas afectadas.
- Una reapertura requiere un nuevo plazo futuro y anterior a la fecha de entrega. Si ya hay un envío registrado, Administración recibe una advertencia. El envío queda desactualizado si posteriormente cambia el listado.
- La hora de las **11:00**, el reloj de demostración y los empleados precargados con pedidos pertenecen a etapas anteriores. Una base compartida nueva arranca con el catálogo actual y el historial vacío.

### Menú, variantes y cambios de catálogo

- El menú es compartido entre las jornadas habilitadas. Administración configura platos, grupos de opciones, alternativas y categorías. Puede cambiar el nombre y la foto de una categoría. Si no carga una imagen nueva, se conserva la existente. La edición mantiene los platos vinculados y evita nombres duplicados.
- **Milanesas:** ternera, pollo y berenjena son platos separados. Cada una lleva preparación común o napolitana y un acompañamiento. Carne al horno y pechuga grillé también llevan acompañamiento. Las opciones iniciales son papas al horno, puré de papas, puré de calabaza y ensalada de lechuga, zanahoria y tomate.
- **Pastas y salteados:** ñoquis y tallarines llevan salsa. Los salteados de pollo, carne y veggie son platos separados. Se mantienen **Wraps**, **Tartas** y **Tortillas y Pasteles**, antes «Caseros».
- Al renombrar o quitar una opción, conservá la selección original de los pedidos confirmados. Al editar un pedido, preservá la posibilidad de mantener esa selección o elegir una opción vigente, según corresponda. Desactivar un plato lo retira de nuevos pedidos y advierte si tiene pedidos futuros.

### Recordatorios y avisos

- El Dashboard ofrece **«Recordar a pendientes»** para la fecha seleccionada mientras la jornada admite pedidos y hay personas sin pedido. El recordatorio confirmado en `main` es un aviso interno.
- Los recordatorios automáticos iniciales se programan **60 y 15 minutos antes del cierre** y se pueden ajustar. Los avisos internos cubren confirmaciones, cambios, cancelaciones, reaperturas y eventos de cierre o envío según el perfil.
- Cuando se integre **Web Push**, la suscripción debe ser voluntaria y por dispositivo. Antes de despachar, verificá que la cuenta siga habilitada, que el empleado siga sin pedido vigente y que el plazo siga abierto. La cuenta se vincula en el servidor y el aviso contiene solo la fecha. La entrega con pestaña cerrada requiere una prueba real.
- **Caso a revisar:** quitar un dominio bloquea las sesiones de sus empleados, pero `main` carga esas cuentas como activas en el espacio de trabajo. Pueden seguir figurando entre las personas sin pedido. Cubrir este caso al unificar el cálculo de elegibilidad de los avisos.

### Catering, exportación e historial

- La pantalla se llama **«Enviar pedido»**. El envío manual requiere revisión y confirmación. El automático es configurable y está habilitado en la configuración inicial. **Ambos son simulados.** El correo real de recuperación de contraseña es un flujo independiente.
- El listado excluye cancelados. El TXT se puede revisar, copiar o descargar. El XLSX incluye las hojas **Pedidos** y **Resumen**. El detalle conserva nombre, plato con opciones y aclaración. El resumen agrupa las cantidades por combinación.
- El historial conserva la versión registrada, con fecha, destinatarios, cantidad, tipo y estado. Si cambia el listado vigente después de un envío exitoso, se marca **Desactualizado**. Al corregir la deduplicación, comparar con el **último envío exitoso**. Si el listado pasó de A a B y vuelve a A, el A anterior no debe impedir registrar el listado vigente.

### Experiencia de uso

- Español de Argentina, fechas locales, horario de 24 horas y navegación usable en escritorio y móvil.
- El **Dashboard** prioriza el estado de la jornada y sus acciones. **«Mi pedido»** muestra primero la selección confirmada y facilita volver al menú al modificar. En móvil, mantené accesible la revisión del pedido.
- En **«Pedidos»**, el buscador queda a mano. La vista móvil prioriza empleado, plato, estado y edición, e indica si el pedido tiene aclaración. Conservá el acceso al detalle, el foco y la navegación por teclado.

## 3. Arranque local

Node 24 es la referencia de CI. El manifiesto declara Node 22.13 o superior. Desde la raíz del repo:

```powershell
node --version
npm ci
# Ejecutar solo si todavía no existe .env
Copy-Item .env.example .env
# Completar ADMIN_EMAIL y ADMIN_PASSWORD para una base nueva
npm run build
npm start
```

Abrí [http://127.0.0.1:4173](http://127.0.0.1:4173). Para trabajar con recarga automática, iniciá `npm run dev` en otra terminal y mantené activo el backend. Si cambiás el puerto, alineá `PORT`, `APP_URL` y `$env:PORT` en la terminal donde inicies Vite.

| Configuración | Uso |
| --- | --- |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Crean el administrador inicial en una base nueva. Cambiarlas después no modifica esa cuenta. La recuperación permite cambiar la contraseña. |
| `ADMIN_FIRST`, `ADMIN_LAST` | Nombre y apellido del administrador inicial. |
| `HOST`, `PORT`, `APP_URL` | Interfaz de escucha, puerto y URL pública. El valor local por defecto es `127.0.0.1:4173`. La URL pública interviene en los enlaces de recuperación, las cookies y el control de origen. Usá HTTPS para acceso remoto. |
| `DATA_DIR` | Directorio persistente. El valor por defecto es `backend/data`, con `kopius.sqlite` y el outbox local cuando corresponde. |
| `MAIL_MODE`, `MAIL_FROM`, `RESEND_API_KEY` | `outbox` guarda los correos de recuperación localmente. `resend` permite su entrega real al buzón. |
| `KOPIUS_BROWSER` | Ruta al ejecutable de Chromium cuando las pruebas no lo encuentran automáticamente. |

Para la rama de Web Push se reportaron `PUSH_SUBJECT`, `PUSH_PUBLIC_KEY` y `PUSH_PRIVATE_KEY`. Confirmá esas variables en el checkout que lo implemente. Guardá la clave privada fuera del repositorio y evitá registrar suscripciones en logs.

## 4. Arquitectura y rutas

| Capa | Responsabilidad |
| --- | --- |
| HTTP y frontend | `backend/server.cjs` sirve el build de React y enruta la API. `backend/http.cjs` maneja JSON y origen. `vite.config.js` conecta el frontend de desarrollo con el backend local. |
| Identidad | `backend/auth/` implementa login, sesiones, dominios y recuperación. El dominio de correo declarado identifica el acceso de demo y no acredita quién controla el buzón. |
| API y estado | `backend/workspace.cjs` aplica permisos, filtra por perfil y guarda el estado administrativo con versión. Un guardado concurrente con una versión vieja devuelve un conflicto. |
| Persistencia | SQLite tiene tablas propias para cuentas, sesiones y tokens. Menú, calendario, pedidos, avisos y envíos se guardan en el JSON versionado de `workspace`. |
| Dominio | `frontend/src/domain/` contiene reglas compartidas con el servidor. `delivery-plans.js` resuelve la jornada, `orders.js` aplica las reglas del pedido y `deadlines.js` y `catering.js` procesan plazos y envíos simulados. |
| Interfaz y exportación | `frontend/src/app/` coordina estado, eventos, navegación y refresco. `frontend/src/features/` agrupa pantallas y `frontend/src/domain/exports/` genera el XLSX. |

### Rutas para diagnosticar

- `GET /api/health` verifica que el servidor responda. Para comprobar la operación completa, probá también login y carga de datos.
- `GET /api/workspace` devuelve el estado filtrado. En el `main` auditado también puede persistir resultados del procesamiento de plazos.
- `PUT /api/workspace` guarda el estado general desde Administración con una versión.
- `POST /api/workspace/my-order` aplica los permisos y el cierre para el pedido propio. `POST /api/workspace/order` usa el flujo administrativo. `POST /api/workspace/read-notices` marca avisos de la propia cuenta.

## 5. Diagnóstico y recuperación

| Síntoma | Qué comprobar |
| --- | --- |
| Vite devuelve `ECONNREFUSED` | Comprobá que el backend esté activo, que responda `/api/health` y que los puertos coincidan. |
| Falta el frontend al arrancar | Corré `npm run build` y confirmá que exista `frontend/dist/index.html`. |
| Un correo no puede entrar | Revisá el dominio completo en Configuración. Una lista vacía bloquea el acceso de empleados. El administrador usa contraseña. |
| No llega la recuperación | Con `outbox`, revisá `DATA_DIR/outbox`. En remoto, verificá remitente, modo de correo y `APP_URL`. El enlace vence a los 30 minutos. |
| Una entrega futura figura cerrada | Revisá el plazo efectivo, la excepción y la reapertura. La configuración por defecto cierra el día anterior. |
| Guardar devuelve 409 | Recargá el estado, revisá la edición concurrente y aplicá únicamente el cambio que corresponda. |
| El cierre se registra al abrir la app | Es coherente con el procesamiento por solicitud en el `main` auditado. En un checkout con scheduler, verificá que el servidor y su tarea periódica estén activos. |
| Web Push no llega | En la rama que lo incluye, revisá VAPID, origen seguro, permiso, suscripción, compatibilidad del navegador y jornada abierta sin pedido. Usá una prueba real para comprobar la entrega. |

### Copia y restauración

Registrá el commit desplegado y la ubicación de `DATA_DIR`. Antes de migrar, guardá una copia recuperable fuera del directorio activo. Para una copia manual, detené el servidor y conservá la base junto con sus archivos auxiliares si existen. Si el servicio sigue activo, usá un mecanismo de backup consistente de SQLite.

Probá la restauración en un `DATA_DIR` aislado. Verificá login, pedidos con opciones, categorías con fotos e historial de envíos. Antes de restaurar el entorno real, preservá el estado actual y documentá qué cambios posteriores a la copia podrían perderse.

## 6. Validación antes de integrar

Corré `npm run lint`, `npm run test:model`, `npm run build` y `npm test`. La suite completa usa Chromium con una base aislada y reloj controlado. Anotá los resultados reales en el PR y detallá cualquier recorrido que no pudiste comprobar.

1. **Empleado.** Elegí una fecha futura desde «Próximos pedidos», configurá un plato, confirmá y recargá. Verificá fecha, opciones y aclaración.
2. **Administración.** Abrí ese pedido, descargá el XLSX y registrá un envío simulado. Contrastá detalle, cantidades e historial.
3. **Hora límite.** Probá el instante exacto y una revisión abierta antes del cierre. Verificá el bloqueo en «Mi pedido» para ambos roles y la excepción en «Pedidos».
4. **Scheduler.** En la rama correspondiente, comprobá cierre sin solicitudes, recuperación tras reinicio, ausencia de duplicados, secuencia A → B → A y GET sin escrituras.
5. **Web Push.** Separá la prueba con transporte simulado de la entrega real. Activá el permiso, dejá una jornada abierta sin pedido y cerrá la pestaña. Verificá que llegue un aviso y abra la fecha correcta. Probá también pedido ya confirmado, baja de la suscripción y jornada vencida.

## 7. Continuidad

1. **Integrar y validar cierre y Web Push.** Revisar el diff de la rama, ejecutar CI y confirmar recepción real con pestaña cerrada.
2. **Mover operaciones administrativas al servidor.** Empezar por envíos y calendario, seguir con catálogo y recordatorios. Agregar detección de conflictos por pedido y registrar quién hizo cada cambio.
3. **Ordenar datos y rendimiento.** Separar pedidos, envíos e imágenes del JSON general y reducir la descarga repetida del estado. Mantener SQLite mientras cubra la operación. Evaluar PostgreSQL según el despliegue y sus necesidades de operación.
4. **Mejorar legibilidad.** Separar responsabilidades del dominio y simplificar el frontend por flujo. Incorporar JSDoc y validación de tipos gradualmente.
5. **Preparar el uso real.** Integrar identidad corporativa, definir altas, bajas y permisos, y revisar sesiones, proxy, encabezados, límites de intentos, logs, arranque y apagado. Probar backups y restauración antes de migrar o alojar datos reales.

Mantené el arranque básico en `README.md`, las instrucciones de trabajo en `CLAUDE.md` y las reglas, los procedimientos y el estado de integración en este handover.