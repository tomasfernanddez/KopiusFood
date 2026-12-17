async function configureMenu(tools, admin) {
  await tools.click('[data-action=logout]');
  await tools.submit('#login-form', admin);
  await tools.text('h1', 'Dashboard');
  await tools.nav('menu');
  await tools.click('[data-action=category-form]');
  const upload = await tools.get('#modal-form input[type=file]');
  function uploadFile(file) {
    const transfer = new DataTransfer();
    transfer.items.add(file);
    upload.files = transfer.files;
    upload.dispatchEvent(new Event('change', { bubbles: true }));
  }
  uploadFile(new File(['invalid'], 'invalid.txt', { type: 'text/plain' }));
  await tools.text('.dialog-body .form-error', 'Elegí una foto JPG o PNG válida');
  const bytes = await fetch('/assets/tartas.jpg').then(response => response.blob());
  uploadFile(new File([bytes], 'category.jpg', { type: 'image/jpeg' }));
  await tools.waitFor(() => document.querySelector('#modal-form .category-preview')?.naturalWidth > 0);
  await tools.waitFor(() => !document.querySelector('#modal-form .dialog-foot .primary').disabled);
  await tools.submit('#modal-form', { name: 'Especiales del equipo' });
  await tools.text('#toast', 'Guardamos la categoría.');
  await tools.click('[data-action=dish-form]:not([data-id])');
  await tools.waitFor(() => [...document.querySelectorAll('#modal-form [name=category] option')].some(item => item.value === 'Especiales del equipo'));
  await tools.click('#modal-form .menu-option-editor > summary');
  await tools.get('#modal-form [data-add-group]');
  await tools.submit('#modal-form', { name: 'Especial de prueba', description: 'Plato activo', category: 'Especiales del equipo' });
  await tools.text('#toast', 'Guardamos el plato.');
  await tools.click('.category-picker [data-category="Especiales del equipo"]');
  const image = await tools.get('.category-picker [data-category="Especiales del equipo"] img');
  const originalPhoto = image.src;
  const editCategory = await tools.get('[data-action=edit-category]');
  const title = editCategory.parentElement.querySelector('h3');
  if (title?.textContent !== 'Especiales del equipo' ||
      editCategory.getBoundingClientRect().left <= title.getBoundingClientRect().left ||
      editCategory.getBoundingClientRect().top >= title.getBoundingClientRect().bottom) {
    throw new Error('Editar categoría debe estar al lado del título de la categoría.');
  }
  await tools.click('[data-action=edit-category]');
  await tools.submit('#modal-form', { name: 'Milanesas' });
  await tools.text('#modal-error', 'Ya existe una categoría');
  await tools.submit('#modal-form', { name: 'Especiales diarios' });
  await tools.waitFor(() => document.querySelector('[data-category="Especiales diarios"] img')?.src === originalPhoto);
  await tools.click('.category-picker [data-category="Especiales diarios"]');
  await tools.click('[data-action=edit-category]');
  const replacement = await tools.get('#modal-form input[type=file]');
  const transfer = new DataTransfer();
  transfer.items.add(new File([await fetch('/assets/tortilla.jpg').then(res => res.blob())], 'replacement.jpg', { type: 'image/jpeg' }));
  replacement.files = transfer.files;
  replacement.dispatchEvent(new Event('change', { bubbles: true }));
  await tools.waitFor(() => !document.querySelector('#modal-form .dialog-foot .primary').disabled);
  await tools.submit('#modal-form', { name: 'Especiales renovados' });
  await tools.waitFor(() => {
    const image = document.querySelector('[data-category="Especiales renovados"] img');
    return image?.naturalWidth && image.src !== originalPhoto;
  });
  await tools.click('.category-picker [data-category="Especiales renovados"]');
  await tools.text('.admin-dishes', 'Especial de prueba');
  await tools.click('.category-picker [data-category=""]');
  await tools.click('[data-action=dish-form][data-id=milanesa-ternera]');
  await tools.click('#modal-form .menu-option-editor > summary');
  const populate = async (selector, value) => {
    const field = await tools.get(selector);
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(field, value);
    field.dispatchEvent(new Event('input', { bubbles: true }));
  };
  await populate('[data-menu-choice=napolitana]', 'A la napolitana de la casa');
  await tools.click('[data-menu-group=side] [data-add-choice]');
  const choice = await tools.waitFor(() => [...document.querySelectorAll('[data-menu-group=side] [data-menu-choice]')].at(-1));
  const added = choice.dataset.menuChoice;
  await populate('[data-menu-choice="' + added + '"]', ' PURÉ  DE PAPAS ');
  await tools.submit('#modal-form', {});
  await tools.text('#modal-error', 'No repitas alternativas');
  await populate('[data-menu-choice="' + added + '"]', 'Ensalada de la casa');
  await tools.click('#modal-form [data-add-group]');
  await tools.click('[data-menu-group]:last-of-type [data-remove-group]');
  await tools.submit('#modal-form', {});
  await tools.text('#toast', 'Guardamos el plato.');
}

async function orderWithConfiguredMenu(tools, employee) {
  await tools.click('[data-action=logout]');
  await tools.submit('#login-form', employee);
  await tools.text('h1', 'Mi pedido');
  const date = await tools.get('[data-control=myDay]');
  date.value = '2026-12-01';
  date.dispatchEvent(new Event('change', { bubbles: true }));
  await tools.click('[data-category="Tortillas y Pasteles"]');
  await tools.text('.order-editor', 'Pastel de papas');
  await tools.text('.order-editor', 'Tortilla de papas con ensalada');
  await tools.waitFor(() => document.querySelector('[data-category="Especiales renovados"] img')?.naturalWidth > 0);
  await tools.click('[data-category="Especiales renovados"]');
  await tools.text('.dish-card', 'Especial de prueba');
  await tools.click('.category-picker [data-category=Milanesas]');
  await tools.click('input[name=dish][value=milanesa-ternera]');
  await tools.text('[data-option-picker=preparation]', 'A la napolitana de la casa');
  await tools.click('[data-option-picker=preparation][open] button[value=napolitana]');
  await tools.waitFor(() => document.querySelector('[data-action=review]')?.disabled);
  await tools.click('[data-option-picker=side][open] button[value=pure-papas]');
  await tools.click('[data-action=review]');
  await tools.text('#dialog', 'Preparación: A la napolitana de la casa · Acompañamiento: Puré de papas');
  await tools.submit('#modal-form', {});
  await tools.text('.order-current', 'Acompañamiento: Puré de papas');
}

async function changeConfiguredMenu(tools, admin) {
  await tools.text('h1', 'Mi pedido');
  const date = await tools.get('[data-control=myDay]');
  date.value = '2026-12-01';
  date.dispatchEvent(new Event('change', { bubbles: true }));
  await tools.text('.order-current', 'Acompañamiento: Puré de papas');
  await tools.click('[data-action=edit-mine]');
  await tools.waitFor(() => document.querySelector('[data-category="Especiales renovados"] img')?.naturalWidth > 0);
  await tools.click('[data-action=logout]');
  await tools.submit('#login-form', admin);
  await tools.text('h1', 'Dashboard');
  await tools.nav('menu');
  await tools.waitFor(() => document.querySelector('[data-category="Especiales renovados"] img')?.naturalWidth > 0);
  await tools.click('[data-action=dish-form][data-id=milanesa-ternera]');
  const categories = await tools.get('#modal-form [name=category]');
  if (![...categories.options].some(option => option.value === 'Especiales renovados')) throw new Error('La categoría guardada no aparece al editar.');
  await tools.click('#modal-form .menu-option-editor > summary');
  const preparation = await tools.get('[data-menu-choice=napolitana]');
  if (preparation.value !== 'A la napolitana de la casa') throw new Error('La preparación no conservó su identificador.');
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(preparation, 'Napolitana de la semana');
  preparation.dispatchEvent(new Event('input', { bubbles: true }));
  await tools.click('[data-remove-choice=pure-papas]');
  await tools.submit('#modal-form', {});
  await tools.text('#toast', 'Guardamos el plato.');
  await tools.nav('orders');
  const field = await tools.get('[data-control=adminDay]');
  const selectDay = value => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(field, value);
    field.dispatchEvent(new Event('input', { bubbles: true }));
  };
  selectDay('2026-12-01');
  await tools.text('tbody', 'Acompañamiento: Puré de papas');
  await tools.click('tbody [data-action=order-form]');
  const original = await tools.get('#modal-form [data-order-original]');
  if (!original.checked) throw new Error('Administración no conserva la selección anterior al editar.');
  await tools.submit('#modal-form', { details: 'Conservar elección original' });
  await tools.waitFor(() => !document.querySelector('#dialog').open || !document.querySelector('#modal-error')?.hidden);
  if (document.querySelector('#dialog').open) throw new Error('Error al guardar el pedido anterior: ' + document.querySelector('#modal-error')?.textContent);
  await tools.text('tbody', 'Acompañamiento: Puré de papas');

  selectDay('2026-12-03');
  await tools.click('.toolbar [data-action=order-form]');
  const userField = await tools.get('#modal-form [name=user]');
  const user = [...userField.options].find(option => option.textContent === 'Juan Pérez').value;
  await tools.fill('#modal-form', { user, dish: 'milanesa-ternera' });
  await tools.click('#modal-form [data-option-picker=preparation][open] button[value=napolitana]');
  await tools.click('#modal-form [data-option-picker=side][open] button[value=papas-horno]');
  await tools.text('#modal-form', 'Preparación: Napolitana de la semana · Acompañamiento: Papas al horno');
  await tools.submit('#modal-form', {});
  await tools.waitFor(() => !document.querySelector('#dialog').open || !document.querySelector('#modal-error')?.hidden);
  if (document.querySelector('#dialog').open) throw new Error('Error al crear el pedido administrativo: ' + document.querySelector('#modal-error')?.textContent);
  await tools.text('tbody', 'Acompañamiento: Papas al horno');
}

async function verifySavedSelection(tools, employee) {
  await tools.click('[data-action=logout]');
  await tools.submit('#login-form', employee);
  await tools.text('h1', 'Mi pedido');
  const date = await tools.get('[data-control=myDay]');
  date.value = '2026-12-01';
  date.dispatchEvent(new Event('change', { bubbles: true }));
  await tools.text('.order-current', 'Preparación: A la napolitana de la casa · Acompañamiento: Puré de papas');
  await tools.click('[data-action=edit-mine]');
  await tools.click('[data-action=review]');
  await tools.text('#dialog', 'Acompañamiento: Puré de papas');
  await tools.click('#dialog [data-action=dismiss]');
  await tools.click('[data-order-original]');
  await tools.click('[data-option-picker=side] summary');
  await tools.click('[data-option-picker=side][open] button[value=papas-horno]');
  await tools.click('[data-action=review]');
  await tools.text('#dialog', 'Preparación: Napolitana de la semana · Acompañamiento: Papas al horno');
  await tools.click('#dialog [data-action=dismiss]');
}

module.exports = { configureMenu, orderWithConfiguredMenu, changeConfiguredMenu, verifySavedSelection };
