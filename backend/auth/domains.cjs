const { HttpError } = require('../http.cjs');

const domainLabel = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

function normalizeDomain(value) {
  if (typeof value !== 'string') return '';
  const domain = value.trim().toLowerCase().replace(/^@/, '');
  const labels = domain.split('.');
  return domain.length <= 253 && labels.length >= 2 && labels.every(label => domainLabel.test(label)) ? domain : '';
}

function createDomainStore(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS employee_domain_config (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      domains TEXT NOT NULL
    ) STRICT;
    INSERT OR IGNORE INTO employee_domain_config VALUES (1, '["kopiustech.com"]');
  `);
  const read = db.prepare('SELECT domains FROM employee_domain_config WHERE id = 1');
  const save = db.prepare('UPDATE employee_domain_config SET domains = ? WHERE id = 1');
  const list = () => JSON.parse(read.get().domains);

  return {
    list,
    allows(email) {
      return list().includes(email.slice(email.lastIndexOf('@') + 1));
    },
    replace(values) {
      if (!Array.isArray(values) || values.length > 50) {
        throw new HttpError(400, 'Ingresá hasta 50 dominios.');
      }
      const normalized = values.map(normalizeDomain);
      if (normalized.some(domain => !domain)) {
        throw new HttpError(400, 'Ingresá dominios completos, por ejemplo kopiustech.com.');
      }
      const domains = [...new Set(normalized)].sort();
      save.run(JSON.stringify(domains));
      return domains;
    }
  };
}

module.exports = { createDomainStore };
