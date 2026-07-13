import type { ContentType } from '../types';
import { detectContentType, getHostname } from './content-type';

interface MetadataResult {
  title: string;
  description: string;
  thumbnail: string;
  favicon: string;
  type: ContentType;
}

function getFavicon(url: string): string {
  const hostname = getHostname(url);
  return `https://www.google.com/s2/favicons?domain=${hostname}&sz=32`;
}

function isYouTubeUrl(url: string): boolean {
  return /youtube\.com|youtu\.be/.test(url);
}

function extractYouTubeId(url: string): string | null {
  const match = url.match(/(?:v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : null;
}

async function fetchYouTubeMetadata(url: string): Promise<Partial<MetadataResult>> {
  const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`;
  try {
    const res = await fetch(oembedUrl);
    if (!res.ok) return {};
    const data = await res.json();
    const videoId = extractYouTubeId(url);
    return {
      title: data.title || '',
      description: '',
      thumbnail: videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : '',
    };
  } catch {
    return {};
  }
}

function parseGitHubUrl(url: string): Partial<MetadataResult> | null {
  const match = url.match(/github\.com\/([^/]+)\/([^/]+)/);
  if (!match) return null;
  const [, owner, repo] = match;
  return {
    title: `${owner}/${repo}`,
    description: `GitHub repository: ${owner}/${repo}`,
    thumbnail: '',
  };
}

function extractMetaFromHtml(html: string): Partial<MetadataResult> {
  const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  const ogTitleMatch = html.match(/<meta\s+property="og:title"\s+content="([^"]+)"/i);
  const ogDescMatch = html.match(/<meta\s+property="og:description"\s+content="([^"]+)"/i);
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
  const ogImageMatch = html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/i);

  return {
    title: ogTitleMatch?.[1] || titleMatch?.[1] || '',
    description: ogDescMatch?.[1] || descMatch?.[1] || '',
    thumbnail: ogImageMatch?.[1] || '',
  };
}

export async function fetchMetadata(url: string): Promise<MetadataResult> {
  const type = detectContentType(url);
  const favicon = getFavicon(url);

  if (isYouTubeUrl(url)) {
    const meta = await fetchYouTubeMetadata(url);
    return {
      title: meta.title || getHostname(url),
      description: meta.description || '',
      thumbnail: meta.thumbnail || '',
      favicon,
      type,
    };
  }

  const ghMeta = parseGitHubUrl(url);
  if (ghMeta) {
    return {
      title: ghMeta.title || getHostname(url),
      description: ghMeta.description || '',
      thumbnail: ghMeta.thumbnail || '',
      favicon,
      type,
    };
  }

  // General URL — attempt CORS proxy fetch
  try {
    const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
    const res = await fetch(proxyUrl);
    if (res.ok) {
      const html = await res.text();
      const meta = extractMetaFromHtml(html);
      return {
        title: meta.title || getHostname(url),
        description: meta.description || '',
        thumbnail: meta.thumbnail || '',
        favicon,
        type,
      };
    }
  } catch {
    // proxy failed, fall through
  }

  return {
    title: getHostname(url),
    description: '',
    thumbnail: '',
    favicon,
    type,
  };
}
