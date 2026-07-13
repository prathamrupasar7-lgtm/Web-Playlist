import { useState } from 'react';
import { Code, BookOpen, Palette, DollarSign, Clock, Folder, GraduationCap, Rocket, Star, Heart, Music, Film, type LucideIcon } from 'lucide-react';
import type { Collection } from '../../types';
import Button from '../ui/Button';
import Input from '../ui/Input';

export const COLLECTION_COLORS = [
  '#3B82F6', '#10B981', '#F59E0B', '#EF4444',
  '#8B5CF6', '#EC4899', '#6B7280', '#06B6D4',
];

const ICON_OPTIONS: { name: string; icon: LucideIcon }[] = [
  { name: 'Code', icon: Code },
  { name: 'BookOpen', icon: BookOpen },
  { name: 'Palette', icon: Palette },
  { name: 'DollarSign', icon: DollarSign },
  { name: 'Clock', icon: Clock },
  { name: 'Folder', icon: Folder },
  { name: 'GraduationCap', icon: GraduationCap },
  { name: 'Rocket', icon: Rocket },
  { name: 'Star', icon: Star },
  { name: 'Heart', icon: Heart },
  { name: 'Music', icon: Music },
  { name: 'Film', icon: Film },
];

interface CollectionFormProps {
  collection?: Collection | null;
  onSave: (data: Omit<Collection, 'id'>) => Promise<void>;
  onCancel: () => void;
}

export default function CollectionForm({ collection, onSave, onCancel }: CollectionFormProps) {
  const [name, setName] = useState(collection?.name || '');
  const [color, setColor] = useState(collection?.color || COLLECTION_COLORS[0]);
  const [icon, setIcon] = useState(collection?.icon || 'Folder');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await onSave({ name: name.trim(), color, icon });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Collection name"
        required
        autoFocus
      />

      {/* Color Picker */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Color</label>
        <div className="flex flex-wrap gap-2">
          {COLLECTION_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              className={`w-8 h-8 rounded-full cursor-pointer transition-all ${
                color === c ? 'ring-2 ring-offset-2 ring-gray-400 dark:ring-offset-gray-800 scale-110' : 'hover:scale-105'
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>

      {/* Icon Picker */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Icon</label>
        <div className="flex flex-wrap gap-2">
          {ICON_OPTIONS.map(({ name: iconName, icon: IconComp }) => (
            <button
              key={iconName}
              type="button"
              onClick={() => setIcon(iconName)}
              className={`w-10 h-10 rounded-lg flex items-center justify-center cursor-pointer transition-all ${
                icon === iconName
                  ? 'bg-gray-200 dark:bg-gray-600 text-gray-900 dark:text-white ring-2 ring-blue-500'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              <IconComp size={20} />
            </button>
          ))}
        </div>
      </div>

      {/* Preview */}
      <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: color + '20', color }}
        >
          {ICON_OPTIONS.find((o) => o.name === icon)?.icon && (() => {
            const IconComp = ICON_OPTIONS.find((o) => o.name === icon)!.icon;
            return <IconComp size={20} />;
          })()}
        </div>
        <span className="text-sm font-medium text-gray-900 dark:text-white">
          {name || 'Preview'}
        </span>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <Button type="submit" disabled={saving || !name.trim()}>
          {collection ? 'Update' : 'Create'}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
