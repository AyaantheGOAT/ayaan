// Saves your ledger to your Claude account when the page runs as a Claude artifact, so it
// follows you across devices and survives updates. Falls back to this browser's storage.
import { store } from './store.js';

const DOC = (id) => `data/users/${id}/ledger/state`;

export async function startSync(onRemoteLoaded) {
  try {
    if (!window.claude?.use) return 'local';
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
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
      try { await ref.set({ json: JSON.stringify(s), savedAt: s.savedAt }); } catch { /* retry on next change */ }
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
    const d = await window.claude?.use?.('desktop');
    if (!d?.install) return null;
    const st = await d.install.state();
    if (st === 'available') return { label: 'Install as Mac app', go: () => d.install.request() };
    if (st === 'installed' && d.install.open) return { label: 'Open the app', go: () => d.install.open() };
  } catch { /* not in Claude */ }
  return null;
}
