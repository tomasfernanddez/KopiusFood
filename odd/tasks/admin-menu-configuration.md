# Administration menu configuration
Branch: `better-ux` | Delivery: ask-on-risk (local) | Runner: `npm test`
Forecast: ~780 authored changed lines across the integrated menu work and photo.

## Specs
### S1 — Usar la nueva foto de Tartas

- Buscá la imagen de Tartas en `C:\Users\TomasFernandez\Downloads\fotos-comida`.
- Identificá el archivo por su nombre y, si hace falta, por su contenido. Si hay varias imágenes que podrían ser la correcta, preguntame cuál usar.
- Incorporá la imagen a los recursos del proyecto y usala en el selector de categorías de Tartas, como ya se hizo con Wraps. La ruta de Downloads es el origen de la imagen. La app debe poder mostrarla en cualquier equipo y después de publicar el proyecto.
- Verificá que la foto se vea en las vistas donde aparece esa categoría.

### S2 — Configurar opciones por producto desde «Menú»

En los formularios «Crear plato» y «Editar plato», agregá una sección plegable llamada «Opciones del plato». El administrador tiene que poder agregar, editar y quitar grupos de opciones y las alternativas de cada grupo.

Ejemplo para «Milanesa de ternera»:

- **Preparación** → Común, A la napolitana.
- **Acompañamiento** → Papas al horno, Puré de papas, Puré de calabaza, Ensalada de lechuga, zanahoria y tomate.

Comportamiento esperado:

- Cada grupo tiene un nombre y opciones configurables. Reutilizá esta misma estructura para otros casos, como «Salsa» en ñoquis o tallarines.
- El empleado elige una opción por cada grupo configurado antes de revisar el pedido. Los platos sin grupos mantienen el flujo actual.
- Mostrá los mismos grupos cuando el administrador carga o modifica un pedido por un empleado. Validá las opciones en el flujo de guardado de ambos perfiles.
- Reutilizá los selectores que ya aparecen al pedir una milanesa. Los grupos actuales deben poder verse y editarse desde «Menú» en instalaciones nuevas y existentes.
- Evitá grupos sin nombre o sin opciones y alternativas duplicadas dentro de un grupo.
- Conservá identificadores estables al renombrar grupos u opciones. Los pedidos ya confirmados deben conservar lo que se eligió, incluso si después se renombra o quita una opción del menú. Si se edita un pedido existente, permití conservar su selección original o elegir una opción vigente.
- Mostrá la selección completa en la revisión, el pedido confirmado, las exportaciones y el envío al catering, usando el flujo existente.

### S3 — Crear categorías con foto desde «Menú»

- Agregá una acción «Crear categoría» junto a «Crear plato». El formulario debe permitir ingresar el nombre, elegir una imagen desde el equipo y verla antes de guardar.
- Validá el nombre y evitá categorías duplicadas por mayúsculas o espacios. Validá el archivo y mostrá un error claro si no se puede cargar.
- Guardá la categoría y su foto mediante la persistencia de la app. Deben seguir disponibles después de recargar, iniciar sesión de nuevo o usar la app desde otro equipo.
- La categoría nueva debe aparecer en el selector de «Crear plato» y «Editar plato» aunque todavía esté vacía. En el menú del empleado, debe aparecer con su foto cuando tenga al menos un plato activo.
- Mantené disponibles las categorías y fotos existentes. Limitá la creación de categorías y la edición de opciones al rol administrador.

### S4 — Verificación

- Confirmá que Tartas muestre la foto tomada de `fotos-comida`.
- Creá una categoría de prueba con foto desde «Menú», asignale un plato activo y verificá que aparezca para un empleado y siga disponible al recargar.
- Editá una milanesa desde «Menú», configurá «Preparación» y «Acompañamiento» y verificá ambas opciones al pedir como empleado y al cargar un pedido como administrador.
- Comprobá que un pedido confirmado conserve su selección previa después de renombrar o quitar una opción del catálogo.
- Corré `npm test` e indicá qué probaste en la app y qué quedó pendiente.

## Tasks
- [x] T1 · S1, S4 · Inline · Commit `d870df4`
- [x] T2 · S2–S4 · Inline (shared menu forms and persistence) · Commit `:/feat: configure the administration menu` · Risk: items 1 and 2 (stored catalog and role-gated uploads)

## Log
### L1 — Original request
# Kopius Food — Foto de Tartas y configuración del menú desde Administración

Trabajá sobre la versión actual del proyecto. Conservá la interfaz compacta y reutilizá los formularios, las validaciones y la persistencia existentes.

## 1. Usar la nueva foto de Tartas

- Buscá la imagen de Tartas en `C:\Users\TomasFernandez\Downloads\fotos-comida`.
- Identificá el archivo por su nombre y, si hace falta, por su contenido. Si hay varias imágenes que podrían ser la correcta, preguntame cuál usar.
- Incorporá la imagen a los recursos del proyecto y usala en el selector de categorías de Tartas, como ya se hizo con Wraps. La ruta de Downloads es el origen de la imagen. La app debe poder mostrarla en cualquier equipo y después de publicar el proyecto.
- Verificá que la foto se vea en las vistas donde aparece esa categoría.

## 2. Configurar opciones por producto desde «Menú»

En los formularios «Crear plato» y «Editar plato», agregá una sección plegable llamada «Opciones del plato». El administrador tiene que poder agregar, editar y quitar grupos de opciones y las alternativas de cada grupo.

Ejemplo para «Milanesa de ternera»:

- **Preparación** → Común, A la napolitana.
- **Acompañamiento** → Papas al horno, Puré de papas, Puré de calabaza, Ensalada de lechuga, zanahoria y tomate.

Comportamiento esperado:

- Cada grupo tiene un nombre y opciones configurables. Reutilizá esta misma estructura para otros casos, como «Salsa» en ñoquis o tallarines.
- El empleado elige una opción por cada grupo configurado antes de revisar el pedido. Los platos sin grupos mantienen el flujo actual.
- Mostrá los mismos grupos cuando el administrador carga o modifica un pedido por un empleado. Validá las opciones en el flujo de guardado de ambos perfiles.
- Reutilizá los selectores que ya aparecen al pedir una milanesa. Los grupos actuales deben poder verse y editarse desde «Menú» en instalaciones nuevas y existentes.
- Evitá grupos sin nombre o sin opciones y alternativas duplicadas dentro de un grupo.
- Conservá identificadores estables al renombrar grupos u opciones. Los pedidos ya confirmados deben conservar lo que se eligió, incluso si después se renombra o quita una opción del menú. Si se edita un pedido existente, permití conservar su selección original o elegir una opción vigente.
- Mostrá la selección completa en la revisión, el pedido confirmado, las exportaciones y el envío al catering, usando el flujo existente.

## 3. Crear categorías con foto desde «Menú»

- Agregá una acción «Crear categoría» junto a «Crear plato». El formulario debe permitir ingresar el nombre, elegir una imagen desde el equipo y verla antes de guardar.
- Validá el nombre y evitá categorías duplicadas por mayúsculas o espacios. Validá el archivo y mostrá un error claro si no se puede cargar.
- Guardá la categoría y su foto mediante la persistencia de la app. Deben seguir disponibles después de recargar, iniciar sesión de nuevo o usar la app desde otro equipo.
- La categoría nueva debe aparecer en el selector de «Crear plato» y «Editar plato» aunque todavía esté vacía. En el menú del empleado, debe aparecer con su foto cuando tenga al menos un plato activo.
- Mantené disponibles las categorías y fotos existentes. Limitá la creación de categorías y la edición de opciones al rol administrador.

## Verificación

- Confirmá que Tartas muestre la foto tomada de `fotos-comida`.
- Creá una categoría de prueba con foto desde «Menú», asignale un plato activo y verificá que aparezca para un empleado y siga disponible al recargar.
- Editá una milanesa desde «Menú», configurá «Preparación» y «Acompañamiento» y verificá ambas opciones al pedir como empleado y al cargar un pedido como administrador.
- Comprobá que un pedido confirmado conserve su selección previa después de renombrar o quitar una opción del catálogo.
- Corré `npm test` e indicá qué probaste en la app y qué quedó pendiente.

### L2 — Exploration
The original recipe definitions and `dishName` snapshots can be retained. Optional per-dish option definitions override built-ins without bulk rewriting orders. The workspace is server-owned SQLite state; its existing admin-only write route needs to validate these new fields and expose category photos in the employee projection. The Downloads asset was uniquely identified as `tartas.jpg`. CodeGraph failed; source reads used. RDD remains off.

### L3 — Tartas photo
RED: `npm run test:model` found the old `/assets/empanadas.jpg` mapping. GREEN: `npm test` passed; the copied file matches the source hash and loads in both browser menus.

### L4 — Menu configuration verification
RED: the option probe read the built-in recipe instead of the configured groups, and the isolated API accepted a duplicate category (200 rather than 400). GREEN: the final `npm test` passed under Node 24.21.0 and Chromium. Browser coverage includes photo validation/preview, creation of a category and an active dish, image visibility across login and reload, and adding/editing/removing options with both order roles. API and domain tests cover exact unchanged SQLite state on rejected changes, admin-only writes, saved choices surviving edited options, stale review rejection, and selection text in TXT/XLSX and shipment preview. The independent reviewer found no structural blocker but its own isolated behavioral run stopped on fixture setup; the parent covered its listed data and permission invariants with the final API suite. No production deployment, physical second-device test, or live database changes. RDD remained off.
