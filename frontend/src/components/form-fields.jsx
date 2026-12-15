const Option = ({
  value,
  children
}) => <option value={value}>{children}</option>;
const Field = ({
  label,
  children
}) => <label className="field">{label}{children}</label>;
const TextField = ({
  label,
  name,
  value,
  type = 'text',
  ...props
}) => <Field label={label}><input type={type} name={name} defaultValue={value ?? ''} required {...props} /></Field>;
const TextAreaField = ({
  label,
  name,
  value,
  ...props
}) => <Field label={label}><textarea name={name} rows={3} defaultValue={value ?? ''} {...props} /></Field>;
const SelectField = ({
  label,
  name,
  items,
  value
}) => <Field label={label}><select name={name} defaultValue={value} required>{items.map(([id, text]) => <Option key={id} value={id}>{text}</Option>)}</select></Field>;

export { Field, Option, TextField, TextAreaField, SelectField };
