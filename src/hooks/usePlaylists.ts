import { useState, useEffect, useCallback } from 'react';
import type { Playlist } from '../types';
import {
  getAllPlaylists,
  getPlaylistById,
  createPlaylist,
  updatePlaylist,
  deletePlaylist,
  getPlaylistItems,
  addPlaylistItem,
  removePlaylistItem,
  reorderPlaylistItems,
  markItemCompleted,
} from '../db/playlists';
import { getPlaybackState, updatePlaybackState } from '../db/playback';

export interface PlaylistProgress {
  total: number;
  completed: number;
  percentage: number;
}

export function usePlaylists() {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [progressMap, setProgressMap] = useState<Map<number, PlaylistProgress>>(new Map());

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      const all = await getAllPlaylists();
      setPlaylists(all);

      const map = new Map<number, PlaylistProgress>();
      for (const p of all) {
        const items = await getPlaylistItems(p.id!);
        const total = items.length;
        const completed = items.filter((i) => i.completed).length;
        map.set(p.id!, {
          total,
          completed,
          percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
        });
      }
      setProgressMap(map);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load playlists');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addPlaylist = useCallback(async (data: Omit<Playlist, 'id'>) => {
    const id = await createPlaylist(data);
    await refresh();
    return id;
  }, [refresh]);

  const editPlaylist = useCallback(async (id: number, changes: Partial<Playlist>) => {
    await updatePlaylist(id, changes);
    await refresh();
  }, [refresh]);

  const removePlaylist = useCallback(async (id: number) => {
    await deletePlaylist(id);
    await refresh();
  }, [refresh]);

  const getPlaylist = useCallback(async (id: number) => {
    return getPlaylistById(id);
  }, []);

  const getItems = useCallback(async (playlistId: number) => {
    return getPlaylistItems(playlistId);
  }, []);

  const getProgress = useCallback(async (playlistId: number) => {
    const items = await getPlaylistItems(playlistId);
    const total = items.length;
    const completed = items.filter((i) => i.completed).length;
    return {
      total,
      completed,
      percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
    };
  }, []);

  const addItem = useCallback(async (playlistId: number, linkId: number) => {
    await addPlaylistItem(playlistId, linkId);
  }, []);

  const removeItem = useCallback(async (id: number) => {
    await removePlaylistItem(id);
  }, []);

  const reorder = useCallback(async (playlistId: number, itemIds: number[]) => {
    await reorderPlaylistItems(playlistId, itemIds);
  }, []);

  const markCompleted = useCallback(async (playlistItemId: number) => {
    await markItemCompleted(playlistItemId);
    const state = await getPlaybackState();
    if (state.currentPlaylistItemId === playlistItemId) {
      const items = await getPlaylistItems(state.currentPlaylistId!);
      const nextIncomplete = items.find((i) => !i.completed);
      if (nextIncomplete) {
        await updatePlaybackState({
          currentPlaylistItemId: nextIncomplete.id!,
          currentIndex: nextIncomplete.order,
        });
      } else {
        await updatePlaybackState({
          currentPlaylistItemId: null,
          currentIndex: 0,
          playing: false,
        });
      }
    }
  }, []);

  const playPlaylist = useCallback(async (playlistId: number) => {
    const items = await getPlaylistItems(playlistId);
    const firstIncomplete = items.find((i) => !i.completed);
    if (firstIncomplete) {
      await updatePlaybackState({
        currentPlaylistId: playlistId,
        currentPlaylistItemId: firstIncomplete.id!,
        currentIndex: firstIncomplete.order,
        playing: true,
      });
    } else {
      await updatePlaybackState({
        currentPlaylistId: playlistId,
        currentPlaylistItemId: null,
        currentIndex: 0,
        playing: false,
      });
    }
  }, []);

  return {
    playlists,
    loading,
    error,
    progressMap,
    addPlaylist,
    editPlaylist,
    removePlaylist,
    getPlaylist,
    getItems,
    getProgress,
    addItem,
    removeItem,
    reorder,
    markCompleted,
    playPlaylist,
    refresh,
  };
}
