const { mkdir, writeFile } = require('node:fs/promises');
const { join } = require('node:path');
const { randomUUID } = require('node:crypto');

function createMailer({ mode, apiKey, from, outbox }) {
  if (mode === 'outbox') {
    return async message => {
      await mkdir(outbox, { recursive: true, mode: 0o700 });
      await writeFile(join(outbox, randomUUID() + '.json'), JSON.stringify(message, null, 2), { mode: 0o600, flag: 'wx' });
    };
  }
  if (mode !== 'resend' || !apiKey || !from) {
    throw new Error('Configurá MAIL_MODE=resend, RESEND_API_KEY y MAIL_FROM. Para pruebas locales podés usar MAIL_MODE=outbox.');
  }
  return async message => {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...message, from, to: [message.to] }),
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) throw new Error('El servicio de correo devolvió HTTP ' + response.status);
  };
}

module.exports = { createMailer };
