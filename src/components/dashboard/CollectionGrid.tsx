import { useNavigate } from 'react-router-dom';
import { Plus, Code, BookOpen, Palette, DollarSign, Clock, Folder, GraduationCap, Rocket, Star, Heart, Music, Film, type LucideIcon } from 'lucide-react';
import type { Collection } from '../../types';

const ICON_MAP: Record<string, LucideIcon> = {
  Code, BookOpen, Palette, DollarSign, Clock, Folder, GraduationCap, Rocket, Star, Heart, Music, Film,
};

interface CollectionGridProps {
  collections: Collection[];
  linkCounts: Map<number, number>;
  onCreate?: () => void;
}

export default function CollectionGrid({ collections, linkCounts, onCreate }: CollectionGridProps) {
  const navigate = useNavigate();

  if (collections.length === 0 && !onCreate) {
    return (
      <section className="mb-8">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Collections</h2>
        <p className="text-gray-400 dark:text-gray-500 text-sm">No collections yet</p>
      </section>
    );
  }

  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Collections</h2>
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
      {collections.length === 0 ? (
        <p className="text-gray-400 dark:text-gray-500 text-sm">No collections yet</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {collections.map((col) => {
            const Icon = ICON_MAP[col.icon] || Folder;
            const count = linkCounts.get(col.id!) || 0;
            return (
              <button
                key={col.id}
                onClick={() => navigate(`/collection/${col.id}`)}
                className="flex items-center gap-3 p-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:shadow-md hover:border-gray-300 dark:hover:border-gray-600 transition-all cursor-pointer text-left"
              >
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: col.color + '20', color: col.color }}
                >
                  <Icon size={20} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white truncate">{col.name}</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {count} {count === 1 ? 'link' : 'links'}
                  </p>
                </div>
              </button>
            );
          })}
          {onCreate && (
            <button
              onClick={onCreate}
              className="flex items-center justify-center gap-2 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-all cursor-pointer text-gray-400 dark:text-gray-500 hover:text-blue-600 dark:hover:text-blue-400"
            >
              <Plus size={20} />
              <span className="text-sm font-medium">New Collection</span>
            </button>
          )}
        </div>
      )}
    </section>
  );
}
