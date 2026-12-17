export function OriginalSelection({ order, keep, onChange }) {
  return <div className="order-previous-choice">
    <label className="check-field">
      <input type="checkbox" data-order-original checked={keep} onChange={onChange} />
      Conservar selección original
    </label>
    <p className="hint">{order.dishName}</p>
  </div>;
}
