import { useState } from 'react';
import { DialogSubmitContext } from './dialog-submit-context.js';
import { ActionButton } from './ActionButton.jsx';
import { Icon } from './Icon.jsx';

function Dialog({
  title,
  content,
  onSubmit,
  label,
  danger,
  error,
  handleClick,
  handleSubmit
}) {
  const [canSubmit, setCanSubmit] = useState(true);
  const body = <>
        <div className="dialog-body">
          <DialogSubmitContext.Provider value={setCanSubmit}>{content}</DialogSubmitContext.Provider>
          <p className="form-error" role="alert" id="modal-error" hidden={!error}>{error}</p>
        </div>
        <div className="dialog-foot">
          <ActionButton action="dismiss">{onSubmit ? 'Volver' : 'Cerrar'}</ActionButton>
          {onSubmit && <button className={danger ? 'btn destructive' : 'btn primary'} disabled={!canSubmit}>{label}</button>}
        </div>
      </>;
  return <div className="react-events" onClick={handleClick} onSubmit={handleSubmit}>
        <div className="dialog-head">
          <h2 id="dialog-title">{title}</h2>
          <button className="icon-btn" type="button" data-action="dismiss" aria-label="Cerrar"><Icon name="close" /></button>
        </div>
        {onSubmit ? <form id="modal-form">{body}</form> : body}
      </div>;
}

export { Dialog };
