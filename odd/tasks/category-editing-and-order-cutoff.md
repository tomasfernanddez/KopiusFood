# Category editing and personal order cutoff
Branch: `fix/categorias-y-cierre-de-pedidos` | Local delivery | Runner: `npm test`
Forecast: ~500 authored lines across catalog, clock and order policy.

## Specs
- S1: «Editar categoría»; «Caseros» → «Tortillas y Pasteles». Preserve the photo unless replaced and keep existing dishes linked.
- S2: «Servicio de Catering» → «Pedido de la Jornada»; «Guardar catering» → «Guardar configuración».
- S3: Remove «Simular tiempo» and «Reloj de demostración»; restore real time and retain the configured timezone.
- S4: «Mi pedido» blocks create, update and cancel on disabled, closed or «Confirmada» days; «Confirmado» individual orders remain editable while open. Resolve the day-state mapping only if supported by the repository.
- S5: «Pedidos» retains authorized administrative operations for own and others’ orders, including shipment invalidation.

## Tasks
- [x] T1 · S1–S2 · inline · category editing, migration and copy · dcaa95c
- [x] T2 · S3 · inline · retire persisted and visible clock · dcaa95c
- [ ] T3 · S4–S5 · inline · implemented and verified except the pending Confirmada mapping · dcaa95c · Risk: item 2 (authorization)

## Log
### L1 — Original request

# Kopius Food — Edición de categorías, textos y permisos de Mi pedido

Trabajá sobre la versión actual de Kopius Food. Implementá los siguientes cambios y verificá los flujos como empleado y como administrador.

## 1. Menú de administración

- Agregá una acción «Editar categoría» en «Menú». El administrador debe poder cambiar el nombre y reemplazar la foto de una categoría existente. Si no elige una foto nueva, conservá la actual.
- Reutilizá el formulario de creación y sus validaciones. Al editar, evitá nombres duplicados y mantené la misma categoría vinculada a sus platos.
- Renombrá la categoría existente «Caseros» a «Tortillas y Pasteles». El pastel de papas y la tortilla de papas deben seguir en esa misma categoría. Aplicá el cambio tanto al catálogo inicial como a los datos ya guardados. Verificá el nombre nuevo en el menú del administrador y en el del empleado.

## 2. Textos de la interfaz

- En «Calendario y horarios» → «Configurar jornada», cambiá «Servicio de Catering» por «Pedido de la Jornada».
- En «Enviar pedido» → «Configuración», cambiá «Guardar catering» por «Guardar configuración».

## 3. Retirar el reloj de demostración

- Quitá el botón «Simular tiempo», el apartado «Reloj de demostración» de «Configuración» y cualquier indicador visible asociado.
- Verificá que, si quedó un reloj simulado activo en una instalación existente, la app vuelva a usar la fecha y hora reales para determinar la jornada y su cierre. Mantené la zona horaria configurada.

## 4. Hacer cumplir el cierre en «Mi pedido»

En «Mi Espacio» → «Mi pedido», tanto el empleado como el administrador deben quedar sujetos a las reglas de la jornada al gestionar su propio pedido.

- Bloqueá crear, modificar y cancelar si la fecha está inhabilitada, si se alcanzó o pasó la hora límite de esa jornada, o si la fecha está en estado «Confirmada».
- Revisá qué representa «Confirmada» en la implementación actual. Aplicá la regla al estado de la fecha o jornada correspondiente. El estado «Confirmado» del pedido individual es distinto: mientras la jornada esté abierta y dentro del horario, ese pedido sigue siendo editable. Si el repositorio no tiene un estado de jornada equivalente y la correspondencia es ambigua, completá los otros cambios y consultame ese punto.
- En una fecha bloqueada, mostrá el pedido existente en modo de consulta y explicá el motivo del bloqueo. Si todavía no hay pedido, mostrá el estado de la jornada sin ofrecer la opción de crear uno.
- Aplicá la validación también al guardar o cancelar en el servidor. Si un usuario abrió la pantalla o la revisión antes del cierre e intenta confirmar a la hora límite o después, el servidor debe rechazar la operación.

### Permiso administrativo en «Pedidos»

- Desde «Pedidos», el administrador conserva la posibilidad de crear, modificar o cancelar pedidos después del cierre o de la confirmación de la jornada, dentro de las demás reglas actuales.
- Esto debe funcionar tanto para pedidos de otros empleados como para el pedido del propio administrador gestionado desde «Pedidos».
- Usá el flujo administrativo autorizado por el servidor para distinguir ambas operaciones. El rol de administrador por sí solo no debe habilitar esa excepción en «Mi pedido».
- Conservá el comportamiento vigente que marca un envío como desactualizado cuando se modifica un pedido después de enviarlo.

## Verificación

- Editá el nombre y la foto de una categoría y comprobá que sus platos sigan vinculados después de recargar.
- Verificá el nombre «Tortillas y Pasteles», los dos textos actualizados y que el reloj de demostración ya no aparezca.
- En «Mi pedido», probá crear, modificar y cancelar como empleado y como administrador antes del cierre, al llegar a la hora límite y después. Probá también una jornada confirmada y una revisión abierta antes del cierre que se intenta confirmar después.
- En «Pedidos», comprobá que un administrador pueda operar fuera de horario sobre un pedido ajeno y sobre el suyo.
- Ejecutá `npm test` y resumí los cambios, las pruebas realizadas y cualquier punto pendiente.

### L2 — Evidence and decisions
- Existing delivery statuses are Abierta, Reabierta, Cerrada and No habilitada. Shipment status and individual order status are separate. Confirmada is pending user mapping.
- Initial pre-edit run was blocked by Node not being available in the default runtime. The approved runner builds and executes the model, HTTP, and Chromium suites locally.
- Native receipt-driven review is globally off.
- npm test passed model checks, HTTP checks, and Chromium acceptance. npm run test:model and git diff --check also passed.
- The independent verifier confirmed the implemented flow, including boundary, role, photo retention, and idempotent migration probes.
- Code and regression coverage: dcaa95c. Delivery stays local. The single unit keeps the catalog, time migration, and order policy together with the shared acceptance harness. No rollout to a deployed database was attempted.
