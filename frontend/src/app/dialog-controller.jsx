import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { Dialog } from '../components/Dialog.jsx';
export function createDialogController(dialog, {
  handleClick,
  handleSubmit
}) {
  const dialogRoot = createRoot(dialog);
  let dialogContent;
  let presentation = 0;
  let returnFocus;
  dialog.addEventListener('close', () => {
    if (!dialog.open && returnFocus?.isConnected) returnFocus.focus({
      preventScroll: true
    });
  });
  function openDialog(title, content, onSubmit = null, label = 'Guardar', danger = false) {
    if (!dialog.open) returnFocus = document.activeElement;
    dialogContent = {
      key: ++presentation,
      title,
      content,
      onSubmit,
      label,
      danger,
      error: ''
    };
    renderDialog();
    if (!dialog.open) dialog.showModal();
    dialog.querySelector('input:not([type=hidden]), select, textarea, .dialog-foot button')?.focus();
  }
  function renderDialog() {
    const { key, ...props } = dialogContent;
    flushSync(() => dialogRoot.render(<Dialog key={key} {...props} {...{
      handleClick,
      handleSubmit
    }} />));
  }
  function showError(message) {
    dialogContent = {
      ...dialogContent,
      error: message
    };
    renderDialog();
  }
  return {
    openDialog,
    showError,
    submitHandler: () => dialogContent?.onSubmit,
    focusedBeforeDialog: () => dialog.open ? returnFocus : document.activeElement
  };
}
