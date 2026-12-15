const authPages = new Set(['register', 'forgot']);

export function readAuthRoute(hash) {
  const route = hash.slice(1);
  const [mode, token] = route.split('=');
  if (mode === 'verify' || mode === 'reset') return { mode, token: token || '' };
  return { mode: authPages.has(mode) ? mode : 'login' };
}
