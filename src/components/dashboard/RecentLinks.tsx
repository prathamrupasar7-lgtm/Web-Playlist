import { Video, FileText, Code, BookOpen, File, ExternalLink } from 'lucide-react';
import type { Link as LinkType } from '../../types';

const TYPE_ICONS: Record<string, typeof Video> = {
  video: Video,
  article: FileText,
  github: Code,
  documentation: BookOpen,
  pdf: File,
  website: FileText,
};

interface RecentLinksProps {
  links: LinkType[];
}

export default function RecentLinks({ links }: RecentLinksProps) {
  if (links.length === 0) {
    return (
      <section className="mb-8">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Recently Saved</h2>
        <p className="text-gray-400 dark:text-gray-500 text-sm">No saved links yet</p>
      </section>
    );
  }

  return (
    <section className="mb-8">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Recently Saved</h2>
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 divide-y divide-gray-100 dark:divide-gray-700">
        {links.map((link) => {
          const Icon = TYPE_ICONS[link.type] || FileText;
          return (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
            >
              {link.favicon ? (
                <img src={link.favicon} alt="" className="w-5 h-5 flex-shrink-0" />
              ) : (
                <div className="w-5 h-5 flex-shrink-0 flex items-center justify-center">
                  <Icon size={14} className="text-gray-400" />
                </div>
              )}
              <span className="text-sm text-gray-900 dark:text-white truncate flex-1 min-w-0">
                {link.title}
              </span>
              <span className="text-xs text-gray-400 dark:text-gray-500 flex-shrink-0 capitalize">
                {link.type}
              </span>
              <ExternalLink size={14} className="text-gray-300 dark:text-gray-600 flex-shrink-0" />
            </a>
          );
        })}
      </div>
    </section>
  );
}
