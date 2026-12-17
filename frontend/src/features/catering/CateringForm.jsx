function CateringForm({
  catering
}) {
  return <details className="panel config catering-config">
          <summary>Configuración</summary>
          <form id="catering-form">
            <label className="field">
              Proveedor
              <input name="provider" required defaultValue={catering.provider} />
            </label>
            <label className="field">
              Destinatarios
              <input name="to" required defaultValue={catering.to} />
              <small>Separá las direcciones con comas.</small>
            </label>
            <label className="field">
              Asunto
              <input name="subject" required defaultValue={catering.subject} />
              <small>{"Usá {fecha} para agregar la fecha de los pedidos."}</small>
            </label>
            <label className="field">
              Mensaje introductorio
              <textarea name="intro" rows="3" defaultValue={catering.intro} />
            </label>
            <label className="field">
              Firma
              <textarea name="signature" rows="2" defaultValue={catering.signature} />
            </label>
            <label className="check-field">
              <input type="checkbox" name="auto" defaultChecked={catering.auto} />
              {" Envío automático simulado al cierre"}
            </label>
            <button className="btn primary">Guardar configuración</button>
          </form>
        </details>;
}

export { CateringForm };
