export type ContentType = 'video' | 'article' | 'documentation' | 'github' | 'pdf' | 'website';

export interface Collection {
  id?: number;
  name: string;
  color: string;
  icon: string;
}

export interface Link {
  id?: number;
  url: string;
  title: string;
  description: string;
  thumbnail: string;
  favicon: string;
  type: ContentType;
  tags: string[];
  notes: string;
  collectionId: number | null;
  createdAt: Date;
}

export interface Playlist {
  id?: number;
  name: string;
  description: string;
  createdAt: Date;
}

export interface PlaylistItem {
  id?: number;
  playlistId: number;
  linkId: number;
  order: number;
  completed: boolean;
}

export interface Settings {
  id?: number;
  autoNext: boolean;
  countdownSeconds: number;
  floatingController: boolean;
  darkMode: boolean;
  openLinksInCurrentTab: boolean;
}

export interface PlaybackState {
  id?: number;
  currentPlaylistId: number | null;
  currentPlaylistItemId: number | null;
  currentIndex: number;
  playing: boolean;
}
