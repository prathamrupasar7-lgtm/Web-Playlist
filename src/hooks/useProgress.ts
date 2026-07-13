import { useState, useCallback } from 'react';
import { getPlaylistItems } from '../db/playlists';

export interface Progress {
  total: number;
  completed: number;
  remaining: number;
  percentage: number;
  isComplete: boolean;
}

const EMPTY: Progress = { total: 0, completed: 0, remaining: 0, percentage: 0, isComplete: false };

export function useProgress() {
  const [progress, setProgress] = useState<Progress>(EMPTY);

  const calculate = useCallback(async (playlistId: number) => {
    const items = await getPlaylistItems(playlistId);
    const total = items.length;
    const completed = items.filter((i) => i.completed).length;
    const remaining = total - completed;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    const p: Progress = { total, completed, remaining, percentage, isComplete: total > 0 && remaining === 0 };
    setProgress(p);
    return p;
  }, []);

  return { progress, calculate };
}
