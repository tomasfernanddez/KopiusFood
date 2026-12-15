function StatusBadge({
  children: value
}) {
  const kind = /Cancelad|Error/.test(value) ? 'red' : /Desactual|Cerrad|Pendiente/.test(value) ? 'amber' : /Confirm|Abierta|Reabierta|simulado|Activ/.test(value) ? 'green' : 'gray';
  return <span className={"badge " + kind}>{value}</span>;
}

export { StatusBadge };
