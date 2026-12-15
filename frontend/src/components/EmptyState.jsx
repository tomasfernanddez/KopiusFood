import { Icon } from './Icon.jsx';

const EmptyState = ({
  title,
  message,
  symbol = 'menu'
}) => <div className="empty">
    <span><Icon name={symbol} size={24} /></span>
    <h3>{title}</h3>
    <p>{message}</p>
  </div>;

export { EmptyState };
