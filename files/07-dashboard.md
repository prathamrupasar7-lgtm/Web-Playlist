# Task 07 – Dashboard

## Objective

Build the main dashboard page that gives users an immediate overview of their playlists, collections, and recent activity.

## Dependencies

- Task 04 (Collections)
- Task 05 (Playlists)
- Task 06 (Progress Tracking)

## Layout

```
┌──────────────────────────────────────────────────────────────┐
│  Web Playlist                              [Settings] [Save] │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  Continue Listening                                           │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ ▶ Learn React - State Management          33% done   │   │
│  │   [Continue]                                         │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
│  Recent Playlists                                             │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐              │
│  │ AI Course  │ │ Design     │ │ System     │              │
│  │ 8% ▓░░░░░ │ │ 0% ░░░░░░ │ │ 50% ▓▓▓░░ │              │
│  └────────────┘ └────────────┘ └────────────┘              │
│                                                              │
│  Collections                                                  │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐              │
│  │ 🟦Prog │ │ 🟩 AI  │ │ 🟨Des  │ │ 🟥Fin │              │
│  │ 24     │ │ 12     │ │ 8      │ │ 5      │              │
│  └────────┘ └────────┘ └────────┘ └────────┘              │
│                                                              │
│  Recently Saved                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Intro to TypeScript - YouTube               Video    │   │
│  │ Rust Book - docs.rs                           Doc     │   │
│  │ awesome-ai - GitHub                           GitHub  │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
│  Overall Progress                                             │
│  Total: 5 playlists, 26 items                               │
│  Completed: 8 items (31%)                                    │
│  In Progress: 2 playlists                                    │
└──────────────────────────────────────────────────────────────┘
```

## Sections

### Continue Listening
- Shows the most recently active playlist
- Displays current item title and progress
- "Continue" button resumes playback
- Only shown if there is an active playlist in PlaybackState

### Recent Playlists
- Last 5 modified playlists
- Horizontal scrollable cards
- Each card: name, progress bar, item count

### Collections
- All collections as small cards
- Shows collection icon/color and link count
- Click navigates to collection detail

### Recently Saved Links
- Last 5 saved links
- Shows title, favicon, content type
- Click opens the link URL

### Overall Progress
- Summary statistics across all playlists
- Total playlists, total items, completed items, in-progress count

## Key Files

- `src/pages/Dashboard.tsx`
- `src/components/dashboard/ContinueListening.tsx`
- `src/components/dashboard/RecentPlaylists.tsx`
- `src/components/dashboard/CollectionGrid.tsx`
- `src/components/dashboard/RecentLinks.tsx`
- `src/components/dashboard/OverallStats.tsx`

## Acceptance Criteria

- [ ] Dashboard loads with data from IndexedDB
- [ ] "Continue Listening" shows the active playlist with resume button
- [ ] Recent playlists show correct progress bars
- [ ] Collections display with link counts
- [ ] Recently saved links show title and type
- [ ] Overall stats are accurate
- [ ] Navigation to playlist/collection detail works
- [ ] Dashboard updates in real-time after data changes
