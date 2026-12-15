const { HttpError } = require('../http.cjs');

function createRateLimit(limit, duration) {
  const attempts = new Map();
  let sweepAt = 0;
  return key => {
    const now = Date.now();
    if (now >= sweepAt) {
      for (const [candidate, record] of attempts) {
        if (record.until <= now) attempts.delete(candidate);
      }
      sweepAt = now + duration;
    }
    let record = attempts.get(key);
    if (!record || record.until <= now) {
      record = { count: 0, until: now + duration };
      attempts.set(key, record);
    }
    if (++record.count > limit) throw new HttpError(429, 'Demasiados intentos. Probá de nuevo más tarde.');
  };
}

module.exports = { createRateLimit };
