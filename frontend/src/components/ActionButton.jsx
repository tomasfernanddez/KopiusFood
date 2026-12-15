import { Icon } from './Icon.jsx';

const ActionButton = ({
  children,
  action,
  kind = "secondary",
  icon: glyph,
  ...props
}) => <button type="button" className={"btn " + kind} data-action={action} {...props}>
    {glyph && <Icon name={glyph} size={17} />}{children}
  </button>;

export { ActionButton };
