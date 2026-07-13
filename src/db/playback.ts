import { db } from './db';
import type { PlaybackState } from '../types';

const DEFAULT_STATE: PlaybackState = {
  id: 1,
  currentPlaylistId: null,
  currentPlaylistItemId: null,
  currentIndex: 0,
  playing: false,
};

export async function getPlaybackState(): Promise<PlaybackState> {
  const existing = await db.playbackState.get(1);
  if (existing) return existing;
  await db.playbackState.add(DEFAULT_STATE);
  return DEFAULT_STATE;
}

export async function updatePlaybackState(changes: Partial<PlaybackState>): Promise<void> {
  await db.playbackState.update(1, changes);
}
