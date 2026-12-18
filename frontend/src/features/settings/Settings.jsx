import { PageHeading } from '../../components/PageHeading.jsx';
import { EmployeeDomains } from './EmployeeDomains.jsx';

function Settings() {
  return <>
    <PageHeading title="Configuración" subtitle="Zona horaria de Buenos Aires." />
    <EmployeeDomains />
  </>;
}

export { Settings };
