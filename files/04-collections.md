# Task 04 – Collections

## Objective

Allow users to organize saved links into named, color-coded collections.

## Dependencies

- Task 02 (Database Schema)
- Task 03 (Link Management)

## Features

### Create Collection
- Name (required)
- Color (pick from predefined palette or custom hex)
- Icon (pick from lucide-react icon set)

### Rename Collection
- Inline editing on click or via modal

### Delete Collection
- Confirmation prompt
- All links in the collection are also deleted (cascade)

### Move Links Between Collections
- Drag a link card onto a different collection
- Or use a dropdown in the link edit form to reassign collection

### Collection List View

```
┌──────────────────────────────────────────────────────┐
│  Collections                          [+ New]        │
├──────────────────────────────────────────────────────┤
│                                                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐          │
│  │ 🟦       │  │ 🟩       │  │ 🟨       │          │
│  │Programming│  │ AI       │  │ Design   │          │
│  │ 24 links │  │ 12 links │  │ 8 links  │          │
│  └──────────┘  └──────────┘  └──────────┘          │
│                                                      │
│  ┌──────────┐  ┌──────────┐                         │
│  │ 🟥       │  │ ⬜       │                         │
│  │Finance   │  │Read Later│                         │
│  │ 5 links  │  │ 15 links │                         │
│  └──────────┘  └──────────┘                         │
└──────────────────────────────────────────────────────┘
```

### Collection Detail View

When a collection is clicked:

```
┌──────────────────────────────────────────────────────┐
│  ← Back   Programming            [Edit] [Delete]     │
├──────────────────────────────────────────────────────┤
│                                                      │
│  ┌──────────────────────────────────────────────┐   │
│  │ 🟦 Introduction to React - YouTube    Video  │   │
│  │ 🟦 React Hooks Deep Dive - GitHub    GitHub  │   │
│  │ 🟦 Official Docs - React             Doc     │   │
│  │ 🟦 Building a SPA - Medium           Article │   │
│  └──────────────────────────────────────────────┘   │
│                                                      │
│  [+ Add Link to Collection]                          │
└──────────────────────────────────────────────────────┘
```

## Color Palette (predefined)

```typescript
const COLLECTION_COLORS = [
  '#3B82F6', // blue
  '#10B981', // green
  '#F59E0B', // amber
  '#EF4444', // red
  '#8B5CF6', // purple
  '#EC4899', // pink
  '#6B7280', // gray
  '#06B6D4', // cyan
];
```

## Key Files

- `src/components/collections/CollectionCard.tsx`
- `src/components/collections/CollectionList.tsx`
- `src/components/collections/CollectionForm.tsx`
- `src/pages/CollectionDetail.tsx`
- `src/hooks/useCollections.ts`

## Acceptance Criteria

- [ ] User can create a collection with name, color, and icon
- [ ] User can rename a collection
- [ ] User can delete a collection (with confirmation)
- [ ] Deleting a collection removes its links
- [ ] Collection list shows all collections with link counts
- [ ] Collection detail shows all links in the collection
- [ ] User can move links between collections
- [ ] Color picker works from predefined palette
