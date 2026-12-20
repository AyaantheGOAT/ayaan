// Saves your ledger to your Claude account when the page runs as a Claude artifact, so it
// follows you across devices and survives updates. Falls back to this browser's storage.
import { store } from './store.js';

// data/users/<id> is a private collection; a document needs an even number of segments.
const DOC = (id) => `data/users/${id}/state`;

// window.claude is injected after this module first runs, so wait for it.
async function claudeReady(ms = 15000) {
  const t0 = Date.now();
  while (!window.claude?.use) { if (Date.now() - t0 > ms) return null; await new Promise((r) => setTimeout(r, 150)); }
  return window.claude;
}

export async function startSync(onRemoteLoaded) {
  try {
    const claude = await claudeReady();
    if (!claude) return 'local';
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    if (!db || !user) return 'local';
    const id = await user.id();
    if (!id) return 'local';
    const ref = db.doc(DOC(id));
    const snap = await ref.get();
    if (snap.exists && !snap.metadata?.fromCache) {
      const remote = JSON.parse(snap.data().json || '{}');
      if ((remote.savedAt || 0) > (store.get().savedAt || 0)) { store.replace(remote); onRemoteLoaded?.(); }
    }
    let timer = null, writing = false, pending = null;
    const flush = async () => {
      if (writing || !pending) return;
      writing = true; const s = pending; pending = null;
      try { await ref.set({ json: JSON.stringify(s), savedAt: s.savedAt }); } catch (err) { console.warn('ledger sync write failed', err); }
      writing = false; if (pending) flush();
    };
    store.setRemoteSaver((s) => { pending = s; clearTimeout(timer); timer = setTimeout(flush, 800); });
    if ((store.get().savedAt || 0) > ((snap.exists && snap.data().savedAt) || 0)) { pending = store.get(); flush(); }
    return 'account';
  } catch {
    return 'local';
  }
}

export async function desktopInstall() {
  try {
    const claude = await claudeReady(8000);
    const d = await claude?.use?.('desktop');
    if (!d?.install) return null;
    const st = await d.install.state();
    if (st === 'available') return { label: 'Install as Mac app', go: () => d.install.request() };
    if (st === 'installed' && d.install.open) return { label: 'Open the app', go: () => d.install.open() };
  } catch { /* not in Claude */ }
  return null;
}
