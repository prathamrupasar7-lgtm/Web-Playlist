import Dexie from 'dexie';
import type { Table } from 'dexie';
import type { Collection, Link, Playlist, PlaylistItem, Settings, PlaybackState } from '../types';

class WebPlaylistDB extends Dexie {
  collections!: Table<Collection>;
  links!: Table<Link>;
  playlists!: Table<Playlist>;
  playlistItems!: Table<PlaylistItem>;
  settings!: Table<Settings>;
  playbackState!: Table<PlaybackState>;

  constructor() {
    super('WebPlaylistDB');
    this.version(1).stores({
      collections: '++id, name',
      links: '++id, url, collectionId, type, *tags',
      playlists: '++id, name',
      playlistItems: '++id, playlistId, linkId, order, completed',
      settings: 'id',
      playbackState: 'id',
    });
  }
}

export const db = new WebPlaylistDB();
