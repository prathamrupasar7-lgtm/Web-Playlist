import type { Collection } from '../../types';
import CollectionCard from './CollectionCard';
import { FolderOpen } from 'lucide-react';

interface CollectionListProps {
  collections: Collection[];
  linkCounts: Map<number, number>;
}

export default function CollectionList({ collections, linkCounts }: CollectionListProps) {
  if (collections.length === 0) {
    return (
      <div className="text-center py-12">
        <FolderOpen size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-3" />
        <p className="text-gray-500 dark:text-gray-400">No collections yet</p>
        <p className="text-sm text-gray-400 dark:text-gray-500">Create one to start organizing your links</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
      {collections.map((col) => (
        <CollectionCard
          key={col.id}
          collection={col}
          linkCount={linkCounts.get(col.id!) || 0}
        />
      ))}
    </div>
  );
}
