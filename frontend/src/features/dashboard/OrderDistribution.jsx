import { EmptyState } from '../../components/EmptyState.jsx';

function OrderDistribution({ stats }) {
  return <details className="panel chart">
    <summary>Ver cantidades por plato</summary>
    {stats.length ? <div className="bars">
      {stats.map(([dish, qty], index) => <div key={index} className="bar-row">
        <div><span>{dish}</span><strong>{qty}</strong></div>
        <div className="track" aria-hidden="true"><div style={{ width: 100 * qty / stats[0][1] + '%' }} /></div>
      </div>)}
    </div> : <EmptyState title="Sin pedidos confirmados" message="La distribución aparece cuando hay pedidos vigentes." />}
  </details>;
}

export { OrderDistribution };
