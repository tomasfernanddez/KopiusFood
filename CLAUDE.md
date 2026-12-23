# Kopius Food — Instrucciones para agentes

## Antes de editar

- Leé [README.md](README.md) para el arranque y [HANDOVER.md](HANDOVER.md) para el contrato de producto, la arquitectura y la operación.
- Confirmá la rama, el commit y el estado del árbol de trabajo. Conservá los cambios ajenos. Cuando una descripción de implementación difiera del checkout, verificá el código y las pruebas de esa revisión. Si el código difiere de una decisión de negocio vigente, señalá la diferencia.
- Consultá `odd/tasks/` para entender decisiones anteriores. Si una tarea histórica menciona una jornada «Confirmada», la aclaración posterior es que se refería al **vencimiento de la hora límite**. Conservá esa interpretación.

## Dónde trabajar

| Área | Ubicación |
| --- | --- |
| Login unificado, sesiones y dominios | `backend/auth/`, `frontend/src/features/session/` |
| API, permisos y persistencia | `backend/server.cjs`, `backend/http.cjs`, `backend/workspace.cjs`, `backend/database.cjs` |
| Jornadas, plazos, pedidos y avisos | `frontend/src/domain/`, `frontend/src/features/calendar/`, `frontend/src/features/orders/`, `frontend/src/features/notices/` |
| Catálogo, variantes y fotos | `frontend/src/domain/catalog.js`, `frontend/src/domain/menu-configuration.js`, `backend/menu-configuration.cjs`, `frontend/src/features/menu/` |
| Estado, navegación y eventos | `frontend/src/app/mount.jsx`, `frontend/src/app/store.js`, `frontend/src/app/navigation.js` |
| TXT, XLSX e historial de envíos | `frontend/src/features/catering/`, `frontend/src/domain/exports/` |
| Pruebas y CI | `acceptance.cjs`, `test/`, `.github/workflows/quality.yml` |

## Reglas que deben preservarse

- Pedir almuerzo es opcional. Hay un pedido por persona y fecha, con un plato y las opciones obligatorias de cada grupo. La aclaración es opcional y admite hasta 250 caracteres.
- Aplicá la hora de Buenos Aires y distinguí fecha de entrega de fecha límite. Validá el límite en el servidor aunque la revisión del pedido se haya abierto antes del cierre.
- En «Mi pedido», el cierre aplica a ambos roles. La excepción para operar fuera de horario pertenece al flujo administrativo de «Pedidos» y cubre pedidos propios y ajenos.
- Un pedido individual «Confirmado» sigue siendo editable mientras la jornada lo permita. Registrar un envío al catering no cierra la jornada.
- Validá permisos y filtrado de datos en el servidor. Las excepciones de calendario prevalecen sobre la configuración semanal.
- Conservá las elecciones originales y las referencias históricas al editar o desactivar platos, opciones o categorías.
- Los envíos al catering son simulados. Excluí los cancelados del listado. Conservá las versiones enviadas y marcá «Desactualizado» si el listado vigente difiere del último envío exitoso.
- El acceso por correo y dominio es el flujo de demo acordado. La identidad corporativa y la gestión individual de altas y bajas quedan para su propia etapa.

## Forma de trabajo

- Hacé cambios acotados por flujo. Reutilizá las validaciones compartidas y las transacciones existentes. Cuando cambie un contrato de API, revisá sus consumidores.
- Para migraciones, preservá IDs, referencias, pedidos futuros, opciones, fotos e historial. Probá la migración sobre una copia aislada.
- Conservá el español de Argentina, la legibilidad en móvil, la navegación por teclado y el foco de los diálogos.
- Usá datos aislados en las pruebas. Mantené `.env`, claves, tokens, cookies, suscripciones push y datos reales fuera de commits y logs.

## Verificación y entrega

Node 24 es la referencia de CI. Desde la raíz:

```powershell
npm ci
npm run lint
npm run test:model
npm run build
npm test
```

Si Chromium no se detecta, configurá `KOPIUS_BROWSER` con la ruta al ejecutable. Usá el reloj controlado de las pruebas para verificar los límites horarios. Agregá una regresión cuando la suite actual no cubra el error corregido.

En la entrega, indicá qué cambió, qué verificaste y qué quedó pendiente. Para Web Push, distinguí las pruebas con transporte simulado de la recepción real con la pestaña cerrada. Verificá la rama antes de describir una funcionalidad como integrada.