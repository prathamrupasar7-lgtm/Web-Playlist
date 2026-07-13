import { useRef } from 'react';
import { Download, Upload, Trash2 } from 'lucide-react';
import { db } from '../../db/db';
import Button from '../ui/Button';

export default function DataManagement() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = async () => {
    const data: Record<string, unknown[]> = {};
    data.collections = await db.collections.toArray();
    data.links = await db.links.toArray();
    data.playlists = await db.playlists.toArray();
    data.playlistItems = await db.playlistItems.toArray();
    data.settings = await db.settings.toArray();
    data.playbackState = await db.playbackState.toArray();
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `web-playlist-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (Array.isArray(data.collections)) await db.collections.bulkPut(data.collections);
      if (Array.isArray(data.links)) await db.links.bulkPut(data.links);
      if (Array.isArray(data.playlists)) await db.playlists.bulkPut(data.playlists);
      if (Array.isArray(data.playlistItems)) await db.playlistItems.bulkPut(data.playlistItems);
      if (Array.isArray(data.settings)) await db.settings.bulkPut(data.settings);
      if (Array.isArray(data.playbackState)) await db.playbackState.bulkPut(data.playbackState);
      window.location.reload();
    } catch {
      alert('Invalid backup file. Please select a valid Web Playlist JSON export.');
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleClear = async () => {
    if (!window.confirm('Are you sure you want to delete ALL data? This cannot be undone.')) return;
    await db.delete();
    window.location.reload();
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" onClick={handleExport}>
          <Download size={16} className="mr-1.5" />
          Export Data
        </Button>
        <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>
          <Upload size={16} className="mr-1.5" />
          Import Data
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleImport}
          className="hidden"
        />
      </div>
      <Button variant="danger" onClick={handleClear}>
        <Trash2 size={16} className="mr-1.5" />
        Clear All Data
      </Button>
    </div>
  );
}
