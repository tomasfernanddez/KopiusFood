import { PageHeading } from '../../components/PageHeading.jsx';
import { OrderTable } from './OrderTable.jsx';
function History({
  state,
  actor,
  ui,
  at
}) {
  return <>
      <PageHeading title="Mi historial" subtitle="Revisá tus pedidos anteriores, futuros y cancelados." />
      <section className="panel table-panel"><OrderTable state={state} actor={actor} ui={ui} at={at} own={true} /></section>
    </>;
}
export { History };
