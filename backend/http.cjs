class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function json(response, status, data, headers = {}) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...headers
  });
  response.end(JSON.stringify(data));
}

function readJson(request, limit = 32 * 1024) {
  if (request.headers['content-type']?.split(';')[0] !== 'application/json') {
    throw new HttpError(415, 'La solicitud debe enviar JSON.');
  }
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    request.on('data', chunk => {
      size += chunk.length;
      if (size <= limit) chunks.push(chunk);
      else {
        chunks.length = 0;
        reject(new HttpError(413, 'La solicitud supera el tamaño permitido.'));
      }
    });
    request.on('error', reject);
    request.on('aborted', () => reject(new HttpError(400, 'La solicitud se interrumpió.')));
    request.on('end', () => {
      if (size > limit) return;
      try {
        const data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        if (!data || Array.isArray(data) || typeof data !== 'object') throw new Error();
        resolve(data);
      } catch {
        reject(new HttpError(400, 'La solicitud contiene JSON inválido.'));
      }
    });
  });
}

function verifyOrigin(request, allowedOrigins) {
  const origin = request.headers.origin;
  if (origin && !allowedOrigins.includes(origin)) {
    throw new HttpError(403, 'Origen no permitido.');
  }
}

module.exports = { HttpError, json, readJson, verifyOrigin };
