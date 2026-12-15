const { createHash, randomBytes, scrypt, timingSafeEqual } = require('node:crypto');
const { promisify } = require('node:util');

const derive = promisify(scrypt);
const options = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const randomToken = () => randomBytes(32).toString('base64url');
const digest = token => createHash('sha256').update(token).digest('hex');

function isPassword(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await derive(password, salt, 64, options);
  return salt.toString('hex') + ':' + key.toString('hex');
}

const dummyHash = randomBytes(16).toString('hex') + ':' + randomBytes(64).toString('hex');

async function checkPassword(password, hash = dummyHash) {
  const [salt, expected] = hash.split(':');
  const key = await derive(password, Buffer.from(salt, 'hex'), 64, options);
  return timingSafeEqual(key, Buffer.from(expected, 'hex'));
}

module.exports = { isPassword, hashPassword, checkPassword, randomToken, digest };
