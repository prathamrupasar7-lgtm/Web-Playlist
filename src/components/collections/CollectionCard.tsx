import { useNavigate } from 'react-router-dom';
import { Code, BookOpen, Palette, DollarSign, Clock, Folder, GraduationCap, Rocket, Star, Heart, Music, Film, type LucideIcon } from 'lucide-react';
import type { Collection } from '../../types';

const ICON_MAP: Record<string, LucideIcon> = {
  Code, BookOpen, Palette, DollarSign, Clock, Folder, GraduationCap, Rocket, Star, Heart, Music, Film,
};

interface CollectionCardProps {
  collection: Collection;
  linkCount: number;
}

export default function CollectionCard({ collection, linkCount }: CollectionCardProps) {
  const navigate = useNavigate();
  const Icon = ICON_MAP[collection.icon] || Folder;

  return (
    <button
      onClick={() => navigate(`/collection/${collection.id}`)}
      className="flex items-center gap-4 p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:shadow-md hover:border-gray-300 dark:hover:border-gray-600 transition-all cursor-pointer text-left w-full"
    >
      <div
        className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: collection.color + '20', color: collection.color }}
      >
        <Icon size={24} />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white truncate">
          {collection.name}
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          {linkCount} {linkCount === 1 ? 'link' : 'links'}
        </p>
      </div>
    </button>
  );
}
