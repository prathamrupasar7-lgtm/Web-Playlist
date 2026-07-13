import { Check, Play, Circle } from 'lucide-react';

interface ItemStatusIconProps {
  completed: boolean;
  isCurrent: boolean;
}

export default function ItemStatusIcon({ completed, isCurrent }: ItemStatusIconProps) {
  if (completed) {
    return <Check size={18} className="text-green-500" />;
  }
  if (isCurrent) {
    return <Play size={18} className="text-blue-500" fill="currentColor" />;
  }
  return <Circle size={18} className="text-gray-300 dark:text-gray-600" />;
}
