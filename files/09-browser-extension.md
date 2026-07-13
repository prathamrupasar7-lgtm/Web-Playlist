# Task 09 – Browser Extension

## Objective

Build a Chrome Manifest V3 browser extension that acts as the playback controller for Web Playlist playlists.

## Dependencies

- Task 02 (Database Schema)
- Task 05 (Playlists)
- Task 06 (Progress Tracking)

## Architecture

The extension communicates with the web app through `chrome.storage.local` as a shared data layer. Both the web app and extension read/write to the same storage keys.

### Communication Flow

```
Web App (writes) --> chrome.storage.local --> Extension (reads)
Extension (writes) --> chrome.storage.local --> Web App (reads)
```

Alternatively, use `chrome.runtime.sendMessage` / `chrome.runtime.onMessage` for real-time events.

## Extension Files

```
extension/
├── manifest.json           # MV3 manifest
├── popup/
│   ├── popup.html
│   ├── popup.tsx           # Extension popup UI
│   └── popup.css
├── background/
│   └── service-worker.ts   # Background service worker
├── content/
│   ├── controller.ts       # Floating controller injection
│   └── video-detector.ts   # Video completion detection
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── shared/
    └── types.ts            # Shared types
```

## manifest.json

```json
{
  "manifest_version": 3,
  "name": "Web Playlist",
  "version": "0.1.0",
  "description": "Navigate through your web playlists",
  "permissions": ["storage", "activeTab", "tabs"],
  "action": {
    "default_popup": "popup/popup.html",
    "default_icon": "icons/icon128.png"
  },
  "background": {
    "service_worker": "background/service-worker.ts"
  },
  "content_scripts": [
    {
      "matches": ["<all_urls>"],
      "js": ["content/controller.ts", "content/video-detector.ts"],
      "css": ["content/controller.css"]
    }
  ],
  "icons": {
    "16": "icons/icon16.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png"
  }
}
```

## Extension Popup UI

```
┌────────────────────────────┐
│  Web Playlist              │
├────────────────────────────┤
│                            │
│  Learn React               │
│  3. State Management       │
│  ████████░░░░ 33%          │
│                            │
│  [◀ Prev] [▶ Next]        │
│  [⏸ Pause] [⏹ Stop]       │
│                            │
│  ── Other Playlists ──     │
│  AI Course        8%       │
│  System Design    50%      │
│                            │
│  [Open Dashboard]          │
└────────────────────────────┘
```

## Service Worker (background/service-worker.ts)

Responsibilities:
- Listen for storage changes from web app
- Manage active playlist state
- Handle "next" and "previous" navigation requests from content scripts
- Open new tabs for playlist items
- Track which tab is playing the current item

## Content Script (content/video-detector.ts)

Responsibilities:
- Detect supported video players (YouTube, Vimeo)
- Listen for video completion events (`ended` event on `<video>` element)
- For YouTube: listen to `yt-player-state-change` or poll player state
- When video ends, send message to service worker
- Service worker triggers auto-next flow

## Content Script (content/controller.ts)

Responsibilities:
- Inject floating controller into the page
- Render as a Shadow DOM element to avoid style conflicts
- Display: prev, next, pause, resume, progress, minimize
- Handle drag to reposition
- Respond to messages from service worker (update progress, etc.)

## Key Files

- `extension/manifest.json`
- `extension/popup/popup.tsx`
- `extension/background/service-worker.ts`
- `extension/content/video-detector.ts`
- `extension/content/controller.ts`
- `extension/shared/types.ts`

## Acceptance Criteria

- [ ] Extension installs and appears in Chrome toolbar
- [ ] Popup shows current playlist and item
- [ ] Previous/Next buttons navigate between items
- [ ] Extension opens playlist items in new/current tab
- [ ] Video completion is detected on YouTube
- [ ] Floating controller appears on web pages
- [ ] Floating controller can be dragged and minimized
- [ ] Extension communicates with web app via storage
- [ ] Pause/Resume toggles playback state
