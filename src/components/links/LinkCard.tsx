import { Video, FileText, Code, BookOpen, File, Pencil, Trash2, Plus } from 'lucide-react';
import type { Link } from '../../types';
import { getHostname } from '../../utils/content-type';

interface LinkCardProps {
  link: Link;
  onEdit: (link: Link) => void;
  onDelete: (id: number) => void;
  onAddToPlaylist?: (link: Link) => void;
}

const TYPE_ICONS: Record<string, typeof Video> = {
  video: Video,
  article: FileText,
  github: Code,
  documentation: BookOpen,
  pdf: File,
  website: FileText,
};

const TYPE_COLORS: Record<string, string> = {
  video: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  article: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  github: 'bg-gray-100 text-gray-700 dark:bg-gray-700/50 dark:text-gray-300',
  documentation: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  pdf: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  website: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
};

export default function LinkCard({ link, onEdit, onDelete, onAddToPlaylist }: LinkCardProps) {
  const Icon = TYPE_ICONS[link.type] || FileText;
  const colorClass = TYPE_COLORS[link.type] || TYPE_COLORS.website;
  const hostname = getHostname(link.url);

  return (
    <div className="flex items-start gap-4 p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow">
      {/* Thumbnail or Type Badge */}
      {link.thumbnail ? (
        <img
          src={link.thumbnail}
          alt={link.title}
          className="w-20 h-14 object-cover rounded flex-shrink-0"
        />
      ) : (
        <div className={`w-20 h-14 rounded flex items-center justify-center flex-shrink-0 ${colorClass}`}>
          <Icon size={24} />
        </div>
      )}

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <h3 className="text-sm font-medium text-gray-900 dark:text-white truncate">
            {link.title}
          </h3>
          <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 text-xs rounded ${colorClass}`}>
            <Icon size={12} />
            {link.type}
          </span>
        </div>

        <p className="text-xs text-gray-500 dark:text-gray-400 truncate mb-1">
          {link.description || link.url}
        </p>

        <div className="flex items-center gap-2 text-xs text-gray-400 dark:text-gray-500">
          {link.favicon && (
            <img src={link.favicon} alt="" className="w-3 h-3" />
          )}
          <span>{hostname}</span>
        </div>

        {link.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {link.tags.map((tag) => (
              <span
                key={tag}
                className="px-1.5 py-0.5 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 flex-shrink-0">
        {onAddToPlaylist && (
          <button
            onClick={() => onAddToPlaylist(link)}
            className="p-1.5 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 rounded hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
            title="Add to playlist"
          >
            <Plus size={16} />
          </button>
        )}
        <button
          onClick={() => onEdit(link)}
          className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
          title="Edit"
        >
          <Pencil size={16} />
        </button>
        <button
          onClick={() => link.id && onDelete(link.id)}
          className="p-1.5 text-gray-400 hover:text-red-600 dark:hover:text-red-400 rounded hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
          title="Delete"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}
