export function readAuthRoute(hash) {
  const route = hash.slice(1);
  const [mode, token] = route.split('=');
  if (mode === 'reset' && token) return { mode, token };
  return { mode: mode === 'forgot' ? 'forgot' : 'employee-login' };
}
