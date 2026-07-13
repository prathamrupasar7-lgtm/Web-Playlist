# Task 10 – Floating Controller & Auto Next

## Objective

Build the floating controller overlay and auto-next countdown system for seamless playlist navigation.

## Dependencies

- Task 06 (Progress Tracking)
- Task 09 (Browser Extension)

## Floating Controller

### Behavior
- Injected by content script on all pages when a playlist is active
- Renders as a small, draggable, floating widget
- Stays visible across page navigations (re-injected on each page load)
- Can be minimized to a small icon

### Controls
- Previous item
- Next item
- Pause playlist
- Resume playlist
- Progress indicator (current/total)
- Open full playlist in web app
- Minimize button

### Design
- Fixed position: bottom-right corner (default)
- Draggable to any position
- Lightweight, minimal footprint
- Shadow DOM to isolate styles
- Auto-hide after inactivity, reappear on hover near corner

### Layout

```
┌────────────────────────────────┐
│  ◀   Learn React   3/6   ▶   │
│  ████████████░░░░░░  50%       │
│  [Open] [Minimize]             │
└────────────────────────────────┘
```

Minimized state:

```
┌──────┐
│  🎵  │
└──────┘
```

## Auto Next System

### Flow

1. Video completion detected (by video-detector content script)
2. Content script sends message to service worker: `{ type: 'VIDEO_COMPLETE', playlistItemId: X }`
3. Service worker checks if `autoNext` is enabled in settings
4. If enabled:
   a. Mark current item as completed in the database
   b. Find the next incomplete item in the playlist
   c. If next item exists, trigger countdown overlay
   d. If no next item, show playlist complete notification
5. If autoNext is disabled, just mark complete and stop

### Countdown Overlay

Injected by content script when auto-next triggers:

```
┌────────────────────────────────────────┐
│                                        │
│    🎉  Lesson Complete!                │
│                                        │
│    Next: React Hooks Deep Dive         │
│                                        │
│    Opening in... 5                     │
│                                        │
│    [Open Now]    [Cancel]              │
│                                        │
└────────────────────────────────────────┘
```

- Displays for `countdownSeconds` (from settings, default 5)
- Countdown timer ticks down visually
- "Open Now" button immediately navigates to next item
- "Cancel" button dismisses the overlay and stops auto-next
- If user does nothing, auto-navigates when countdown reaches 0

### Supported Video Detection

**YouTube:**
- Listen for `onStateChange` on the YouTube player API
- State `0` = ended
- Alternative: inject script that polls `player.getPlayerState()`

**Vimeo:**
- Listen for `@finish` event via Vimeo Player API
- Alternative: listen to `message` events with `{"event":"ended"}`

**Generic HTML5 Video:**
- Listen for `ended` event on `<video>` elements
- Only trigger if video watched to at least 90% (to avoid false positives)

## Key Files

- `extension/content/controller.ts` — floating controller logic
- `extension/content/controller.css` — floating controller styles
- `extension/content/video-detector.ts` — video completion detection
- `extension/content/countdown-overlay.ts` — countdown overlay injection
- `extension/background/service-worker.ts` — auto-next orchestration

## Acceptance Criteria

- [ ] Floating controller appears when a playlist is active
- [ ] Controller can be dragged to any position
- [ ] Controller can be minimized and restored
- [ ] Previous/Next buttons work from the controller
- [ ] Pause/Resume toggles from the controller
- [ ] Progress updates in real-time on the controller
- [ ] YouTube video completion triggers auto-next
- [ ] Countdown overlay appears with correct countdown
- [ ] "Open Now" skips countdown and navigates immediately
- [ ] "Cancel" dismisses overlay and stops auto-next
- [ ] Countdown duration matches settings value
- [ ] Playlist complete state is shown when all items done
- [ ] Controller works across page navigations
