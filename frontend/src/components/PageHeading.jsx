const PageHeading = ({
  title,
  subtitle,
  actions
}) => <div className="page-head">
    <div>
      <h1>{title}</h1>
      <p>{subtitle}</p>
    </div>
    {actions}
  </div>;

export { PageHeading };
