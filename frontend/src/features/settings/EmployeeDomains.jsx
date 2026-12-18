import { useEffect, useState } from 'react';
import { api } from '../../app/api.js';
import { Field } from '../../components/form-fields.jsx';

export function EmployeeDomains() {
  const [value, setValue] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    api('auth/employee-domains')
      .then(({ domains }) => {
        if (active) setValue(domains.join('\n'));
      })
      .catch(error => {
        if (active) setError(error.message);
      });
    return () => { active = false; };
  }, []);

  async function save(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    setSaving(true);
    try {
      const domains = value.split(/\r?\n/).map(domain => domain.trim()).filter(Boolean);
      const result = await api('auth/employee-domains', { method: 'PUT', data: { domains } });
      setValue(result.domains.join('\n'));
      setMessage('Dominios guardados.');
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }

  return <section className="panel config" aria-labelledby="employee-domains-title">
    <header className="section-head">
      <h2 id="employee-domains-title">Dominios autorizados para empleados</h2>
    </header>
    <div>
      {value !== null && <form id="employee-domains-form" onSubmit={save}>
        <Field label="Un dominio por línea">
          <textarea name="domains" rows={4} value={value} onChange={event => setValue(event.target.value)} disabled={saving} />
        </Field>
        <p className="hint">Una lista vacía bloquea el acceso de empleados.</p>
        <button type="submit" className="btn primary" disabled={saving}>Guardar dominios</button>
      </form>}
      {error && <p className="form-error" role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      {value === null && !error && <p role="status">Cargando dominios…</p>}
    </div>
  </section>;
}
