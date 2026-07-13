const STORAGE_KEY = 'web-playlist-playback';

const DB_NAME = 'WebPlaylistDB';
const DB_VERSION = 1;

let hasDB = false;
let lastState: string | null = null;

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function readStore(db: IDBDatabase, store: string, key: unknown): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readonly');
    const req = tx.objectStore(store).get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function getAllStore(db: IDBDatabase, store: string): Promise<unknown[]> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readonly');
    const req = tx.objectStore(store).getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function checkDB() {
  try {
    const db = await openDB();
    const names = Array.from(db.objectStoreNames);
    hasDB = names.includes('playbackState');
    db.close();
  } catch {
    hasDB = false;
  }
}

async function syncToStorage() {
  if (!hasDB) return;
  try {
    const db = await openDB();
    const raw = await readStore(db, 'playbackState', 1) as {
      currentPlaylistId: number | null;
      currentPlaylistItemId: number | null;
      currentIndex: number;
      playing: boolean;
    } | undefined;

    if (!raw || !raw.currentPlaylistId) {
      db.close();
      await chrome.storage.local.set({ [STORAGE_KEY]: null });
      lastState = null;
      return;
    }

    let playlistName: string | undefined;
    let currentItemTitle: string | undefined;
    let progress: { total: number; completed: number; percentage: number } | undefined;

    const playlist = await readStore(db, 'playlists', raw.currentPlaylistId) as { name: string } | undefined;
    playlistName = playlist?.name;

    const allItems = (await getAllStore(db, 'playlistItems')) as {
      id: number; playlistId: number; linkId: number; order: number; completed: boolean;
    }[];
    const items = allItems
      .filter((i) => i.playlistId === raw.currentPlaylistId)
      .sort((a, b) => a.order - b.order);

    const total = items.length;
    const completed = items.filter((i) => i.completed).length;
    progress = { total, completed, percentage: total > 0 ? Math.round((completed / total) * 100) : 0 };

    if (raw.currentPlaylistItemId) {
      const cur = items.find((i) => i.id === raw.currentPlaylistItemId);
      if (cur) {
        const link = await readStore(db, 'links', cur.linkId) as { title: string } | undefined;
        currentItemTitle = link?.title;
      }
    }

    db.close();

    const snapshot = {
      currentPlaylistId: raw.currentPlaylistId,
      currentPlaylistItemId: raw.currentPlaylistItemId,
      currentIndex: raw.currentIndex,
      playing: raw.playing,
      playlistName,
      currentItemTitle,
      progress,
    };

    const json = JSON.stringify(snapshot);
    if (json !== lastState) {
      lastState = json;
      await chrome.storage.local.set({ [STORAGE_KEY]: snapshot });
    }
  } catch {
    // DB not ready yet
  }
}

async function init() {
  await checkDB();
  if (hasDB) {
    await syncToStorage();
    setInterval(syncToStorage, 1500);
  }

  if (!hasDB) {
    setTimeout(async () => {
      await checkDB();
      if (hasDB) {
        await syncToStorage();
        setInterval(syncToStorage, 1500);
      }
    }, 2000);
  }
}

init();
