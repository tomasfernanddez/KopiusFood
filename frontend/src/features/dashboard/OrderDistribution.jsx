import { EmptyState } from '../../components/EmptyState.jsx';

function OrderDistribution({
  list,
  stats
}) {
  return <section className="panel chart">
          <div className="section-head">
            <div>
              <h2>Distribución de pedidos</h2>
              <p>Platos confirmados para la fecha seleccionada</p>
            </div>
            <span className="total-chip">{list.length}{" "}{list.length === 1 ? 'plato' : 'platos'}</span>
          </div>
          {stats.length ? <div className="bars">
            {stats.map(([dish, qty]) => <div key={dish} className="bar-row">
              <div>
                <span>{dish}</span>
                <strong>{qty}</strong>
              </div>
              <div className="track">
                <div style={{
            width: 100 * qty / stats[0][1] + "%"
          }}></div>
              </div>
            </div>)}
          </div> : <EmptyState title="Sin pedidos confirmados" message="La distribución aparece cuando hay pedidos vigentes." />}
        </section>;
}

export { OrderDistribution };
