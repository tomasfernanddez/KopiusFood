import { Icon } from '../../components/Icon.jsx';

function OrderMetrics({
  group
}) {
  return <div className="stats">
        {group.map(([label, num, glyph, tone, detail]) => <section key={label} className="panel stat">
          <span className={"stat-icon " + tone}><Icon name={glyph} size={20} /></span>
          <div className="stat-number">{num}</div>
          <h3>{label}</h3>
          <p>{detail}</p>
        </section>)}
      </div>;
}

export { OrderMetrics };
