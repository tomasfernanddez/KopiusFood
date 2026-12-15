async function verifyDashboard(tools) {
  await tools.text('h1', 'Dashboard');
  await tools.waitFor(() => document.querySelector('.brand-logo')?.naturalWidth > 0);
  if (document.documentElement.scrollWidth > innerWidth) throw new Error('El dashboard desborda la pantalla.');
  const metrics = [...document.querySelectorAll('.stat-number')].map(item => item.textContent);
  if (metrics.join(',') !== '1,1,0,1') throw new Error('Indicadores inesperados: ' + metrics.join(','));
}

module.exports = { verifyDashboard };
