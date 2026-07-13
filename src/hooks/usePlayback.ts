import { useState, useEffect, useCallback } from 'react';
import type { PlaybackState } from '../types';
import { getPlaybackState, updatePlaybackState } from '../db/playback';
import { getPlaylistItems, markItemCompleted } from '../db/playlists';
import { getLinkById } from '../db/links';

export function usePlayback() {
  const [state, setState] = useState<PlaybackState | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const s = await getPlaybackState();
    setState(s);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const play = useCallback(async (playlistId: number) => {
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
    await refresh();
  }, [refresh]);

  const pause = useCallback(async () => {
    await updatePlaybackState({ playing: false });
    await refresh();
  }, [refresh]);

  const resume = useCallback(async () => {
    await updatePlaybackState({ playing: true });
    await refresh();
  }, [refresh]);

  const stop = useCallback(async () => {
    await updatePlaybackState({
      currentPlaylistId: null,
      currentPlaylistItemId: null,
      currentIndex: 0,
      playing: false,
    });
    await refresh();
  }, [refresh]);

  const markAndAdvance = useCallback(async (playlistItemId: number) => {
    if (!state?.currentPlaylistId) return;
    await markItemCompleted(playlistItemId);

    const items = await getPlaylistItems(state.currentPlaylistId);
    const nextIncomplete = items.find((i) => !i.completed);
    if (nextIncomplete) {
      await updatePlaybackState({
        currentPlaylistItemId: nextIncomplete.id!,
        currentIndex: nextIncomplete.order,
        playing: true,
      });
    } else {
      await updatePlaybackState({
        currentPlaylistItemId: null,
        currentIndex: 0,
        playing: false,
      });
    }
    await refresh();
  }, [state, refresh]);

  const goNext = useCallback(async (): Promise<string | null> => {
    if (!state?.currentPlaylistId || !state.currentPlaylistItemId) return null;
    const items = await getPlaylistItems(state.currentPlaylistId);
    if (items.length === 0) return null;
    const currentIdx = items.findIndex((i) => i.id === state.currentPlaylistItemId);
    const nextIdx = currentIdx + 1 < items.length ? currentIdx + 1 : 0;
    const nextItem = items[nextIdx];
    await updatePlaybackState({
      currentPlaylistItemId: nextItem.id!,
      currentIndex: nextItem.order,
      playing: true,
    });
    await refresh();
    const link = await getLinkById(nextItem.linkId);
    return link?.url ?? null;
  }, [state, refresh]);

  const goPrev = useCallback(async (): Promise<string | null> => {
    if (!state?.currentPlaylistId || !state.currentPlaylistItemId) return null;
    const items = await getPlaylistItems(state.currentPlaylistId);
    if (items.length === 0) return null;
    const currentIdx = items.findIndex((i) => i.id === state.currentPlaylistItemId);
    const prevIdx = currentIdx - 1 >= 0 ? currentIdx - 1 : items.length - 1;
    const prevItem = items[prevIdx];
    await updatePlaybackState({
      currentPlaylistItemId: prevItem.id!,
      currentIndex: prevItem.order,
      playing: true,
    });
    await refresh();
    const link = await getLinkById(prevItem.linkId);
    return link?.url ?? null;
  }, [state, refresh]);

  return {
    state,
    loading,
    refresh,
    play,
    pause,
    resume,
    stop,
    markAndAdvance,
    goNext,
    goPrev,
  };
}
