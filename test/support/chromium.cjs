function connect(browser) {
  const [writer, reader] = browser.stdio.slice(3);
  const outstanding = new Map();
  const browserErrors = [];
  let counter = 0;
  let buffer = '';
  let sessionId;
  function rejectPending(error) {
    for (const pending of outstanding.values()) pending.reject(error);
    outstanding.clear();
  }
  browser.on('error', rejectPending);
  browser.on('exit', () => rejectPending(new Error('El navegador cerró la conexión de pruebas.')));
  writer.on('error', rejectPending);
  reader.on('error', rejectPending);
  reader.setEncoding('utf8');
  reader.on('data', chunk => {
    buffer += chunk;
    let delimiter;
    while ((delimiter = buffer.indexOf('\0')) !== -1) {
      const message = JSON.parse(buffer.slice(0, delimiter));
      buffer = buffer.slice(delimiter + 1);
      if (message.method === 'Runtime.exceptionThrown') {
        browserErrors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
      }
      if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
        browserErrors.push(message.params.args.map(arg => arg.description ?? arg.value).join(' '));
      }
      const pending = outstanding.get(message.id);
      if (!pending) continue;
      outstanding.delete(message.id);
      if (message.error) pending.reject(new Error(message.error.message));else pending.resolve(message.result);
    }
  });
  function send(method, params = {}) {
    const id = ++counter;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        outstanding.delete(id);
        reject(new Error('El navegador no respondió a ' + method));
      }, 50000);
      outstanding.set(id, {
        resolve: result => {
          clearTimeout(timer);
          resolve(result);
        },
        reject: error => {
          clearTimeout(timer);
          reject(error);
        }
      });
      writer.write(JSON.stringify({
        id,
        method,
        params,
        sessionId
      }) + '\0');
    });
  }
  async function attach() {
    const {
      targetId
    } = await send('Target.createTarget', {
      url: 'about:blank'
    });
    ({
      sessionId
    } = await send('Target.attachToTarget', {
      targetId,
      flatten: true
    }));
  }
  return {
    attach,
    send,
    browserErrors
  };
}
async function waitFor(check, timeout = 12000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    const value = await check();
    if (value) return value;
    await new Promise(resolve => setTimeout(resolve, 80));
  }
  throw new Error('La operación no respondió a tiempo.');
}

module.exports = { connect, waitFor };
