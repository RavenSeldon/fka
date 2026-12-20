const originals = [
  { id: 'afterglow', title: 'Afterglow', art: 'lagoon' },
  { id: 'low-tide', title: 'Low Tide', art: 'guardian' },
  { id: 'night-bus', title: 'Night Bus', art: 'gaze' },
];
const defaults = {
  scene: 1,
  room: { light: 0, open: false, tea: false },
  home: { light: 0, open: false, tea: false },
  still: false,
  volume: 65,
  rain: 32,
  rainOn: true,
  shuffle: false,
  repeat: 'off',
  queue: [...originals],
  current: originals[0].id,
  position: 0,
};
const storageKey = 'little-love.v1';
let state = defaults;
let volatile = false;
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved && Array.isArray(saved.queue)) state = { ...defaults, ...saved };
} catch {
  volatile = true;
}
let timer;
function tell(text) {
  if ($('panel').open) {
    $('notice').textContent = text;
    return;
  }
  clearTimeout(timer);
  $('toast').textContent = text;
  $('toast').classList.add('show');
  timer = setTimeout(() => $('toast').classList.remove('show'), 3200);
}
function remember() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    if (!volatile) tell('Preferences will last only for this visit.');
    volatile = true;
  }
}

// Audio never leaves this origin. Keep a session copy when storage is unavailable.
const pendingFiles = new Map();
let fileDatabase;
function useFiles(mode, operation) {
  if (!fileDatabase)
    fileDatabase = new Promise((resolve, reject) => {
      const req = indexedDB.open('little-love.music', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('tracks');
      req.onerror = () => reject(req.error);
      req.onsuccess = () => resolve(req.result);
      req.onblocked = () => reject(new Error('Storage busy'));
    });
  return fileDatabase.then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction('tracks', mode);
        const req = operation(tx.objectStore('tracks'));
        tx.oncomplete = () => resolve(req.result);
        tx.onabort = () => reject(tx.error);
      }),
  );
}
async function storeFile(track, file) {
  pendingFiles.set(track.id, file);
  try {
    // Some WebKit profiles cannot persist a File directly in IndexedDB.
    const bytes = await file.arrayBuffer();
    await useFiles('readwrite', (store) => store.put({ bytes, type: file.type }, track.id));
    pendingFiles.delete(track.id);
  } catch {
    tell('Storage unavailable. Added music will last for this visit.');
  }
}
async function fetchFile(id) {
  if (pendingFiles.has(id)) return pendingFiles.get(id);
  const record = await useFiles('readonly', (store) => store.get(id)).catch(() => null);
  return record?.bytes instanceof ArrayBuffer ? new Blob([record.bytes], { type: record.type }) : null;
}
async function forgetFile(id) {
  if (!id.startsWith('file:')) return;
  pendingFiles.delete(id);
  try {
    await useFiles('readwrite', (store) => store.delete(id));
  } catch {
    tell('Could not clear the audio file from browser storage.');
  }
}
