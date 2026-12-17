# Kopius Food interface simplification
Branch: `better-ux` | Delivery: ask-on-risk (local only) | Runner: `npm test`
Forecast: ~500 authored changed lines across two reviewable slices.

## Specs
### S1 — Dashboard
- Reuní en un mismo encabezado el selector de fecha, el estado de la jornada y la hora límite. Destacá la cuenta regresiva cuando se acerque el cierre.
- Reemplazá las cuatro tarjetas de indicadores por un resumen compacto. Ejemplo: «6 pedidos confirmados · 4 personas sin pedido». Usá «Sin pedido» en lugar de «Pendientes», porque pedir almuerzo es opcional.
- Eliminá los totales duplicados de la vista principal. Dejá la distribución de platos disponible desde «Ver cantidades por plato».
- Mostrá una acción principal según el estado de la jornada y del envío:
  - Jornada abierta con personas sin pedido → «Ver personas sin pedido».
  - Jornada cerrada con envío pendiente → «Revisar envío».
  - Envío desactualizado → «Revisar cambios y reenviar». Esta acción debe llevar a la revisión previa al envío.
- Conservá accesibles las acciones secundarias, como gestionar pedidos, enviar recordatorios o reabrir la jornada, según cuándo correspondan.
### S2 — My order
- Mostrá arriba la **fecha de entrega seleccionada**, el estado del pedido y la hora límite. Usá «Hoy» únicamente cuando la fecha seleccionada coincida con el día actual.
- Si todavía no hay pedido y la jornada está abierta, mostrá el menú y permití elegir el plato. Mostrá las variantes y acompañamientos cuando se seleccione un plato que los requiera. Dejá las aclaraciones opcionales accesibles desde «Agregar una aclaración».
- En celular, mantené «Revisar pedido» visible mientras el usuario recorre el menú. Si falta completar una opción obligatoria, indicá cuál. Conservá la revisión y confirmación final.
- Si ya hay un pedido confirmado, mostrá primero el resumen con fecha, plato, variantes, acompañamiento y aclaraciones, según corresponda. Mientras se pueda editar, ofrecé «Modificar pedido» y «Cancelar pedido». Mostrá el menú al entrar en «Modificar pedido».
- Si la jornada cerró, mostrá el resumen del pedido, si existe, y explicá que la hora límite ya pasó. Si no hay fechas habilitadas, mostrá un estado vacío en lugar del menú.
- Mantené accesible el selector de fechas futuras.
### S3 — Order management
- **Gestión de pedidos.** Priorizá buscador, empleado, plato, estado y «Editar». En celular, dejá las fechas de carga y modificación, las aclaraciones completas y la cancelación en el detalle del pedido. Si hay una aclaración, mostrá un indicador visible en la fila.
### S4 — Catering
- **Catering.** Priorizá fecha de entrega, cantidad de pedidos, destinatarios, estado y acción de envío. Dejá el listado completo en «Ver listado» y agrupá los datos del proveedor en «Configuración». Conservá accesibles las exportaciones y el historial. Identificá claramente el envío como simulado y mantené la confirmación previa.
### S5 — Constraints and verification
- Conservá las reglas actuales de permisos, horarios, pedidos futuros, edición, cancelación y envíos simulados. Respetá las validaciones y los datos existentes.
- Mantené el español de Argentina, el diseño responsive, los temas existentes y la navegación por teclado. Usá los estilos del proyecto y reducí la cantidad de paneles, etiquetas y textos repetidos.
- Ejecutá las verificaciones disponibles del repositorio. Comprobá en escritorio y celular el flujo de crear, revisar y modificar un pedido. Verificá también una jornada cerrada, una fecha futura y un envío desactualizado.
- Al terminar, resumí los cambios por pantalla e indicá qué verificaste y qué quedó sin verificar.

## Tasks
- [x] T1 · S1–S2, S5 · Inline · `cb86914`
- [x] T2 · S3–S5 · Inline · Commit `:/^feat: simplify order management and catering# Kopius Food interface simplification
Branch: `better-ux` | Delivery: ask-on-risk (local only) | Runner: `npm test`
Forecast: ~500 authored changed lines across two reviewable slices.

## Specs
### S1 — Dashboard
- Reuní en un mismo encabezado el selector de fecha, el estado de la jornada y la hora límite. Destacá la cuenta regresiva cuando se acerque el cierre.
- Reemplazá las cuatro tarjetas de indicadores por un resumen compacto. Ejemplo: «6 pedidos confirmados · 4 personas sin pedido». Usá «Sin pedido» en lugar de «Pendientes», porque pedir almuerzo es opcional.
- Eliminá los totales duplicados de la vista principal. Dejá la distribución de platos disponible desde «Ver cantidades por plato».
- Mostrá una acción principal según el estado de la jornada y del envío:
  - Jornada abierta con personas sin pedido → «Ver personas sin pedido».
  - Jornada cerrada con envío pendiente → «Revisar envío».
  - Envío desactualizado → «Revisar cambios y reenviar». Esta acción debe llevar a la revisión previa al envío.
- Conservá accesibles las acciones secundarias, como gestionar pedidos, enviar recordatorios o reabrir la jornada, según cuándo correspondan.
### S2 — My order
- Mostrá arriba la **fecha de entrega seleccionada**, el estado del pedido y la hora límite. Usá «Hoy» únicamente cuando la fecha seleccionada coincida con el día actual.
- Si todavía no hay pedido y la jornada está abierta, mostrá el menú y permití elegir el plato. Mostrá las variantes y acompañamientos cuando se seleccione un plato que los requiera. Dejá las aclaraciones opcionales accesibles desde «Agregar una aclaración».
- En celular, mantené «Revisar pedido» visible mientras el usuario recorre el menú. Si falta completar una opción obligatoria, indicá cuál. Conservá la revisión y confirmación final.
- Si ya hay un pedido confirmado, mostrá primero el resumen con fecha, plato, variantes, acompañamiento y aclaraciones, según corresponda. Mientras se pueda editar, ofrecé «Modificar pedido» y «Cancelar pedido». Mostrá el menú al entrar en «Modificar pedido».
- Si la jornada cerró, mostrá el resumen del pedido, si existe, y explicá que la hora límite ya pasó. Si no hay fechas habilitadas, mostrá un estado vacío en lugar del menú.
- Mantené accesible el selector de fechas futuras.
### S3 — Order management
- **Gestión de pedidos.** Priorizá buscador, empleado, plato, estado y «Editar». En celular, dejá las fechas de carga y modificación, las aclaraciones completas y la cancelación en el detalle del pedido. Si hay una aclaración, mostrá un indicador visible en la fila.
### S4 — Catering
- **Catering.** Priorizá fecha de entrega, cantidad de pedidos, destinatarios, estado y acción de envío. Dejá el listado completo en «Ver listado» y agrupá los datos del proveedor en «Configuración». Conservá accesibles las exportaciones y el historial. Identificá claramente el envío como simulado y mantené la confirmación previa.
### S5 — Constraints and verification
- Conservá las reglas actuales de permisos, horarios, pedidos futuros, edición, cancelación y envíos simulados. Respetá las validaciones y los datos existentes.
- Mantené el español de Argentina, el diseño responsive, los temas existentes y la navegación por teclado. Usá los estilos del proyecto y reducí la cantidad de paneles, etiquetas y textos repetidos.
- Ejecutá las verificaciones disponibles del repositorio. Comprobá en escritorio y celular el flujo de crear, revisar y modificar un pedido. Verificá también una jornada cerrada, una fecha futura y un envío desactualizado.
- Al terminar, resumí los cambios por pantalla e indicá qué verificaste y qué quedó sin verificar.

## Tasks
- [x] T1 · S1–S2, S5 · Inline · `cb86914`


## Log
### L1 — Original request
# Simplificar la interfaz de Kopius Food

Trabajá sobre el repositorio https://github.com/tomasfernanddez/KopiusFood. Quiero que implementes una mejora de UX/UI para reducir la cantidad de información visible y hacer evidente la acción principal de cada pantalla, especialmente en el celular.

Revisá primero cómo funcionan los componentes y estados actuales. Reutilizá el diseño, los componentes y la lógica del proyecto. Priorizá el Dashboard y Mi pedido. Después aplicá los ajustes de Gestión de pedidos y Catering.

## 1. Dashboard de administración

- Reuní en un mismo encabezado el selector de fecha, el estado de la jornada y la hora límite. Destacá la cuenta regresiva cuando se acerque el cierre.
- Reemplazá las cuatro tarjetas de indicadores por un resumen compacto. Ejemplo: «6 pedidos confirmados · 4 personas sin pedido». Usá «Sin pedido» en lugar de «Pendientes», porque pedir almuerzo es opcional.
- Eliminá los totales duplicados de la vista principal. Dejá la distribución de platos disponible desde «Ver cantidades por plato».
- Mostrá una acción principal según el estado de la jornada y del envío:
  - Jornada abierta con personas sin pedido → «Ver personas sin pedido».
  - Jornada cerrada con envío pendiente → «Revisar envío».
  - Envío desactualizado → «Revisar cambios y reenviar». Esta acción debe llevar a la revisión previa al envío.
- Conservá accesibles las acciones secundarias, como gestionar pedidos, enviar recordatorios o reabrir la jornada, según cuándo correspondan.

## 2. Mi pedido

- Mostrá arriba la **fecha de entrega seleccionada**, el estado del pedido y la hora límite. Usá «Hoy» únicamente cuando la fecha seleccionada coincida con el día actual.
- Si todavía no hay pedido y la jornada está abierta, mostrá el menú y permití elegir el plato. Mostrá las variantes y acompañamientos cuando se seleccione un plato que los requiera. Dejá las aclaraciones opcionales accesibles desde «Agregar una aclaración».
- En celular, mantené «Revisar pedido» visible mientras el usuario recorre el menú. Si falta completar una opción obligatoria, indicá cuál. Conservá la revisión y confirmación final.
- Si ya hay un pedido confirmado, mostrá primero el resumen con fecha, plato, variantes, acompañamiento y aclaraciones, según corresponda. Mientras se pueda editar, ofrecé «Modificar pedido» y «Cancelar pedido». Mostrá el menú al entrar en «Modificar pedido».
- Si la jornada cerró, mostrá el resumen del pedido, si existe, y explicá que la hora límite ya pasó. Si no hay fechas habilitadas, mostrá un estado vacío en lugar del menú.
- Mantené accesible el selector de fechas futuras.

## 3. Gestión de pedidos y Catering

- **Gestión de pedidos.** Priorizá buscador, empleado, plato, estado y «Editar». En celular, dejá las fechas de carga y modificación, las aclaraciones completas y la cancelación en el detalle del pedido. Si hay una aclaración, mostrá un indicador visible en la fila.
- **Catering.** Priorizá fecha de entrega, cantidad de pedidos, destinatarios, estado y acción de envío. Dejá el listado completo en «Ver listado» y agrupá los datos del proveedor en «Configuración». Conservá accesibles las exportaciones y el historial. Identificá claramente el envío como simulado y mantené la confirmación previa.

## Alcance y verificación

- Conservá las reglas actuales de permisos, horarios, pedidos futuros, edición, cancelación y envíos simulados. Respetá las validaciones y los datos existentes.
- Mantené el español de Argentina, el diseño responsive, los temas existentes y la navegación por teclado. Usá los estilos del proyecto y reducí la cantidad de paneles, etiquetas y textos repetidos.
- Ejecutá las verificaciones disponibles del repositorio. Comprobá en escritorio y celular el flujo de crear, revisar y modificar un pedido. Verificá también una jornada cerrada, una fecha futura y un envío desactualizado.
- Al terminar, resumí los cambios por pantalla e indicá qué verificaste y qué quedó sin verificar.

### L2 — Exploration
Existing browser tests use local headless Chromium and a temporary SQLite fixture. The current send action already opens a preview before committing. RDD is disabled by the global preference.

### L3 — Primary flows and administration RED
Dashboard passed at 1300, 1024, 768 and 390 px. Personal order passed create, review, reload and edit on mobile; desktop passed selecting a later date, creating, reviewing, editing and cancelling. The next run stopped at the new administration search assertion before implementation: typing into the existing search field did not update results.

### L4 — Final verification
`npm test` passed (Node 24.21.0 and local headless Chromium). It checks mobile and desktop create/review/edit, cancellation, future delivery selection, closed delivery with a saved personal order, no enabled delivery dates, urgent countdown, the Dashboard's three contextual actions, keyboard activation of the quantities disclosure, mobile management search and detail, stale shipment preview and explicit simulated confirmation, and TXT/XLSX downloads. The final mobile table check found no horizontal overflow at 390 px. `git diff --check` passed. No physical device or screen-reader pass. RDD was off; no native review started. Local delivery only.
