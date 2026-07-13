import { Play, ListMusic } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Playlist } from '../../types';
import type { PlaylistProgress } from '../../hooks/usePlaylists';

interface PlaylistCardProps {
  playlist: Playlist;
  progress: PlaylistProgress;
  onPlay: (id: number) => void;
}

export default function PlaylistCard({ playlist, progress, onPlay }: PlaylistCardProps) {
  const navigate = useNavigate();

  return (
    <div
      className="p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all cursor-pointer"
      onClick={() => navigate(`/playlist/${playlist.id}`)}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
            <ListMusic size={20} className="text-blue-600 dark:text-blue-400" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white truncate">
              {playlist.name}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {progress.total} {progress.total === 1 ? 'item' : 'items'}
            </p>
          </div>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onPlay(playlist.id!);
          }}
          className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/30 rounded-lg cursor-pointer"
          title="Play"
        >
          <Play size={18} fill="currentColor" />
        </button>
      </div>

      {/* Progress bar */}
      <div className="mb-1">
        <div className="h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-600 dark:bg-blue-500 rounded-full transition-all"
            style={{ width: `${progress.percentage}%` }}
          />
        </div>
      </div>
      <p className="text-xs text-gray-400 dark:text-gray-500 text-right">
        {progress.percentage}%
      </p>
    </div>
  );
}
