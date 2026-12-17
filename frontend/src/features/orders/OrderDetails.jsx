import { ActionButton } from '../../components/ActionButton.jsx';

function ReviewOrder({ canReview, missing, selected, editing }) {
  return <div className="panel order-review-bar">
    {!canReview && <p className="hint" role="status">
      {!selected ? 'Elegí un plato para continuar.' : 'Completá: ' + missing.join(', ')}
    </p>}
    <div className="actions wrap">
      {editing && <ActionButton action="stop-editing-mine" kind="quiet">Descartar cambios</ActionButton>}
      <ActionButton action="review" kind="primary" icon="check" disabled={!canReview}>Revisar pedido</ActionButton>
    </div>
  </div>;
}

function OrderDetails({ draft, onControlChange }) {
  return <details className="panel order-note">
    <summary>Agregar una aclaración{draft.details.trim() ? ' (con aclaración)' : ''}</summary>
    <p className="hint">Las solicitudes especiales están sujetas a la disponibilidad del catering y no garantizan la ausencia de alérgenos.</p>
    <label className="field">
      Aclaración opcional
      <textarea id="details" maxLength="250" rows="3" placeholder="Por ejemplo, sin cebolla" value={draft.details} onChange={onControlChange} />
      <small id="char-count">{draft.details.length}{' / 250'}</small>
    </label>
  </details>;
}

export { OrderDetails, ReviewOrder };
