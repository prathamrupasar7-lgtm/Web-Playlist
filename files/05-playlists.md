# Task 05 – Playlists

## Objective

Allow users to create ordered playlists from saved links, with drag-and-drop reordering and sequential navigation.

## Dependencies

- Task 02 (Database Schema)
- Task 03 (Link Management)

## Features

### Create Playlist
- Name (required)
- Description (optional)

### Add Links to Playlist
- From link card: "Add to Playlist" button then select playlist
- From playlist detail: "Add Link" button then pick from existing links
- Links can be added from any collection
- Duplicates within the same playlist are allowed

### Reorder Items (Drag & Drop)
- Use @dnd-kit/sortable for smooth drag-and-drop
- Items display their order number
- Reorder updates the `order` field in all affected PlaylistItems

### Remove Items
- Remove a single item from the playlist
- Does NOT delete the underlying link

### Playlist List View

Shows each playlist as a card with:
- Playlist name
- Item count
- Completion progress bar and percentage
- "Play" and "Edit" actions

### Playlist Detail View

Shows:
- Playlist name and description
- Progress bar (completed / total)
- Ordered list of items with status icons (done, current, pending)
- "Play Playlist" button to start/resume
- "Add Link" button
- Drag handle on each item for reordering

## Drag & Drop Implementation

Use @dnd-kit with:
- `DndContext` with `closestCenter` strategy
- `SortableContext` with `verticalListSortingStrategy`
- `useSortable` hook on each playlist item
- `arrayMove` utility to update order after drag
- On drag end, batch-update all affected `order` fields in the database

## Key Files

- `src/components/playlists/PlaylistCard.tsx`
- `src/components/playlists/PlaylistList.tsx`
- `src/components/playlists/PlaylistForm.tsx`
- `src/components/playlists/PlaylistItemRow.tsx`
- `src/pages/PlaylistDetail.tsx`
- `src/hooks/usePlaylists.ts`

## Acceptance Criteria

- [ ] User can create a playlist with name and description
- [ ] User can add existing links to a playlist
- [ ] User can remove items from a playlist without deleting the link
- [ ] Drag-and-drop reordering works smoothly
- [ ] Order persists in the database after reorder
- [ ] Playlist list shows progress bars
- [ ] Playlist detail shows ordered items with status
- [ ] User can delete a playlist (with confirmation)
