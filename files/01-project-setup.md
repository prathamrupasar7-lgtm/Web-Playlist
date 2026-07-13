# Task 01 – Project Setup

## Objective

Initialize the Web Playlist project with the full tech stack, folder structure, and all core dependencies.

## Dependencies

None (first task).

## Tech Stack

- **Build Tool:** Vite
- **Framework:** React 18+
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS
- **Local Database:** Dexie.js (IndexedDB wrapper)
- **Drag & Drop:** @dnd-kit/core + @dnd-kit/sortable
- **Icons:** lucide-react
- **Routing:** react-router-dom v6
- **Package Manager:** npm

## Folder Structure

```
web-playlist/
├── public/
│   ├── extension/              # Browser extension files (built separately)
│   └── favicon.ico
├── src/
│   ├── components/
│   │   ├── dashboard/
│   │   ├── collections/
│   │   ├── playlists/
│   │   ├── links/
│   │   ├── settings/
│   │   └── ui/                 # Shared UI components (Button, Modal, Input, etc.)
│   ├── db/
│   │   ├── db.ts               # Dexie database instance
│   │   ├── collections.ts      # Collections table helpers
│   │   ├── links.ts            # Links table helpers
│   │   ├── playlists.ts        # Playlists + PlaylistItems helpers
│   │   ├── settings.ts         # Settings table helpers
│   │   └── playback.ts         # PlaybackState table helpers
│   ├── hooks/
│   │   ├── useCollections.ts
│   │   ├── useLinks.ts
│   │   ├── usePlaylists.ts
│   │   ├── useSettings.ts
│   │   └── usePlayback.ts
│   ├── pages/
│   │   ├── Dashboard.tsx
│   │   ├── CollectionDetail.tsx
│   │   ├── PlaylistDetail.tsx
│   │   ├── Settings.tsx
│   │   └── SaveLink.tsx
│   ├── utils/
│   │   ├── metadata.ts         # URL metadata extraction
│   │   └── content-type.ts     # Detect content type from URL
│   ├── types/
│   │   └── index.ts            # All TypeScript interfaces
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── vite.config.ts
└── manifest.json               # Chrome Extension manifest (MV3)
```

## Setup Steps

1. `npm create vite@latest . -- --template react-ts`
2. Install dependencies:
   - `npm install dexie react-router-dom @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities lucide-react`
   - `npm install -D tailwindcss @tailwindcss/vite`
3. Configure Tailwind CSS in `vite.config.ts` and `index.css`
4. Set up React Router in `App.tsx` with routes:
   - `/` → Dashboard
   - `/collection/:id` → CollectionDetail
   - `/playlist/:id` → PlaylistDetail
   - `/settings` → Settings
   - `/save` → SaveLink (for browser extension to open)
5. Create placeholder pages and shared UI components
6. Initialize Dexie database instance in `src/db/db.ts`

## Acceptance Criteria

- [ ] Project builds and runs with `npm run dev`
- [ ] Tailwind CSS is working
- [ ] React Router renders placeholder pages for all routes
- [ ] Dexie database instance initializes without errors
- [ ] TypeScript compiles with no errors (`npx tsc --noEmit`)
