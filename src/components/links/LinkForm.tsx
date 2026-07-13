import { useState, useEffect } from 'react';
import { Search, Loader2 } from 'lucide-react';
import type { Link, ContentType, Playlist } from '../../types';
import type { Collection } from '../../types';
import { getAllCollections } from '../../db/collections';
import { getAllPlaylists, addPlaylistItem } from '../../db/playlists';
import { fetchMetadata } from '../../utils/metadata';
import { detectContentType } from '../../utils/content-type';
import Input from '../ui/Input';
import Button from '../ui/Button';

interface LinkFormProps {
  link?: Link | null;
  defaultCollectionId?: number;
  onSave: (data: Omit<Link, 'id'>) => Promise<number | void>;
  onCancel?: () => void;
}

const CONTENT_TYPES: ContentType[] = ['video', 'article', 'documentation', 'github', 'pdf', 'website'];

export default function LinkForm({ link, defaultCollectionId, onSave, onCancel }: LinkFormProps) {
  const [url, setUrl] = useState(link?.url || '');
  const [title, setTitle] = useState(link?.title || '');
  const [description, setDescription] = useState(link?.description || '');
  const [thumbnail, setThumbnail] = useState(link?.thumbnail || '');
  const [type, setType] = useState<ContentType>(link?.type || 'website');
  const [tags, setTags] = useState(link?.tags.join(', ') || '');
  const [notes, setNotes] = useState(link?.notes || '');
  const [collectionId, setCollectionId] = useState<number>(defaultCollectionId || 0);
  const [selectedPlaylists, setSelectedPlaylists] = useState<Set<number>>(new Set());
  const [collections, setCollections] = useState<Collection[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [fetching, setFetching] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getAllCollections().then(setCollections);
    getAllPlaylists().then(setPlaylists);
  }, []);

  useEffect(() => {
    if (defaultCollectionId) setCollectionId(defaultCollectionId);
  }, [defaultCollectionId]);

  const handleFetch = async () => {
    if (!url.trim()) return;
    setFetching(true);
    try {
      const meta = await fetchMetadata(url);
      if (meta.title) setTitle(meta.title);
      if (meta.description) setDescription(meta.description);
      if (meta.thumbnail) setThumbnail(meta.thumbnail);
      if (meta.type) setType(meta.type);
    } catch {
      // keep existing values
    } finally {
      setFetching(false);
    }
  };

  const handleUrlChange = (value: string) => {
    setUrl(value);
    if (!link) {
      setType(detectContentType(value));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim() || !title.trim()) return;
    setSaving(true);
    try {
      const result = await onSave({
        url: url.trim(),
        title: title.trim(),
        description: description.trim(),
        thumbnail,
        favicon: thumbnail ? '' : `https://www.google.com/s2/favicons?domain=${new URL(url).hostname}&sz=32`,
        type,
        tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
        notes: notes.trim(),
        collectionId: collectionId || null,
        createdAt: link?.createdAt || new Date(),
      });

      // Add to selected playlists if any
      if (selectedPlaylists.size > 0 && result) {
        const linkId = result as number;
        for (const plId of selectedPlaylists) {
          await addPlaylistItem(plId, linkId);
        }
      }
    } finally {
      setSaving(false);
    }
  };

  const togglePlaylist = (id: number) => {
    setSelectedPlaylists((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const isEdit = !!link;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* URL Input */}
      <div className="flex gap-2">
        <div className="flex-1">
          <Input
            label="URL"
            value={url}
            onChange={(e) => handleUrlChange(e.target.value)}
            placeholder="https://example.com"
            required
          />
        </div>
        <div className="flex items-end">
          <Button type="button" variant="secondary" onClick={handleFetch} disabled={fetching || !url.trim()}>
            {fetching ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
            <span className="ml-1">Fetch</span>
          </Button>
        </div>
      </div>

      {/* Thumbnail Preview — only show when thumbnail exists */}
      {thumbnail && (
        <div className="flex items-center gap-4">
          <img src={thumbnail} alt="Thumbnail" className="w-32 h-20 object-cover rounded-lg border border-gray-200 dark:border-gray-700" />
          <div className="text-sm text-gray-500 dark:text-gray-400">
            <span>Thumbnail extracted</span>
            <button type="button" onClick={() => setThumbnail('')} className="ml-2 text-xs text-red-500 hover:text-red-700">Remove</button>
          </div>
        </div>
      )}

      {/* Title */}
      <Input
        label="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Link title"
        required
      />

      {/* Description */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Description <span className="text-gray-400 dark:text-gray-500 font-normal">(optional)</span></label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Brief description..."
          rows={2}
          className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
        />
      </div>

      {/* Type */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Content Type</label>
        <select
          value={type}
          onChange={(e) => setType(e.target.value as ContentType)}
          className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {CONTENT_TYPES.map((ct) => (
            <option key={ct} value={ct}>{ct.charAt(0).toUpperCase() + ct.slice(1)}</option>
          ))}
        </select>
      </div>

      {/* Tags */}
      <Input
        label="Tags"
        value={tags}
        onChange={(e) => setTags(e.target.value)}
        placeholder="react, hooks, tutorial"
      />

      {/* Notes */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Notes <span className="text-gray-400 dark:text-gray-500 font-normal">(optional)</span></label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Personal notes..."
          rows={2}
          className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
        />
      </div>

      {/* Collection */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Collection <span className="text-gray-400 dark:text-gray-500 font-normal">(optional)</span></label>
        <select
          value={collectionId}
          onChange={(e) => setCollectionId(Number(e.target.value))}
          className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value={0}>None</option>
          {collections.map((col) => (
            <option key={col.id} value={col.id}>{col.name}</option>
          ))}
        </select>
      </div>

      {/* Add to Playlists */}
      {playlists.length > 0 && !isEdit && (
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Add to Playlists <span className="text-gray-400 dark:text-gray-500 font-normal">(optional)</span></label>
          <div className="max-h-32 overflow-y-auto space-y-1 p-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
            {playlists.map((pl) => (
              <label key={pl.id} className="flex items-center gap-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 rounded px-2 py-1">
                <input
                  type="checkbox"
                  checked={selectedPlaylists.has(pl.id!)}
                  onChange={() => togglePlaylist(pl.id!)}
                  className="rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">{pl.name}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <Button type="submit" disabled={saving || !url.trim() || !title.trim()}>
          {saving ? <Loader2 size={16} className="animate-spin mr-1" /> : null}
          {isEdit ? 'Update Link' : 'Save Link'}
        </Button>
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
