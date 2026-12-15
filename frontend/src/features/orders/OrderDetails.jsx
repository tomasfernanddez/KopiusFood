import { ActionButton } from '../../components/ActionButton.jsx';
function OrderDetails({
  draft,
  canReview,
  onControlChange,
  hasOrder
}) {
  return <section className="panel review">
        <div>
          <h2>Detalles del pedido</h2>
          <p>Las solicitudes especiales están sujetas a la disponibilidad del catering y no garantizan la ausencia de alérgenos.</p>
        </div>
        <label className="field">
          <span className="sr-only">Detalles del pedido</span>
          <textarea id="details" maxLength="250" rows="3" placeholder="Por ejemplo, sin cebolla" value={draft.details} onChange={onControlChange} />
          <small id="char-count">{draft.details.length}{" / 250"}</small>
        </label>
        <div className="actions">
          {hasOrder ? <ActionButton action="cancel-mine" kind="danger">Cancelar pedido</ActionButton> : null}
          <ActionButton action="review" kind="primary" icon="check" disabled={!canReview}>{hasOrder ? 'Revisar cambios' : 'Revisar pedido'}</ActionButton>
        </div>
      </section>;
}
export { OrderDetails };
