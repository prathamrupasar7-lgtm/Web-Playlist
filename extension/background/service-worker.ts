import type { PlaybackSnapshot, ExtensionMessage, PlaylistSummary } from '../shared/types';

const STORAGE_KEY = 'web-playlist-playback';
const SETTINGS_KEY = 'web-playlist-settings';
const VIDEO_TAB_KEY = 'web-playlist-video-tab';

const DB_NAME = 'WebPlaylistDB';
const DB_VERSION = 1;

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function getAllFromStore(db: IDBDatabase, storeName: string): Promise<unknown[]> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function getFromStore(db: IDBDatabase, storeName: string, key: unknown): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const request = store.get(key);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function putToStore(db: IDBDatabase, storeName: string, value: unknown): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const request = store.put(value);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

async function hasWebPlaylistDB(): Promise<boolean> {
  try {
    const db = await openDB();
    const names = Array.from(db.objectStoreNames);
    db.close();
    return names.includes('playbackState');
  } catch {
    return false;
  }
}

async function readPlaybackState(): Promise<PlaybackSnapshot | null> {
  try {
    const db = await openDB();
    const raw = await getFromStore(db, 'playbackState', 1) as { currentPlaylistId: number | null; currentPlaylistItemId: number | null; currentIndex: number; playing: boolean } | undefined;
    if (!raw || !raw.currentPlaylistId) {
      db.close();
      return null;
    }

    let playlistName: string | undefined;
    let currentItemTitle: string | undefined;
    let progress: { total: number; completed: number; percentage: number } | undefined;

    const playlist = await getFromStore(db, 'playlists', raw.currentPlaylistId) as { id: number; name: string } | undefined;
    playlistName = playlist?.name;

    const allItems = await getAllFromStore(db, 'playlistItems') as { id: number; playlistId: number; linkId: number; order: number; completed: boolean }[];
    const playlistItems = allItems
      .filter((i) => i.playlistId === raw.currentPlaylistId)
      .sort((a, b) => a.order - b.order);

    const total = playlistItems.length;
    const completed = playlistItems.filter((i) => i.completed).length;
    progress = { total, completed, percentage: total > 0 ? Math.round((completed / total) * 100) : 0 };

    if (raw.currentPlaylistItemId) {
      const currentItem = playlistItems.find((i) => i.id === raw.currentPlaylistItemId);
      if (currentItem) {
        const link = await getFromStore(db, 'links', currentItem.linkId) as { title: string } | undefined;
        currentItemTitle = link?.title;
      }
    }

    db.close();

    return {
      currentPlaylistId: raw.currentPlaylistId,
      currentPlaylistItemId: raw.currentPlaylistItemId,
      currentIndex: raw.currentIndex,
      playing: raw.playing,
      playlistName,
      currentItemTitle,
      progress,
    };
  } catch {
    return null;
  }
}

async function readAllPlaylists(): Promise<PlaylistSummary[]> {
  try {
    const db = await openDB();
    const playlists = await getAllFromStore(db, 'playlists') as { id: number; name: string }[];
    const allItems = await getAllFromStore(db, 'playlistItems') as { playlistId: number; completed: boolean }[];
    db.close();

    return playlists.map((p) => {
      const items = allItems.filter((i) => i.playlistId === p.id);
      const total = items.length;
      const completed = items.filter((i) => i.completed).length;
      return {
        id: p.id,
        name: p.name,
        total,
        completed,
        percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
      };
    });
  } catch {
    return [];
  }
}

async function markItemCompleted(playlistItemId: number) {
  const db = await openDB();
  const item = await getFromStore(db, 'playlistItems', playlistItemId) as { id: number; playlistId: number } | undefined;
  if (item) {
    await putToStore(db, 'playlistItems', { ...item, completed: true });
  }
  db.close();
}

async function findNextIncomplete(playlistId: number, afterItemId: number): Promise<number | null> {
  const db = await openDB();
  const allItems = await getAllFromStore(db, 'playlistItems') as { id: number; playlistId: number; order: number; completed: boolean }[];
  db.close();

  const sorted = allItems
    .filter((i) => i.playlistId === playlistId)
    .sort((a, b) => a.order - b.order);

  const currentIdx = sorted.findIndex((i) => i.id === afterItemId);
  for (let i = currentIdx + 1; i < sorted.length; i++) {
    if (!sorted[i].completed) return sorted[i].id;
  }
  for (let i = 0; i < currentIdx; i++) {
    if (!sorted[i].completed) return sorted[i].id;
  }
  return null;
}

async function findPrevIncomplete(playlistId: number, beforeItemId: number): Promise<number | null> {
  const db = await openDB();
  const allItems = await getAllFromStore(db, 'playlistItems') as { id: number; playlistId: number; order: number; completed: boolean }[];
  db.close();

  const sorted = allItems
    .filter((i) => i.playlistId === playlistId)
    .sort((a, b) => a.order - b.order);

  const currentIdx = sorted.findIndex((i) => i.id === beforeItemId);
  for (let i = currentIdx - 1; i >= 0; i--) {
    if (!sorted[i].completed) return sorted[i].id;
  }
  for (let i = sorted.length - 1; i > currentIdx; i--) {
    if (!sorted[i].completed) return sorted[i].id;
  }
  return null;
}

async function updatePlaybackAndSync(itemId: number | null, playlistId: number, playing: boolean) {
  const db = await openDB();
  const allItems = await getAllFromStore(db, 'playlistItems') as { id: number; playlistId: number; order: number }[];
  const playlistItems = allItems
    .filter((i) => i.playlistId === playlistId)
    .sort((a, b) => a.order - b.order);

  const idx = itemId ? playlistItems.findIndex((i) => i.id === itemId) : 0;
  const state = {
    id: 1,
    currentPlaylistId: playlistId,
    currentPlaylistItemId: itemId,
    currentIndex: idx >= 0 ? idx : 0,
    playing,
  };

  await putToStore(db, 'playbackState', state);
  db.close();

  const snapshot = await readPlaybackState();
  if (snapshot) {
    await chrome.storage.local.set({ [STORAGE_KEY]: snapshot });
  }
}

async function getLinkForItemId(itemId: number): Promise<{ url: string; title: string } | null> {
  const db = await openDB();
  const item = await getFromStore(db, 'playlistItems', itemId) as { linkId: number } | undefined;
  if (!item) { db.close(); return null; }
  const link = await getFromStore(db, 'links', item.linkId) as { url: string; title: string } | undefined;
  db.close();
  return link || null;
}

// --- Video Tab Management ---

async function getVideoTabId(): Promise<number | null> {
  try {
    const data = await chrome.storage.local.get(VIDEO_TAB_KEY);
    const val = data[VIDEO_TAB_KEY];
    return val?.tabId ?? null;
  } catch {
    return null;
  }
}

async function setVideoTabId(tabId: number): Promise<void> {
  await chrome.storage.local.set({ [VIDEO_TAB_KEY]: { tabId } });
}

async function clearVideoTabId(): Promise<void> {
  await chrome.storage.local.set({ [VIDEO_TAB_KEY]: null });
}

async function isVideoTabAlive(): Promise<boolean> {
  const tabId = await getVideoTabId();
  if (tabId == null) return false;
  try {
    await chrome.tabs.get(tabId);
    return true;
  } catch {
    await clearVideoTabId();
    return false;
  }
}

async function ensureVideoTab(): Promise<number | null> {
  const existing = await getVideoTabId();
  if (existing != null) {
    try {
      const tab = await chrome.tabs.get(existing);
      if (tab) return existing;
    } catch {
      await clearVideoTabId();
    }
  }
  return null;
}

async function navigateToItem(itemId: number): Promise<boolean> {
  const link = await getLinkForItemId(itemId);
  if (!link) return false;

  const tabId = await ensureVideoTab();
  if (tabId != null) {
    chrome.tabs.update(tabId, { url: link.url, active: true });
    return true;
  }

  const tab = await chrome.tabs.create({ url: link.url, active: false });
  if (tab.id) {
    await setVideoTabId(tab.id);
    return true;
  }
  return false;
}

async function navigateVideoTab(url: string): Promise<void> {
  const tabId = await ensureVideoTab();
  if (tabId != null) {
    chrome.tabs.update(tabId, { url, active: true });
  } else {
    const tab = await chrome.tabs.create({ url, active: false });
    if (tab.id) {
      await setVideoTabId(tab.id);
    }
  }
}

async function sendMessageToVideoTab(msg: ExtensionMessage): Promise<boolean> {
  const tabId = await getVideoTabId();
  if (tabId == null) return false;
  try {
    await chrome.tabs.sendMessage(tabId, msg);
    return true;
  } catch {
    return false;
  }
}

// --- Handlers ---

async function handleVideoComplete(playlistItemId: number, senderTabId?: number) {
  const state = await readPlaybackState();
  if (!state?.currentPlaylistId) return;

  await markItemCompleted(playlistItemId);

  const settings = (await chrome.storage.local.get(SETTINGS_KEY))[SETTINGS_KEY] as { autoNext?: boolean; countdownSeconds?: number } | undefined;
  if (settings?.autoNext === false) {
    const updated = await readPlaybackState();
    if (updated) await chrome.storage.local.set({ [STORAGE_KEY]: updated });
    return;
  }

  const nextId = await findNextIncomplete(state.currentPlaylistId, playlistItemId);
  if (nextId) {
    await updatePlaybackAndSync(nextId, state.currentPlaylistId, true);
    await navigateToItem(nextId);
  } else {
    await updatePlaybackAndSync(null, state.currentPlaylistId, false);
  }
}

async function handleNext() {
  const state = await readPlaybackState();
  if (!state?.currentPlaylistId || !state.currentPlaylistItemId) return;
  const nextId = await findNextIncomplete(state.currentPlaylistId, state.currentPlaylistItemId);
  if (nextId) {
    await updatePlaybackAndSync(nextId, state.currentPlaylistId, true);
    await navigateToItem(nextId);
  }
}

async function handlePrev() {
  const state = await readPlaybackState();
  if (!state?.currentPlaylistId || !state.currentPlaylistItemId) return;
  const prevId = await findPrevIncomplete(state.currentPlaylistId, state.currentPlaylistItemId);
  if (prevId) {
    await updatePlaybackAndSync(prevId, state.currentPlaylistId, true);
    await navigateToItem(prevId);
  }
}

async function handlePlay() {
  const state = await readPlaybackState();
  if (!state?.currentPlaylistId) return;
  await updatePlaybackAndSync(state.currentPlaylistItemId, state.currentPlaylistId, true);

  if (state.currentPlaylistItemId) {
    const link = await getLinkForItemId(state.currentPlaylistItemId);
    if (link) {
      await navigateVideoTab(link.url);
    }
  }
}

async function handlePause() {
  const state = await readPlaybackState();
  if (!state?.currentPlaylistId) return;
  await updatePlaybackAndSync(state.currentPlaylistItemId, state.currentPlaylistId, false);
}

async function handleStop() {
  const state = await readPlaybackState();
  if (!state?.currentPlaylistId) return;
  await updatePlaybackAndSync(null, state.currentPlaylistId, false);
  await clearVideoTabId();
}

// --- Tab lifecycle ---

chrome.tabs.onRemoved.addListener(async (tabId) => {
  const videoTabId = await getVideoTabId();
  if (videoTabId === tabId) {
    await clearVideoTabId();
    const state = await readPlaybackState();
    if (state?.currentPlaylistId) {
      await updatePlaybackAndSync(null, state.currentPlaylistId, false);
    }
  }
});

// --- Init & Message Listener ---

async function init() {
  const hasDB = await hasWebPlaylistDB();
  if (!hasDB) return;

  const snapshot = await readPlaybackState();
  if (snapshot) {
    await chrome.storage.local.set({ [STORAGE_KEY]: snapshot });
  }
}

chrome.runtime.onMessage.addListener((msg: ExtensionMessage, sender, sendResponse) => {
  const senderTabId = sender.tab?.id;
  if (msg.type === 'VIDEO_COMPLETE') {
    handleVideoComplete(msg.playlistItemId, senderTabId);
  } else if (msg.type === 'NEXT') {
    handleNext();
  } else if (msg.type === 'PREV') {
    handlePrev();
  } else if (msg.type === 'PLAY') {
    handlePlay();
  } else if (msg.type === 'PAUSE') {
    handlePause();
  } else if (msg.type === 'STOP') {
    handleStop();
  }
  sendResponse({ ok: true });
});

init();
