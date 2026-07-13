import { db } from './db';
import type { Playlist, PlaylistItem } from '../types';

export async function getAllPlaylists(): Promise<Playlist[]> {
  return db.playlists.toArray();
}

export async function getPlaylistById(id: number): Promise<Playlist | undefined> {
  return db.playlists.get(id);
}

export async function createPlaylist(data: Omit<Playlist, 'id'>): Promise<number> {
  return db.playlists.add(data as Playlist);
}

export async function updatePlaylist(id: number, changes: Partial<Playlist>): Promise<void> {
  await db.playlists.update(id, changes);
}

export async function deletePlaylist(id: number): Promise<void> {
  await db.transaction('rw', [db.playlists, db.playlistItems], async () => {
    await db.playlistItems.where('playlistId').equals(id).delete();
    await db.playlists.delete(id);
  });
}

export async function getPlaylistItems(playlistId: number): Promise<PlaylistItem[]> {
  return db.playlistItems
    .where('playlistId')
    .equals(playlistId)
    .sortBy('order');
}

export async function addPlaylistItem(playlistId: number, linkId: number): Promise<number> {
  const existing = await getPlaylistItems(playlistId);
  const maxOrder = existing.reduce((max, item) => Math.max(max, item.order), -1);
  return db.playlistItems.add({
    playlistId,
    linkId,
    order: maxOrder + 1,
    completed: false,
  });
}

export async function removePlaylistItem(id: number): Promise<void> {
  await db.playlistItems.delete(id);
}

export async function reorderPlaylistItems(playlistId: number, itemIds: number[]): Promise<void> {
  await db.transaction('rw', db.playlistItems, async () => {
    const valid = await db.playlistItems
      .where('playlistId')
      .equals(playlistId)
      .toArray();
    const validIds = new Set(valid.map((v) => v.id));
    for (let i = 0; i < itemIds.length; i++) {
      if (validIds.has(itemIds[i])) {
        await db.playlistItems.update(itemIds[i], { order: i });
      }
    }
  });
}

export async function markItemCompleted(playlistItemId: number): Promise<void> {
  await db.playlistItems.update(playlistItemId, { completed: true });
}
