# Reminders, order sending, and provider catalog
Branch: `better-ux` | Delivery: ask-on-risk (local) | Runner: `npm test`
Forecast: ~450 authored changed lines plus the supplied Wraps image.

## Specs
### S1 — Agregar «Recordar a pendientes» al Dashboard

- Restaurá la acción «Recordar a pendientes» en el Dashboard de administración como acción secundaria. Puede quedar junto a «Ver personas sin pedido» para evitar sumar otra tarjeta.
- Usá la fecha seleccionada en el Dashboard y reutilizá el flujo de recordatorio manual que ya existe. Si ya hay confirmación, respetala y mostrá la fecha y la cantidad de destinatarios.
- El recordatorio se dirige a empleados activos sin pedido vigente para esa fecha. Mostrá la acción cuando la jornada admita pedidos y haya destinatarios.
- Mostrá el resultado del recordatorio con el feedback existente. Conservá la configuración de los recordatorios automáticos y el comportamiento actual de las notificaciones.

### S2 — Renombrar «Catering» a «Enviar pedido»

- Cambiá el nombre visible de la sección en la navegación, el título de pantalla y los accesos que llevan a esa pantalla. Usá «Enviar pedido».
- Conservá el término «catering» donde se refiere al proveedor, sus datos o los destinatarios. Mantené «Historial de envíos» como nombre de la sección de historial.
- Reutilizá la ruta y las acciones actuales. Conservá la revisión, la confirmación y la indicación de que el envío es simulado.

### S3 — Actualizar y reclasificar el catálogo

Usá el listado de abajo como referencia para actualizar el catálogo del proveedor. Revisá primero los platos existentes, sus categorías y sus opciones. Corregí cada plato equivalente en su registro actual cuando sea posible y creá solo los que falten. Las categorías deben coincidir en el menú del empleado y en la gestión del menú del administrador.

#### Salteados

Los tres salteados son platos independientes.

- Salteado de arroz con vegetales oriental y pollo.
- Salteado de arroz con vegetales oriental veggie.
- Salteado de arroz con vegetales oriental y carne.

#### Pastas

- Lasaña de carne.
- Ñoquis de papa, con una salsa a elegir: tomate, parisienne, boloñesa o crema.
- Tallarines, con una salsa a elegir: tomate, parisienne, boloñesa o crema.

#### Carnes y pollo

- Carne al horno.
- Pechuga grillé.

Cada plato tiene un acompañamiento a elegir: papas al horno, puré de papas, puré de calabaza o ensalada de lechuga, zanahoria y tomate.

#### Milanesas

- Milanesa de ternera.
- Milanesa de pollo.
- Milanesa de berenjena.

En cada milanesa se elige una preparación, común o a la napolitana, y uno de los mismos cuatro acompañamientos de «Carnes y pollo». Consolidá las combinaciones del listado en esas opciones. Interpretá «puré» y «puré de papa» como «puré de papas». Tratá «Milanesa a la napolitana con puré de papas» como el duplicado de la combinación de ternera a la napolitana con puré de papas, según las otras líneas del listado.

#### Tartas

Todas son individuales e incluyen ensalada.

- Tarta de jamón y queso.
- Tarta de espinaca y queso.
- Tarta de zapallito.
- Tarta de choclo y queso.
- Tarta tricolor.
- Tarta de calabaza.
- Tarta de atún.

#### Caseros

- Tortilla de papas con ensalada.
- Pastel de papas.

#### Empanadas

- Empanadas de carne, porción de 3.
- Empanadas de jamón y queso, porción de 3.

#### Ensaladas

- Ensalada Pollo Thai — espinaca, pollo desmenuzado, tomates cherry, crutones y aderezo thai.
- Ensalada Panceta Crispy — lechuga morada, pollo en tiras, crocante de panceta, crutones y aderezo honey.
- Ensalada caprese.
- Ensalada César.
- Ensalada de zanahoria, huevo, tomate y choclo.
- Ensalada de lechuga, tomate, queso en cubos, zanahoria y huevo duro.
- Ensalada de zanahoria, lechuga, rúcula, choclo, palta y huevo con vinagreta.
- Ensalada de lechuga, rúcula, zanahoria, atún y palta.
- Ensalada de pasta — fideos, zanahoria, tomate, queso, rúcula, repollo y huevo duro. Va en «Ensaladas».

#### Sándwiches

Todos incluyen un sobrecito de mayonesa. Indicá eso en la descripción para mantener cortos los nombres.

- Sándwich de peceto, queso, lechuga y tomate.
- Sándwich de vacío, morrón y huevo a la plancha.
- Sándwich de vacío y coleslaw.
- Sándwich de pollo, palta y queso.
- Sándwich de vegetales, guacamole y queso.
- Sándwich de vegetales grillados.
- Sándwich de milanesa, queso, lechuga y tomate.
- Sándwich de jamón, queso, tomate y lechuga.
- Sándwich de jamón crudo, rúcula y queso.
- Sándwich de salame y queso.
- Sándwich de pollo, lechuga, palta y queso.

#### Wraps

Creá la categoría «Wraps» y usá el archivo adjunto `wraps.jpg` como imagen representativa en el selector de categorías. Guardalo con los assets del proyecto y registralo mediante el mismo mecanismo que usan las demás fotos de categorías.

- Wrap de verduras grilladas y queso.
- Wrap de pollo con queso, cebolla y morrón salteado.
- Wrap de vacío desmenuzado con queso, cebolla y morrón salteado.
- Wrap de atún, lechuga, huevo, palta y zanahoria.
- Wrap de pollo, palta y vegetales.

### S4 — Compatibilidad y verificación

- Aplicá los cambios del catálogo a instalaciones nuevas y existentes. Actualizar solo los datos iniciales no alcanza si la app ya tiene un catálogo cargado. Si hace falta una migración, hacela repetible sin generar duplicados.
- Preservá el historial de pedidos y envíos y los pedidos futuros ya confirmados. Si quedaron variantes antiguas duplicadas, reutilizá el flujo existente para retirarlas del menú de nuevos pedidos, conservando las referencias de los pedidos previos. Preservá los platos personalizados que haya creado administración.
- Verificá que las opciones de salsa, preparación y acompañamiento aparezcan solo donde corresponden y que la elección completa salga en la revisión del pedido y en las exportaciones.
- Ejecutá `npm test` y verificá en la app el recordatorio para la fecha seleccionada, el nombre «Enviar pedido», las categorías Tartas y Wraps, la foto de Wraps y un pedido de milanesa a la napolitana con acompañamiento.
- Al terminar, resumí los cambios, las equivalencias aplicadas al catálogo y las pruebas que pudiste correr.

La imagen de la categoría wraps está en C:\Users\TomasFernandez\Downloads\fotos-comida

## Tasks
- [x] T1 · S1–S2, S4 · Inline · Commit `629d23e`
Branch: `better-ux` | Delivery: ask-on-risk (local) | Runner: `npm test`
Forecast: ~450 authored changed lines plus the supplied Wraps image.

## Specs
### S1 — Agregar «Recordar a pendientes» al Dashboard

- Restaurá la acción «Recordar a pendientes» en el Dashboard de administración como acción secundaria. Puede quedar junto a «Ver personas sin pedido» para evitar sumar otra tarjeta.
- Usá la fecha seleccionada en el Dashboard y reutilizá el flujo de recordatorio manual que ya existe. Si ya hay confirmación, respetala y mostrá la fecha y la cantidad de destinatarios.
- El recordatorio se dirige a empleados activos sin pedido vigente para esa fecha. Mostrá la acción cuando la jornada admita pedidos y haya destinatarios.
- Mostrá el resultado del recordatorio con el feedback existente. Conservá la configuración de los recordatorios automáticos y el comportamiento actual de las notificaciones.

### S2 — Renombrar «Catering» a «Enviar pedido»

- Cambiá el nombre visible de la sección en la navegación, el título de pantalla y los accesos que llevan a esa pantalla. Usá «Enviar pedido».
- Conservá el término «catering» donde se refiere al proveedor, sus datos o los destinatarios. Mantené «Historial de envíos» como nombre de la sección de historial.
- Reutilizá la ruta y las acciones actuales. Conservá la revisión, la confirmación y la indicación de que el envío es simulado.

### S3 — Actualizar y reclasificar el catálogo

Usá el listado de abajo como referencia para actualizar el catálogo del proveedor. Revisá primero los platos existentes, sus categorías y sus opciones. Corregí cada plato equivalente en su registro actual cuando sea posible y creá solo los que falten. Las categorías deben coincidir en el menú del empleado y en la gestión del menú del administrador.

#### Salteados

Los tres salteados son platos independientes.

- Salteado de arroz con vegetales oriental y pollo.
- Salteado de arroz con vegetales oriental veggie.
- Salteado de arroz con vegetales oriental y carne.

#### Pastas

- Lasaña de carne.
- Ñoquis de papa, con una salsa a elegir: tomate, parisienne, boloñesa o crema.
- Tallarines, con una salsa a elegir: tomate, parisienne, boloñesa o crema.

#### Carnes y pollo

- Carne al horno.
- Pechuga grillé.

Cada plato tiene un acompañamiento a elegir: papas al horno, puré de papas, puré de calabaza o ensalada de lechuga, zanahoria y tomate.

#### Milanesas

- Milanesa de ternera.
- Milanesa de pollo.
- Milanesa de berenjena.

En cada milanesa se elige una preparación, común o a la napolitana, y uno de los mismos cuatro acompañamientos de «Carnes y pollo». Consolidá las combinaciones del listado en esas opciones. Interpretá «puré» y «puré de papa» como «puré de papas». Tratá «Milanesa a la napolitana con puré de papas» como el duplicado de la combinación de ternera a la napolitana con puré de papas, según las otras líneas del listado.

#### Tartas

Todas son individuales e incluyen ensalada.

- Tarta de jamón y queso.
- Tarta de espinaca y queso.
- Tarta de zapallito.
- Tarta de choclo y queso.
- Tarta tricolor.
- Tarta de calabaza.
- Tarta de atún.

#### Caseros

- Tortilla de papas con ensalada.
- Pastel de papas.

#### Empanadas

- Empanadas de carne, porción de 3.
- Empanadas de jamón y queso, porción de 3.

#### Ensaladas

- Ensalada Pollo Thai — espinaca, pollo desmenuzado, tomates cherry, crutones y aderezo thai.
- Ensalada Panceta Crispy — lechuga morada, pollo en tiras, crocante de panceta, crutones y aderezo honey.
- Ensalada caprese.
- Ensalada César.
- Ensalada de zanahoria, huevo, tomate y choclo.
- Ensalada de lechuga, tomate, queso en cubos, zanahoria y huevo duro.
- Ensalada de zanahoria, lechuga, rúcula, choclo, palta y huevo con vinagreta.
- Ensalada de lechuga, rúcula, zanahoria, atún y palta.
- Ensalada de pasta — fideos, zanahoria, tomate, queso, rúcula, repollo y huevo duro. Va en «Ensaladas».

#### Sándwiches

Todos incluyen un sobrecito de mayonesa. Indicá eso en la descripción para mantener cortos los nombres.

- Sándwich de peceto, queso, lechuga y tomate.
- Sándwich de vacío, morrón y huevo a la plancha.
- Sándwich de vacío y coleslaw.
- Sándwich de pollo, palta y queso.
- Sándwich de vegetales, guacamole y queso.
- Sándwich de vegetales grillados.
- Sándwich de milanesa, queso, lechuga y tomate.
- Sándwich de jamón, queso, tomate y lechuga.
- Sándwich de jamón crudo, rúcula y queso.
- Sándwich de salame y queso.
- Sándwich de pollo, lechuga, palta y queso.

#### Wraps

Creá la categoría «Wraps» y usá el archivo adjunto `wraps.jpg` como imagen representativa en el selector de categorías. Guardalo con los assets del proyecto y registralo mediante el mismo mecanismo que usan las demás fotos de categorías.

- Wrap de verduras grilladas y queso.
- Wrap de pollo con queso, cebolla y morrón salteado.
- Wrap de vacío desmenuzado con queso, cebolla y morrón salteado.
- Wrap de atún, lechuga, huevo, palta y zanahoria.
- Wrap de pollo, palta y vegetales.

### S4 — Compatibilidad y verificación

- Aplicá los cambios del catálogo a instalaciones nuevas y existentes. Actualizar solo los datos iniciales no alcanza si la app ya tiene un catálogo cargado. Si hace falta una migración, hacela repetible sin generar duplicados.
- Preservá el historial de pedidos y envíos y los pedidos futuros ya confirmados. Si quedaron variantes antiguas duplicadas, reutilizá el flujo existente para retirarlas del menú de nuevos pedidos, conservando las referencias de los pedidos previos. Preservá los platos personalizados que haya creado administración.
- Verificá que las opciones de salsa, preparación y acompañamiento aparezcan solo donde corresponden y que la elección completa salga en la revisión del pedido y en las exportaciones.
- Ejecutá `npm test` y verificá en la app el recordatorio para la fecha seleccionada, el nombre «Enviar pedido», las categorías Tartas y Wraps, la foto de Wraps y un pedido de milanesa a la napolitana con acompañamiento.
- Al terminar, resumí los cambios, las equivalencias aplicadas al catálogo y las pruebas que pudiste correr.

La imagen de la categoría wraps está en C:\Users\TomasFernandez\Downloads\fotos-comida

## Tasks

- [x] T2 · S3–S4 · Inline · Commit `:/^feat: migrate the provider catalog to v3# Reminders, order sending, and provider catalog
Branch: `better-ux` | Delivery: ask-on-risk (local) | Runner: `npm test`
Forecast: ~450 authored changed lines plus the supplied Wraps image.

## Specs
### S1 — Agregar «Recordar a pendientes» al Dashboard

- Restaurá la acción «Recordar a pendientes» en el Dashboard de administración como acción secundaria. Puede quedar junto a «Ver personas sin pedido» para evitar sumar otra tarjeta.
- Usá la fecha seleccionada en el Dashboard y reutilizá el flujo de recordatorio manual que ya existe. Si ya hay confirmación, respetala y mostrá la fecha y la cantidad de destinatarios.
- El recordatorio se dirige a empleados activos sin pedido vigente para esa fecha. Mostrá la acción cuando la jornada admita pedidos y haya destinatarios.
- Mostrá el resultado del recordatorio con el feedback existente. Conservá la configuración de los recordatorios automáticos y el comportamiento actual de las notificaciones.

### S2 — Renombrar «Catering» a «Enviar pedido»

- Cambiá el nombre visible de la sección en la navegación, el título de pantalla y los accesos que llevan a esa pantalla. Usá «Enviar pedido».
- Conservá el término «catering» donde se refiere al proveedor, sus datos o los destinatarios. Mantené «Historial de envíos» como nombre de la sección de historial.
- Reutilizá la ruta y las acciones actuales. Conservá la revisión, la confirmación y la indicación de que el envío es simulado.

### S3 — Actualizar y reclasificar el catálogo

Usá el listado de abajo como referencia para actualizar el catálogo del proveedor. Revisá primero los platos existentes, sus categorías y sus opciones. Corregí cada plato equivalente en su registro actual cuando sea posible y creá solo los que falten. Las categorías deben coincidir en el menú del empleado y en la gestión del menú del administrador.

#### Salteados

Los tres salteados son platos independientes.

- Salteado de arroz con vegetales oriental y pollo.
- Salteado de arroz con vegetales oriental veggie.
- Salteado de arroz con vegetales oriental y carne.

#### Pastas

- Lasaña de carne.
- Ñoquis de papa, con una salsa a elegir: tomate, parisienne, boloñesa o crema.
- Tallarines, con una salsa a elegir: tomate, parisienne, boloñesa o crema.

#### Carnes y pollo

- Carne al horno.
- Pechuga grillé.

Cada plato tiene un acompañamiento a elegir: papas al horno, puré de papas, puré de calabaza o ensalada de lechuga, zanahoria y tomate.

#### Milanesas

- Milanesa de ternera.
- Milanesa de pollo.
- Milanesa de berenjena.

En cada milanesa se elige una preparación, común o a la napolitana, y uno de los mismos cuatro acompañamientos de «Carnes y pollo». Consolidá las combinaciones del listado en esas opciones. Interpretá «puré» y «puré de papa» como «puré de papas». Tratá «Milanesa a la napolitana con puré de papas» como el duplicado de la combinación de ternera a la napolitana con puré de papas, según las otras líneas del listado.

#### Tartas

Todas son individuales e incluyen ensalada.

- Tarta de jamón y queso.
- Tarta de espinaca y queso.
- Tarta de zapallito.
- Tarta de choclo y queso.
- Tarta tricolor.
- Tarta de calabaza.
- Tarta de atún.

#### Caseros

- Tortilla de papas con ensalada.
- Pastel de papas.

#### Empanadas

- Empanadas de carne, porción de 3.
- Empanadas de jamón y queso, porción de 3.

#### Ensaladas

- Ensalada Pollo Thai — espinaca, pollo desmenuzado, tomates cherry, crutones y aderezo thai.
- Ensalada Panceta Crispy — lechuga morada, pollo en tiras, crocante de panceta, crutones y aderezo honey.
- Ensalada caprese.
- Ensalada César.
- Ensalada de zanahoria, huevo, tomate y choclo.
- Ensalada de lechuga, tomate, queso en cubos, zanahoria y huevo duro.
- Ensalada de zanahoria, lechuga, rúcula, choclo, palta y huevo con vinagreta.
- Ensalada de lechuga, rúcula, zanahoria, atún y palta.
- Ensalada de pasta — fideos, zanahoria, tomate, queso, rúcula, repollo y huevo duro. Va en «Ensaladas».

#### Sándwiches

Todos incluyen un sobrecito de mayonesa. Indicá eso en la descripción para mantener cortos los nombres.

- Sándwich de peceto, queso, lechuga y tomate.
- Sándwich de vacío, morrón y huevo a la plancha.
- Sándwich de vacío y coleslaw.
- Sándwich de pollo, palta y queso.
- Sándwich de vegetales, guacamole y queso.
- Sándwich de vegetales grillados.
- Sándwich de milanesa, queso, lechuga y tomate.
- Sándwich de jamón, queso, tomate y lechuga.
- Sándwich de jamón crudo, rúcula y queso.
- Sándwich de salame y queso.
- Sándwich de pollo, lechuga, palta y queso.

#### Wraps

Creá la categoría «Wraps» y usá el archivo adjunto `wraps.jpg` como imagen representativa en el selector de categorías. Guardalo con los assets del proyecto y registralo mediante el mismo mecanismo que usan las demás fotos de categorías.

- Wrap de verduras grilladas y queso.
- Wrap de pollo con queso, cebolla y morrón salteado.
- Wrap de vacío desmenuzado con queso, cebolla y morrón salteado.
- Wrap de atún, lechuga, huevo, palta y zanahoria.
- Wrap de pollo, palta y vegetales.

### S4 — Compatibilidad y verificación

- Aplicá los cambios del catálogo a instalaciones nuevas y existentes. Actualizar solo los datos iniciales no alcanza si la app ya tiene un catálogo cargado. Si hace falta una migración, hacela repetible sin generar duplicados.
- Preservá el historial de pedidos y envíos y los pedidos futuros ya confirmados. Si quedaron variantes antiguas duplicadas, reutilizá el flujo existente para retirarlas del menú de nuevos pedidos, conservando las referencias de los pedidos previos. Preservá los platos personalizados que haya creado administración.
- Verificá que las opciones de salsa, preparación y acompañamiento aparezcan solo donde corresponden y que la elección completa salga en la revisión del pedido y en las exportaciones.
- Ejecutá `npm test` y verificá en la app el recordatorio para la fecha seleccionada, el nombre «Enviar pedido», las categorías Tartas y Wraps, la foto de Wraps y un pedido de milanesa a la napolitana con acompañamiento.
- Al terminar, resumí los cambios, las equivalencias aplicadas al catálogo y las pruebas que pudiste correr.

La imagen de la categoría wraps está en C:\Users\TomasFernandez\Downloads\fotos-comida

## Tasks
- [x] T1 · S1–S2, S4 · Inline · Commit `629d23e`
Branch: `better-ux` | Delivery: ask-on-risk (local) | Runner: `npm test`
Forecast: ~450 authored changed lines plus the supplied Wraps image.

## Specs
### S1 — Agregar «Recordar a pendientes» al Dashboard

- Restaurá la acción «Recordar a pendientes» en el Dashboard de administración como acción secundaria. Puede quedar junto a «Ver personas sin pedido» para evitar sumar otra tarjeta.
- Usá la fecha seleccionada en el Dashboard y reutilizá el flujo de recordatorio manual que ya existe. Si ya hay confirmación, respetala y mostrá la fecha y la cantidad de destinatarios.
- El recordatorio se dirige a empleados activos sin pedido vigente para esa fecha. Mostrá la acción cuando la jornada admita pedidos y haya destinatarios.
- Mostrá el resultado del recordatorio con el feedback existente. Conservá la configuración de los recordatorios automáticos y el comportamiento actual de las notificaciones.

### S2 — Renombrar «Catering» a «Enviar pedido»

- Cambiá el nombre visible de la sección en la navegación, el título de pantalla y los accesos que llevan a esa pantalla. Usá «Enviar pedido».
- Conservá el término «catering» donde se refiere al proveedor, sus datos o los destinatarios. Mantené «Historial de envíos» como nombre de la sección de historial.
- Reutilizá la ruta y las acciones actuales. Conservá la revisión, la confirmación y la indicación de que el envío es simulado.

### S3 — Actualizar y reclasificar el catálogo

Usá el listado de abajo como referencia para actualizar el catálogo del proveedor. Revisá primero los platos existentes, sus categorías y sus opciones. Corregí cada plato equivalente en su registro actual cuando sea posible y creá solo los que falten. Las categorías deben coincidir en el menú del empleado y en la gestión del menú del administrador.

#### Salteados

Los tres salteados son platos independientes.

- Salteado de arroz con vegetales oriental y pollo.
- Salteado de arroz con vegetales oriental veggie.
- Salteado de arroz con vegetales oriental y carne.

#### Pastas

- Lasaña de carne.
- Ñoquis de papa, con una salsa a elegir: tomate, parisienne, boloñesa o crema.
- Tallarines, con una salsa a elegir: tomate, parisienne, boloñesa o crema.

#### Carnes y pollo

- Carne al horno.
- Pechuga grillé.

Cada plato tiene un acompañamiento a elegir: papas al horno, puré de papas, puré de calabaza o ensalada de lechuga, zanahoria y tomate.

#### Milanesas

- Milanesa de ternera.
- Milanesa de pollo.
- Milanesa de berenjena.

En cada milanesa se elige una preparación, común o a la napolitana, y uno de los mismos cuatro acompañamientos de «Carnes y pollo». Consolidá las combinaciones del listado en esas opciones. Interpretá «puré» y «puré de papa» como «puré de papas». Tratá «Milanesa a la napolitana con puré de papas» como el duplicado de la combinación de ternera a la napolitana con puré de papas, según las otras líneas del listado.

#### Tartas

Todas son individuales e incluyen ensalada.

- Tarta de jamón y queso.
- Tarta de espinaca y queso.
- Tarta de zapallito.
- Tarta de choclo y queso.
- Tarta tricolor.
- Tarta de calabaza.
- Tarta de atún.

#### Caseros

- Tortilla de papas con ensalada.
- Pastel de papas.

#### Empanadas

- Empanadas de carne, porción de 3.
- Empanadas de jamón y queso, porción de 3.

#### Ensaladas

- Ensalada Pollo Thai — espinaca, pollo desmenuzado, tomates cherry, crutones y aderezo thai.
- Ensalada Panceta Crispy — lechuga morada, pollo en tiras, crocante de panceta, crutones y aderezo honey.
- Ensalada caprese.
- Ensalada César.
- Ensalada de zanahoria, huevo, tomate y choclo.
- Ensalada de lechuga, tomate, queso en cubos, zanahoria y huevo duro.
- Ensalada de zanahoria, lechuga, rúcula, choclo, palta y huevo con vinagreta.
- Ensalada de lechuga, rúcula, zanahoria, atún y palta.
- Ensalada de pasta — fideos, zanahoria, tomate, queso, rúcula, repollo y huevo duro. Va en «Ensaladas».

#### Sándwiches

Todos incluyen un sobrecito de mayonesa. Indicá eso en la descripción para mantener cortos los nombres.

- Sándwich de peceto, queso, lechuga y tomate.
- Sándwich de vacío, morrón y huevo a la plancha.
- Sándwich de vacío y coleslaw.
- Sándwich de pollo, palta y queso.
- Sándwich de vegetales, guacamole y queso.
- Sándwich de vegetales grillados.
- Sándwich de milanesa, queso, lechuga y tomate.
- Sándwich de jamón, queso, tomate y lechuga.
- Sándwich de jamón crudo, rúcula y queso.
- Sándwich de salame y queso.
- Sándwich de pollo, lechuga, palta y queso.

#### Wraps

Creá la categoría «Wraps» y usá el archivo adjunto `wraps.jpg` como imagen representativa en el selector de categorías. Guardalo con los assets del proyecto y registralo mediante el mismo mecanismo que usan las demás fotos de categorías.

- Wrap de verduras grilladas y queso.
- Wrap de pollo con queso, cebolla y morrón salteado.
- Wrap de vacío desmenuzado con queso, cebolla y morrón salteado.
- Wrap de atún, lechuga, huevo, palta y zanahoria.
- Wrap de pollo, palta y vegetales.

### S4 — Compatibilidad y verificación

- Aplicá los cambios del catálogo a instalaciones nuevas y existentes. Actualizar solo los datos iniciales no alcanza si la app ya tiene un catálogo cargado. Si hace falta una migración, hacela repetible sin generar duplicados.
- Preservá el historial de pedidos y envíos y los pedidos futuros ya confirmados. Si quedaron variantes antiguas duplicadas, reutilizá el flujo existente para retirarlas del menú de nuevos pedidos, conservando las referencias de los pedidos previos. Preservá los platos personalizados que haya creado administración.
- Verificá que las opciones de salsa, preparación y acompañamiento aparezcan solo donde corresponden y que la elección completa salga en la revisión del pedido y en las exportaciones.
- Ejecutá `npm test` y verificá en la app el recordatorio para la fecha seleccionada, el nombre «Enviar pedido», las categorías Tartas y Wraps, la foto de Wraps y un pedido de milanesa a la napolitana con acompañamiento.
- Al terminar, resumí los cambios, las equivalencias aplicadas al catálogo y las pruebas que pudiste correr.

La imagen de la categoría wraps está en C:\Users\TomasFernandez\Downloads\fotos-comida

## Tasks

 · Risk: item 1 (persisted catalog migration)

## Log
### L1 — Original request
# Kopius Food — Recordatorios, navegación y actualización del menú

Trabajá sobre la versión actual de Kopius Food, que ya incluye la simplificación del Dashboard, Mi pedido, Gestión de pedidos y Catering. Implementá los cambios siguientes manteniendo esa interfaz compacta.

## 1. Agregar «Recordar a pendientes» al Dashboard

- Restaurá la acción «Recordar a pendientes» en el Dashboard de administración como acción secundaria. Puede quedar junto a «Ver personas sin pedido» para evitar sumar otra tarjeta.
- Usá la fecha seleccionada en el Dashboard y reutilizá el flujo de recordatorio manual que ya existe. Si ya hay confirmación, respetala y mostrá la fecha y la cantidad de destinatarios.
- El recordatorio se dirige a empleados activos sin pedido vigente para esa fecha. Mostrá la acción cuando la jornada admita pedidos y haya destinatarios.
- Mostrá el resultado del recordatorio con el feedback existente. Conservá la configuración de los recordatorios automáticos y el comportamiento actual de las notificaciones.

## 2. Renombrar «Catering» a «Enviar pedido»

- Cambiá el nombre visible de la sección en la navegación, el título de pantalla y los accesos que llevan a esa pantalla. Usá «Enviar pedido».
- Conservá el término «catering» donde se refiere al proveedor, sus datos o los destinatarios. Mantené «Historial de envíos» como nombre de la sección de historial.
- Reutilizá la ruta y las acciones actuales. Conservá la revisión, la confirmación y la indicación de que el envío es simulado.

## 3. Actualizar y reclasificar el catálogo

Usá el listado de abajo como referencia para actualizar el catálogo del proveedor. Revisá primero los platos existentes, sus categorías y sus opciones. Corregí cada plato equivalente en su registro actual cuando sea posible y creá solo los que falten. Las categorías deben coincidir en el menú del empleado y en la gestión del menú del administrador.

### Salteados

Los tres salteados son platos independientes.

- Salteado de arroz con vegetales oriental y pollo.
- Salteado de arroz con vegetales oriental veggie.
- Salteado de arroz con vegetales oriental y carne.

### Pastas

- Lasaña de carne.
- Ñoquis de papa, con una salsa a elegir: tomate, parisienne, boloñesa o crema.
- Tallarines, con una salsa a elegir: tomate, parisienne, boloñesa o crema.

### Carnes y pollo

- Carne al horno.
- Pechuga grillé.

Cada plato tiene un acompañamiento a elegir: papas al horno, puré de papas, puré de calabaza o ensalada de lechuga, zanahoria y tomate.

### Milanesas

- Milanesa de ternera.
- Milanesa de pollo.
- Milanesa de berenjena.

En cada milanesa se elige una preparación, común o a la napolitana, y uno de los mismos cuatro acompañamientos de «Carnes y pollo». Consolidá las combinaciones del listado en esas opciones. Interpretá «puré» y «puré de papa» como «puré de papas». Tratá «Milanesa a la napolitana con puré de papas» como el duplicado de la combinación de ternera a la napolitana con puré de papas, según las otras líneas del listado.

### Tartas

Todas son individuales e incluyen ensalada.

- Tarta de jamón y queso.
- Tarta de espinaca y queso.
- Tarta de zapallito.
- Tarta de choclo y queso.
- Tarta tricolor.
- Tarta de calabaza.
- Tarta de atún.

### Caseros

- Tortilla de papas con ensalada.
- Pastel de papas.

### Empanadas

- Empanadas de carne, porción de 3.
- Empanadas de jamón y queso, porción de 3.

### Ensaladas

- Ensalada Pollo Thai — espinaca, pollo desmenuzado, tomates cherry, crutones y aderezo thai.
- Ensalada Panceta Crispy — lechuga morada, pollo en tiras, crocante de panceta, crutones y aderezo honey.
- Ensalada caprese.
- Ensalada César.
- Ensalada de zanahoria, huevo, tomate y choclo.
- Ensalada de lechuga, tomate, queso en cubos, zanahoria y huevo duro.
- Ensalada de zanahoria, lechuga, rúcula, choclo, palta y huevo con vinagreta.
- Ensalada de lechuga, rúcula, zanahoria, atún y palta.
- Ensalada de pasta — fideos, zanahoria, tomate, queso, rúcula, repollo y huevo duro. Va en «Ensaladas».

### Sándwiches

Todos incluyen un sobrecito de mayonesa. Indicá eso en la descripción para mantener cortos los nombres.

- Sándwich de peceto, queso, lechuga y tomate.
- Sándwich de vacío, morrón y huevo a la plancha.
- Sándwich de vacío y coleslaw.
- Sándwich de pollo, palta y queso.
- Sándwich de vegetales, guacamole y queso.
- Sándwich de vegetales grillados.
- Sándwich de milanesa, queso, lechuga y tomate.
- Sándwich de jamón, queso, tomate y lechuga.
- Sándwich de jamón crudo, rúcula y queso.
- Sándwich de salame y queso.
- Sándwich de pollo, lechuga, palta y queso.

### Wraps

Creá la categoría «Wraps» y usá el archivo adjunto `wraps.jpg` como imagen representativa en el selector de categorías. Guardalo con los assets del proyecto y registralo mediante el mismo mecanismo que usan las demás fotos de categorías.

- Wrap de verduras grilladas y queso.
- Wrap de pollo con queso, cebolla y morrón salteado.
- Wrap de vacío desmenuzado con queso, cebolla y morrón salteado.
- Wrap de atún, lechuga, huevo, palta y zanahoria.
- Wrap de pollo, palta y vegetales.

## 4. Compatibilidad y verificación

- Aplicá los cambios del catálogo a instalaciones nuevas y existentes. Actualizar solo los datos iniciales no alcanza si la app ya tiene un catálogo cargado. Si hace falta una migración, hacela repetible sin generar duplicados.
- Preservá el historial de pedidos y envíos y los pedidos futuros ya confirmados. Si quedaron variantes antiguas duplicadas, reutilizá el flujo existente para retirarlas del menú de nuevos pedidos, conservando las referencias de los pedidos previos. Preservá los platos personalizados que haya creado administración.
- Verificá que las opciones de salsa, preparación y acompañamiento aparezcan solo donde corresponden y que la elección completa salga en la revisión del pedido y en las exportaciones.
- Ejecutá `npm test` y verificá en la app el recordatorio para la fecha seleccionada, el nombre «Enviar pedido», las categorías Tartas y Wraps, la foto de Wraps y un pedido de milanesa a la napolitana con acompañamiento.
- Al terminar, resumí los cambios, las equivalencias aplicadas al catálogo y las pruebas que pudiste correr.

La imagen de la categoría wraps está en C:\Users\TomasFernandez\Downloads\fotos-comida

### L2 — Exploration
Startup already runs the catalog migrator inside a SQLite transaction. New custom dishes use UUIDs; supplier entries have stable IDs, including the five wraps currently under Sandwiches. Legacy aggregate tart and empanada recipes must remain resolvable for existing orders but can be archived. RDD remains off. CodeGraph initialization failed; used bounded source reads. The requested local file exists.

### L3 — Reminders and navigation
The new browser assertions failed on the old Catering label. With the label update, `npm test` passed: selected date 26/11, one recipient in the confirmation and feedback, reminder hidden with no recipients or a closed day, Dashboard access and sidebar label, unchanged `#catering` route, preview and simulation confirmation.

### L4 — Provider catalog and migration verification
The new V2 migration test failed on the base because the migrator returned false. After V3, `npm run test:model`, `npm test`, and `git diff --check` passed. The full suite exercises a 47-dish catalog, Tartas and Wraps in both views, the exact supplied JPEG, napolitana with sides in review and TXT/XLSX, and full pasta sauce / grilled chicken accompaniment names in shipment preview. A separate verifier probed a full baseline V2 catalog, stored history and sends, active/inactive and custom records, all option combinations through the export, rejection without mutations, and idempotent SQLite startup. Its wrap-reference and export probes are also pinned in the regression suite. No live database was migrated or changed; verification used isolated databases. RDD remains disabled; local delivery only.
