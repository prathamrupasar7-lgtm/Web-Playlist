# Task 02 – Database Schema & Layer

## Objective

Define all TypeScript interfaces and Dexie.js database tables, plus helper functions for CRUD operations on each table.

## Dependencies

- Task 01 (Project Setup)

## TypeScript Interfaces

```typescript
interface Collection {
  id?: number;
  name: string;
  color: string;
  icon: string;
}

interface Link {
  id?: number;
  url: string;
  title: string;
  description: string;
  thumbnail: string;
  favicon: string;
  type: ContentType;
  tags: string[];
  notes: string;
  collectionId: number;
  createdAt: Date;
}

type ContentType = 'video' | 'article' | 'documentation' | 'github' | 'pdf' | 'website';

interface Playlist {
  id?: number;
  name: string;
  description: string;
  createdAt: Date;
}

interface PlaylistItem {
  id?: number;
  playlistId: number;
  linkId: number;
  order: number;
  completed: boolean;
}

interface Settings {
  id?: number;
  autoNext: boolean;
  countdownSeconds: number;
  floatingController: boolean;
  darkMode: boolean;
  openLinksInCurrentTab: boolean;
}

interface PlaybackState {
  id?: number;
  currentPlaylistId: number | null;
  currentPlaylistItemId: number | null;
  currentIndex: number;
  playing: boolean;
}
```

## Dexie Schema

```typescript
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
```

## Database Helper Modules

### `collections.ts`
- `getAllCollections()` → Collection[]
- `getCollectionById(id)` → Collection
- `createCollection(data)` → number
- `updateCollection(id, changes)` → void
- `deleteCollection(id)` → void (also deletes associated links)

### `links.ts`
- `getAllLinks()` → Link[]
- `getLinksByCollectionId(collectionId)` → Link[]
- `getLinkById(id)` → Link
- `createLink(data)` → number
- `updateLink(id, changes)` → void
- `deleteLink(id)` → void
- `searchLinks(query)` → Link[] (search by title, url, tags)

### `playlists.ts`
- `getAllPlaylists()` → Playlist[]
- `getPlaylistById(id)` → Playlist
- `createPlaylist(data)` → number
- `updatePlaylist(id, changes)` → void
- `deletePlaylist(id)` → void (also deletes playlistItems)
- `getPlaylistItems(playlistId)` → PlaylistItem[] (ordered by `order`)
- `addPlaylistItem(playlistId, linkId)` → number
- `removePlaylistItem(id)` → void
- `reorderPlaylistItems(playlistId, itemIds[])` → void
- `markItemCompleted(playlistItemId)` → void

### `settings.ts`
- `getSettings()` → Settings
- `updateSettings(changes)` → void
- Initialize defaults on first run: `{ id: 1, autoNext: true, countdownSeconds: 5, floatingController: true, darkMode: false, openLinksInCurrentTab: false }`

### `playback.ts`
- `getPlaybackState()` → PlaybackState
- `updatePlaybackState(changes)` → void
- Initialize: `{ id: 1, currentPlaylistId: null, currentPlaylistItemId: null, currentIndex: 0, playing: false }`

## Acceptance Criteria

- [ ] All 6 tables created in Dexie with correct indexes
- [ ] TypeScript interfaces match schema exactly
- [ ] CRUD helper functions exist for each table
- [ ] Settings and PlaybackState auto-initialize on first run
- [ ] Deleting a collection cascades to its links
- [ ] Deleting a playlist cascades to its playlistItems
