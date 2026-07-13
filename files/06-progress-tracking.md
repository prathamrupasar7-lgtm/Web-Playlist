# Task 06 – Progress Tracking

## Objective

Track playlist progress per user, showing current item, completed items, and allowing resume from last position.

## Dependencies

- Task 02 (Database Schema)
- Task 05 (Playlists)

## Features

### Progress Data Model

Each `PlaylistItem` has a `completed` boolean. The `PlaybackState` table tracks the currently active playlist and position.

### Calculating Progress

For any playlist:
- Total items = count of PlaylistItems
- Completed items = count where `completed === true`
- Current item = item matching `currentPlaylistItemId` in PlaybackState
- Remaining = total - completed
- Percentage = completed / total * 100

### Marking Items Complete

- When user finishes an item (manually or auto-detected), mark `completed: true` on the PlaylistItem
- Update PlaybackState to point to the next incomplete item
- If all items complete, show a celebration state

### Resume Playback

- When user clicks "Play Playlist" or "Continue", app reads PlaybackState
- Opens the URL of `currentPlaylistItemId`
- If no PlaybackState exists, starts from the first incomplete item

### Progress UI Components

**Progress Bar Component:**
- Filled portion = completed items
- Shows "2 / 6 completed (33%)"
- Color changes: blue (in-progress), green (100% complete)

**Item Status Indicators:**
- Completed: checkmark icon
- Current: play icon (highlighted)
- Pending: circle icon

## Key Files

- `src/hooks/usePlayback.ts`
- `src/hooks/useProgress.ts` (new helper for computed progress)
- `src/components/ui/ProgressBar.tsx`
- `src/components/playlists/ItemStatusIcon.tsx`

## Acceptance Criteria

- [ ] Progress is calculated correctly from completed items
- [ ] Marking an item complete updates progress immediately
- [ ] PlaybackState tracks the current playlist and item
- [ ] "Play Playlist" resumes from the correct item
- [ ] When all items are done, a completion state is shown
- [ ] Progress bar renders correctly with percentage
- [ ] Progress persists across sessions in IndexedDB
