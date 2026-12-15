import { dayNames } from '../../components/format-dates.js';

function WeeklyScheduleForm({
  settings
}) {
  return <section className="panel config">
          <h2>Configuración semanal</h2>
          <p>El plazo semanal vence el día anterior a la entrega. Hora de Buenos Aires (UTC−03:00).</p>
          <form id="schedule-form">
            <div className="form-grid">
              <label className="field">
                Hora límite general
                <input type="time" name="cutoff" defaultValue={settings.cutoff} required />
              </label>
              <label className="field">
                Anticipación (días)
                <input type="number" name="advance" min="1" max="365" defaultValue={settings.advance} required />
              </label>
            </div>
            {[1, 2, 3, 4, 5, 6, 0].map(i => <div key={i} className="weekly-row">
              <label className="check-field">
                <input type="checkbox" name={"day" + i} defaultChecked={settings.week[i].enabled} />
                {dayNames[i]}
              </label>
              <label className="field compact">
                <span className="sr-only">{"Hora de "}{dayNames[i]}</span>
                <input type="time" name={"time" + i} defaultValue={settings.week[i].time} />
              </label>
            </div>)}
            <p className="hint">Los días sin horario propio usan la hora límite general.</p>
            <button className="btn primary">Guardar calendario</button>
          </form>
        </section>;
}

export { WeeklyScheduleForm };
