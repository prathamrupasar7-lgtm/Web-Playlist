import type { ContentType } from '../types';

export function detectContentType(url: string): ContentType {
  if (/youtube\.com|youtu\.be/.test(url)) return 'video';
  if (/vimeo\.com/.test(url)) return 'video';
  if (/github\.com/.test(url)) return 'github';
  if (/\.pdf(\?|$)/i.test(url)) return 'pdf';
  if (/docs\.|documentation|readthedocs|devdocs/i.test(url)) return 'documentation';
  return 'article';
}

export function getHostname(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}
