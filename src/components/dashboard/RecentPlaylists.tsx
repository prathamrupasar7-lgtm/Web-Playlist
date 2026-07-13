import { Play, ListMusic, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Playlist } from '../../types';
import type { PlaylistProgress } from '../../hooks/usePlaylists';
import ProgressBar from '../ui/ProgressBar';

interface RecentPlaylistsProps {
  playlists: Playlist[];
  progressMap: Map<number, PlaylistProgress>;
  onPlay: (id: number) => void;
  onCreate?: () => void;
}

export default function RecentPlaylists({ playlists, progressMap, onPlay, onCreate }: RecentPlaylistsProps) {
  const navigate = useNavigate();

  if (playlists.length === 0 && !onCreate) {
    return (
      <section className="mb-8">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Recent Playlists</h2>
        <p className="text-gray-400 dark:text-gray-500 text-sm">No playlists yet</p>
      </section>
    );
  }

  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Playlists</h2>
        {onCreate && (
          <button
            onClick={onCreate}
            className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 flex items-center gap-1 cursor-pointer"
          >
            <Plus size={16} />
            New
          </button>
        )}
      </div>
      {playlists.length === 0 ? (
        <p className="text-gray-400 dark:text-gray-500 text-sm">No playlists yet</p>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-2 -mx-6 px-6 scrollbar-thin">
          {playlists.map((pl) => {
            const prog = progressMap.get(pl.id!) || { total: 0, completed: 0, percentage: 0 };
            return (
              <div
                key={pl.id}
                className="flex-shrink-0 w-56 p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all cursor-pointer"
                onClick={() => navigate(`/playlist/${pl.id}`)}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                    <ListMusic size={18} className="text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white truncate">{pl.name}</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {prog.total} {prog.total === 1 ? 'item' : 'items'}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onPlay(pl.id!);
                    }}
                    className="p-1.5 text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/30 rounded-lg cursor-pointer flex-shrink-0"
                    title="Play"
                  >
                    <Play size={16} fill="currentColor" />
                  </button>
                </div>
                <ProgressBar percentage={prog.percentage} showPercentage={false} size="sm" />
                <p className="text-xs text-gray-400 dark:text-gray-500 text-right mt-1">{prog.percentage}%</p>
              </div>
            );
          })}
          {onCreate && (
            <button
              onClick={onCreate}
              className="flex-shrink-0 w-56 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-all cursor-pointer flex items-center justify-center gap-2 text-gray-400 dark:text-gray-500 hover:text-blue-600 dark:hover:text-blue-400"
            >
              <Plus size={20} />
              <span className="text-sm font-medium">New Playlist</span>
            </button>
          )}
        </div>
      )}
    </section>
  );
}
