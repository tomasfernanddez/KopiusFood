import { api } from './api.js';
import { createInitialState } from '../domain/demo-state.js';
import { processDeadlines } from '../domain/deadlines.js';

function createStore(onUnauthorized) {
  let state = createInitialState();
  let version;
  let pending = false;
  let refreshed = 0;

  function accept(result) {
    state = result.state;
    version = result.version;
    refreshed++;
    return result;
  }

  function clear() {
    state = createInitialState();
    version = undefined;
    refreshed++;
  }

  async function refresh() {
    if (pending) return false;
    const requestGeneration = refreshed;
    try {
      const result = await api('workspace');
      if (pending || requestGeneration !== refreshed) return false;
      const changed = result.version !== version || result.state.session !== state.session;
      accept(result);
      return changed;
    } catch (error) {
      if (requestGeneration !== refreshed) return false;
      if (error.status === 401) onUnauthorized();
      throw error;
    }
  }

  async function write(path, method, data) {
    if (pending) throw new Error('Esperá a que termine el guardado anterior.');
    pending = true;
    const requestGeneration = refreshed;
    try {
      const result = await api(path, { method, data: { ...data, accountId: state.session } });
      if (requestGeneration === refreshed) return accept(result);
      throw new Error('La sesión cambió mientras se guardaban los datos.');
    } catch (error) {
      if (error.status === 401) onUnauthorized();
      if (error.status === 409 && requestGeneration === refreshed) {
        pending = false;
        await refresh();
      }
      throw error;
    } finally {
      pending = false;
    }
  }

  async function commit(update) {
    const draft = structuredClone(state);
    processDeadlines(draft);
    const result = update(draft);
    await write('workspace', 'PUT', { state: draft, version });
    return result;
  }

  return {
    getState: () => state,
    refresh,
    clear,
    commit,
    changeMyOrder: async data => (await write('workspace/my-order', 'POST', data)).changed,
    changeEmployeeOrder: data => write('workspace/order', 'POST', data),
    readMyNotices: () => write('workspace/read-notices', 'POST', {})
  };
}

// The previous prototype stored demo credentials together with the local order history.
function removeLegacyPasswords(storage) {
  try {
    const key = 'kopius-food.v1';
    const raw = storage.getItem(key);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (!Array.isArray(data.users) || !data.users.some(user => 'password' in user)) return;
    for (const user of data.users) delete user.password;
    data.session = null;
    storage.setItem(key, JSON.stringify(data));
  } catch {
    // Old or unavailable browser storage does not prevent sign-in.
  }
}

export { createStore, removeLegacyPasswords };
