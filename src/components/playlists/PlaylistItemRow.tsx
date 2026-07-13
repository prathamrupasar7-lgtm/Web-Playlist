import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, X } from 'lucide-react';
import type { PlaylistItem, Link } from '../../types';
import ItemStatusIcon from './ItemStatusIcon';

interface PlaylistItemRowProps {
  item: PlaylistItem;
  link?: Link;
  isCurrent: boolean;
  onRemove: (id: number) => void;
  onOpen?: (url: string) => void;
}

export default function PlaylistItemRow({ item, link, isCurrent, onRemove, onOpen }: PlaylistItemRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id! });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
        isCurrent
          ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
          : item.completed
            ? 'bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700'
            : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700'
      }`}
    >
      {/* Drag handle */}
      <button
        className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 cursor-grab active:cursor-grabbing touch-none"
        {...attributes}
        {...listeners}
      >
        <GripVertical size={18} />
      </button>

      {/* Status icon */}
      <div className="flex-shrink-0">
        <ItemStatusIcon completed={item.completed} isCurrent={isCurrent} />
      </div>

      {/* Item info */}
      <div
        className={`flex-1 min-w-0 ${onOpen && link ? 'cursor-pointer' : ''}`}
        onClick={onOpen && link ? () => onOpen(link.url) : undefined}
      >
        <p className={`text-sm font-medium truncate ${
          item.completed
            ? 'text-gray-500 dark:text-gray-400 line-through'
            : 'text-gray-900 dark:text-white'
        }`}>
          {link?.title || `Link #${item.linkId}`}
        </p>
        {link && (
          <p className="text-xs text-gray-400 dark:text-gray-500 truncate">
            {link.type} — {new URL(link.url).hostname}
          </p>
        )}
      </div>

      {/* Remove button */}
      <button
        onClick={() => onRemove(item.id!)}
        className="p-1 text-gray-400 hover:text-red-500 dark:hover:text-red-400 rounded cursor-pointer"
        title="Remove from playlist"
      >
        <X size={16} />
      </button>
    </div>
  );
}
