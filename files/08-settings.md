# Task 08 – Settings

## Objective

Build the settings page where users can configure app behavior and preferences.

## Dependencies

- Task 02 (Database Schema)

## Settings Options

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| Auto Next | Toggle | true | Automatically open next playlist item when video completes |
| Countdown Seconds | Number (1-30) | 5 | Seconds to wait before auto-advancing |
| Floating Controller | Toggle | true | Show floating controller in browser extension |
| Dark Mode | Toggle | false | Use dark theme |
| Open Links in Current Tab | Toggle | false | Open playlist items in the current tab vs new tab |

## UI

```
┌──────────────────────────────────────────────────────┐
│  ← Back   Settings                                  │
├──────────────────────────────────────────────────────┤
│                                                      │
│  Playback                                            │
│  ┌──────────────────────────────────────────────┐   │
│  │ Auto Next          [========] ON             │   │
│  │ Countdown Seconds  [====5====] 1 ──── 30     │   │
│  │ Open in Current Tab [========] OFF            │   │
│  └──────────────────────────────────────────────┘   │
│                                                      │
│  Appearance                                          │
│  ┌──────────────────────────────────────────────┐   │
│  │ Dark Mode          [========] OFF             │   │
│  │ Floating Controller [========] ON             │   │
│  └──────────────────────────────────────────────┘   │
│                                                      │
│  Data                                                │
│  ┌──────────────────────────────────────────────┐   │
│  │ [Export Data]     [Import Data]               │   │
│  │ [Clear All Data]                               │   │
│  └──────────────────────────────────────────────┘   │
│                                                      │
│  About                                               │
│  ┌──────────────────────────────────────────────┐   │
│  │ Web Playlist v0.1.0                           │   │
│  │ Local-first, privacy-focused                  │   │
│  └──────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────┘
```

## Dark Mode Implementation

- Use Tailwind CSS `dark:` variants
- Toggle adds/removes `dark` class on `<html>` element
- Persist preference in Settings table
- Respect system preference on first visit

## Data Export/Import (bonus)

- Export: Serialize all Dexie tables to JSON, trigger download
- Import: Upload JSON file, parse and populate tables
- Clear: Delete all data with confirmation prompt

## Key Files

- `src/pages/Settings.tsx`
- `src/components/settings/SettingsToggle.tsx`
- `src/components/settings/SettingsSlider.tsx`
- `src/components/settings/DataManagement.tsx`
- `src/hooks/useSettings.ts`

## Acceptance Criteria

- [ ] Settings page loads current values from IndexedDB
- [ ] Toggles update settings in real-time
- [ ] Countdown slider works with correct range
- [ ] Dark mode toggle applies theme immediately
- [ ] Dark mode persists across page reloads
- [ ] System color scheme respected on first visit
- [ ] Export downloads a valid JSON file
- [ ] Import restores data from JSON
- [ ] Clear all data prompts confirmation then wipes DB
