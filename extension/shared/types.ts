export interface PlaybackSnapshot {
  currentPlaylistId: number | null;
  currentPlaylistItemId: number | null;
  currentIndex: number;
  playing: boolean;
  playlistName?: string;
  currentItemTitle?: string;
  progress?: { total: number; completed: number; percentage: number };
}

export interface PlaylistSummary {
  id: number;
  name: string;
  total: number;
  completed: number;
  percentage: number;
}

export type ExtensionMessage =
  | { type: 'SYNC_STATE'; payload: PlaybackSnapshot }
  | { type: 'PLAY'; playlistId: number }
  | { type: 'PAUSE' }
  | { type: 'STOP' }
  | { type: 'NEXT' }
  | { type: 'PREV' }
  | { type: 'VIDEO_COMPLETE'; playlistItemId: number }
  | { type: 'OPEN_URL'; url: string };

export const STORAGE_KEY = 'web-playlist-playback';
export const COMMAND_KEY = 'web-playlist-command';
export const WEB_APP_ORIGIN = 'web-playlist';
