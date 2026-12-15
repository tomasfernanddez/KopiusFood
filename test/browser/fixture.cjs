function browserTools() {
  async function waitFor(find) {
    const end = Date.now() + 8000;
    while (Date.now() < end) {
      const result = find();
      if (result) return result;
      await new Promise(resolve => setTimeout(resolve, 40));
    }
    throw new Error('La pantalla no mostró el resultado esperado.');
  }

  async function get(selector) {
    return waitFor(() => document.querySelector(selector));
  }

  async function click(selector) {
    const target = await waitFor(() => {
      const node = document.querySelector(selector);
      return node && !node.disabled ? node : null;
    });
    target.click();
  }

  async function fill(form, fields) {
    for (const [name, value] of Object.entries(fields)) {
      const input = await get(form + ' [name=' + name + ']');
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), 'value').set.call(input, value);
      input.dispatchEvent(new Event(input.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
    }
  }

  async function submit(form, fields) {
    await fill(form, fields);
    (await get(form)).requestSubmit();
  }

  function text(selector, value) {
    return waitFor(() => document.querySelector(selector)?.textContent.includes(value));
  }

  async function nav(page) {
    if (innerWidth <= 760) await click('.hamburger');
    await click('.sidebar [data-page=' + page + ']');
  }

  return { waitFor, get, click, fill, submit, text, nav };
}

module.exports = { browserTools };
