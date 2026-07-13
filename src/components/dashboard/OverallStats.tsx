import { ListMusic, CheckCircle2, Clock, BarChart3 } from 'lucide-react';
import type { PlaylistProgress } from '../../hooks/usePlaylists';

interface OverallStatsProps {
  playlists: PlaylistProgress[];
}

export default function OverallStats({ playlists }: OverallStatsProps) {
  const totalPlaylists = playlists.length;
  const totalItems = playlists.reduce((sum, p) => sum + p.total, 0);
  const completedItems = playlists.reduce((sum, p) => sum + p.completed, 0);
  const inProgress = playlists.filter((p) => p.total > 0 && p.completed > 0 && p.completed < p.total).length;

  const stats = [
    { label: 'Playlists', value: totalPlaylists, icon: ListMusic, color: 'text-blue-600 dark:text-blue-400' },
    { label: 'Total Items', value: totalItems, icon: BarChart3, color: 'text-purple-600 dark:text-purple-400' },
    { label: 'Completed', value: completedItems, icon: CheckCircle2, color: 'text-green-600 dark:text-green-400' },
    { label: 'In Progress', value: inProgress, icon: Clock, color: 'text-amber-600 dark:text-amber-400' },
  ];

  return (
    <section className="mb-8">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Overall Progress</h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2 mb-2">
              <s.icon size={18} className={s.color} />
              <span className="text-xs text-gray-500 dark:text-gray-400">{s.label}</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{s.value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
