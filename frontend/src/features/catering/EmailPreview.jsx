function EmailPreview({
  message: m
}) {
  return <>
      <dl className="mail-meta">
        <dt>Destinatarios</dt>
        <dd>{m.recipients.join(', ')}</dd>
        <dt>Asunto</dt>
        <dd>{m.subject}</dd>
      </dl>
      <pre className="mail-preview">{m.body}</pre>
    </>;
}

export { EmailPreview };
