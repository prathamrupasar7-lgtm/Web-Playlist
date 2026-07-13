# Task 03 – Link Management

## Objective

Allow users to save any web URL with automatic metadata extraction (title, description, thumbnail, favicon, content type).

## Dependencies

- Task 01 (Project Setup)
- Task 02 (Database Schema)

## Features

### Save a Link
- User enters a URL (paste or type)
- App validates the URL format
- App extracts metadata automatically
- User assigns the link to a collection
- Link is saved to IndexedDB

### Metadata Extraction

Since this is a local-first app with no backend, metadata extraction must work client-side:

**Approach:** Use a lightweight metadata extraction strategy:

1. **YouTube URLs** → Use YouTube oEmbed API (`https://www.youtube.com/oembed?url=URL&format=json`) — no API key required, works from browser
2. **GitHub URLs** → Parse repo/user info from URL pattern (`github.com/{user}/{repo}`)
3. **General URLs** → Attempt to fetch metadata via a CORS proxy or use the URL itself as fallback
4. **Fallback** → Extract hostname as title, use site favicon via `https://www.google.com/s2/favicons?domain=HOSTNAME&sz=32`

### Content Type Detection

Detect content type from URL patterns:

```typescript
function detectContentType(url: string): ContentType {
  if (/youtube\.com|youtu\.be/.test(url)) return 'video';
  if (/vimeo\.com/.test(url)) return 'video';
  if (/github\.com/.test(url)) return 'github';
  if (/\.pdf$|\.pdf\?/.test(url)) return 'pdf';
  if (/docs\.|documentation|readthedocs|devdocs/.test(url)) return 'documentation';
  return 'article';
}
```

### Save Link Form

```
┌─────────────────────────────────────────────┐
│  Save Link                                  │
├─────────────────────────────────────────────┤
│  URL: [________________________] [Fetch]    │
│                                             │
│  ── Extracted Preview ──                    │
│  Title:    [________________________]       │
│  Desc:     [________________________]       │
│  Thumbnail: [preview image]                 │
│  Type:     [Video ▾]                        │
│  Tags:     [react, hooks, tutorial]         │
│  Notes:    [________________________]       │
│                                             │
│  Collection: [Programming ▾]                │
│                                             │
│  [Save Link]                                │
└─────────────────────────────────────────────┘
```

### Link Display Card

Each saved link renders as a card showing:
- Thumbnail (or colored type badge if no thumbnail)
- Title
- Favicon + hostname
- Content type icon (video, article, github, pdf, doc)
- Tags (if any)
- Quick actions: Edit, Delete, Add to Playlist

## Key Files

- `src/utils/metadata.ts` — metadata extraction logic
- `src/utils/content-type.ts` — content type detection
- `src/pages/SaveLink.tsx` — save link page (also opened by extension)
- `src/components/links/LinkCard.tsx` — link card component
- `src/components/links/LinkForm.tsx` — add/edit form
- `src/hooks/useLinks.ts` — React hook for link operations

## Acceptance Criteria

- [ ] User can paste a URL and fetch metadata
- [ ] YouTube thumbnails and titles are extracted correctly
- [ ] GitHub repos are detected and labeled
- [ ] PDFs are detected and labeled
- [ ] Favicon is shown for unknown sites
- [ ] Links are saved to IndexedDB with all metadata
- [ ] Links can be edited after saving
- [ ] Links can be deleted
- [ ] Content type is correctly auto-detected
