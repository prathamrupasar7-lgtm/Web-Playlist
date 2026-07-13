import { ListVideo } from 'lucide-react';
import type { Playlist } from '../../types';
import type { PlaylistProgress } from '../../hooks/usePlaylists';
import PlaylistCard from './PlaylistCard';

interface PlaylistListProps {
  playlists: Playlist[];
  progressMap: Map<number, PlaylistProgress>;
  onPlay: (id: number) => void;
}

export default function PlaylistList({ playlists, progressMap, onPlay }: PlaylistListProps) {
  if (playlists.length === 0) {
    return (
      <div className="text-center py-12">
        <ListVideo size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-3" />
        <p className="text-gray-500 dark:text-gray-400">No playlists yet</p>
        <p className="text-sm text-gray-400 dark:text-gray-500">Create one to start organizing your learning path</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
      {playlists.map((pl) => (
        <PlaylistCard
          key={pl.id}
          playlist={pl}
          progress={progressMap.get(pl.id!) || { total: 0, completed: 0, percentage: 0 }}
          onPlay={onPlay}
        />
      ))}
    </div>
  );
}
