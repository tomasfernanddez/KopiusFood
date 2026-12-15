import { ActionButton } from '../../components/ActionButton.jsx';
import { trimmedField } from '../../components/form-data.js';
import { Field } from '../../components/form-fields.jsx';
import { date } from '../../components/format-dates.js';
import { Icon } from '../../components/Icon.jsx';
import { isValidEmail, parseRecipients, previewShipment, sendShipment } from '../../domain/catering.js';
import { requireActor } from '../../domain/employees.js';
import { fail } from '../../domain/errors.js';
import { XLSX_MIME_TYPE, createOrderWorkbook } from '../../domain/exports/order-workbook.js';
import { notify } from '../../domain/notifications.js';
import { orderTotals, formatOrderList, orderRows } from '../../domain/order-queries.js';
import { download } from './download.js';
import { EmailPreview } from './EmailPreview.jsx';
function createCateringHandlers({
  dialog,
  notifyUser,
  getState,
  getUi,
  openDialog,
  commit,
  finish,
  render
}) {
  async function copyText() {
    const target = dialog.querySelector('#export-text');
    if (!target) return;
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(target.value);
        notifyUser('Copiamos el listado.');
        return;
      } catch {/* Use the selected text fallback. */}
    }
    target.focus();
    target.select();
    notifyUser(document.execCommand('copy') ? 'Copiamos el listado.' : 'El listado está seleccionado. Podés copiarlo con el teclado.');
  }
  return {
    actions: {
      'text-preview': () => {
        const list = formatOrderList(orderRows(getState(), getUi().adminDay));
        openDialog('Listado de pedidos · ' + date(getUi().adminDay), <>
        <Field label="Vista previa"><textarea id="export-text" rows="8" value={list} readOnly /></Field>
        <div className="actions wrap">
          <ActionButton action="copy" disabled={!list}>Copiar listado</ActionButton>
          <ActionButton action="txt">Descargar TXT</ActionButton>
        </div>
      </>);
      },
      copy: copyText,
      txt: () => download(formatOrderList(orderRows(getState(), getUi().adminDay)), 'text/plain;charset=utf-8', 'Pedidos_Kopius_' + getUi().adminDay + '.txt'),
      xlsx: () => {
        const list = orderRows(getState(), getUi().adminDay);
        download(createOrderWorkbook(list, orderTotals(getState(), getUi().adminDay)), XLSX_MIME_TYPE, 'Pedidos_Kopius_' + getUi().adminDay + '.xlsx');
        notifyUser('Descargamos el listado en Excel.');
      },
      send: b => {
        const day = b.dataset.day || getUi().adminDay;
        const message = previewShipment(getState(), day);
        openDialog('Enviar al catering', <>
        <div className="callout">
          <Icon name="mail" size={18} />
          <span>Se registrará una simulación de correo.</span>
        </div>
        <EmailPreview message={message} />
      </>, async () => {
          const entry = await commit(state => {
            if (JSON.stringify(previewShipment(state, day)) !== JSON.stringify(message)) fail('El correo cambió. Cerrá esta vista y revisalo de nuevo.');
            return sendShipment(state, day, state.session);
          });
          finish(entry.status === 'Error de simulación' ? 'La simulación falló. Revisá la configuración.' : 'Registramos el envío simulado.');
        }, 'Confirmar envío simulado');
      },
      'sent-preview': b => {
        const entry = getState().sends.find(state => state.id === b.dataset.id) || getState().sends[Number(b.dataset.id)];
        if (!entry) fail('No encontramos ese envío.');
        openDialog('Correo simulado · ' + date(entry.day), <EmailPreview message={entry} />);
      },
      'clear-send': () => {
        getUi().sendDay = '';
        render();
      }
    },
    forms: {
      'catering-form': async data => {
        const to = parseRecipients(data.to);
        if (!to.length || !to.every(isValidEmail) || !trimmedField(data, 'subject') || !trimmedField(data, 'provider')) {
          await commit(state => notify(state, state.session, 'No se guardó la configuración del catering. Revisá el proveedor, el asunto y los destinatarios.'));
          fail('Revisá el proveedor, el asunto y las direcciones de correo.');
        }
        await commit(state => {
          requireActor(state, state.session, true);
          state.catering = {
            provider: trimmedField(data, 'provider'),
            to: to.join(', '),
            subject: trimmedField(data, 'subject'),
            intro: trimmedField(data, 'intro'),
            signature: trimmedField(data, 'signature'),
            auto: data.auto === 'on'
          };
        });
        finish('Guardamos la configuración del catering.');
      }
    }
  };
}
export { createCateringHandlers };
