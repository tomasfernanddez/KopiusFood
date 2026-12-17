async function verifyDashboard(tools) {
  await tools.text('h1', 'Dashboard');
  await tools.waitFor(() => document.querySelector('.brand-logo')?.naturalWidth > 0);
  if (document.documentElement.scrollWidth > innerWidth) throw new Error('El dashboard desborda la pantalla.');
  await tools.text('.dashboard-summary', '1 pedido confirmado · 0 personas sin pedido');
  if (!(await tools.get('.dashboard-heading [data-control=adminDay]'))) throw new Error('Falta la fecha en el encabezado.');
  const distribution = (await tools.get('.chart summary')).parentElement;
  if (distribution.open) throw new Error('La distribución no está plegada.');
  distribution.querySelector('summary').click();
  await tools.text('.chart .bars', 'Milanesa');
  distribution.querySelector('summary').click();
}

module.exports = { verifyDashboard };
