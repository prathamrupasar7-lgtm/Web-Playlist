import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ListMusic, Settings, BookmarkPlus } from 'lucide-react';
import { usePlayback } from '../hooks/usePlayback';
import { usePlaylists } from '../hooks/usePlaylists';
import { useCollections } from '../hooks/useCollections';
import { getPlaylistById, getPlaylistItems } from '../db/playlists';
import { getLinkById, getAllLinks } from '../db/links';
import ContinueListening from '../components/dashboard/ContinueListening';
import RecentPlaylists from '../components/dashboard/RecentPlaylists';
import CollectionGrid from '../components/dashboard/CollectionGrid';
import RecentLinks from '../components/dashboard/RecentLinks';
import OverallStats from '../components/dashboard/OverallStats';
import CollectionForm from '../components/collections/CollectionForm';
import PlaylistForm from '../components/playlists/PlaylistForm';
import Modal from '../components/ui/Modal';
import type { Playlist, Link as LinkType, Collection } from '../types';

export default function Dashboard() {
  const { state: playback, loading: playbackLoading, pause, resume, play, goNext, goPrev } = usePlayback();
  const { playlists, progressMap, addPlaylist } = usePlaylists();
  const { collections, addCollection } = useCollections();

  const [activePlaylist, setActivePlaylist] = useState<Playlist | null>(null);
  const [activeItemLink, setActiveItemLink] = useState<LinkType | null>(null);
  const [activeProgress, setActiveProgress] = useState({ total: 0, completed: 0, percentage: 0 });
  const [collectionLinkCounts, setCollectionLinkCounts] = useState<Map<number, number>>(new Map());
  const [recentLinks, setRecentLinks] = useState<LinkType[]>([]);

  const [createCollectionOpen, setCreateCollectionOpen] = useState(false);
  const [createPlaylistOpen, setCreatePlaylistOpen] = useState(false);

  const videoWindowRef = useRef<Window | null>(null);

  useEffect(() => {
    if (!playback || playbackLoading || !playback.currentPlaylistId) return;
    const load = async () => {
      const pl = await getPlaylistById(playback.currentPlaylistId!);
      if (pl) setActivePlaylist(pl);
      if (playback.currentPlaylistItemId) {
        const allItems = await getPlaylistItems(playback.currentPlaylistId!);
        const total = allItems.length;
        const completed = allItems.filter((i) => i.completed).length;
        setActiveProgress({ total, completed, percentage: total > 0 ? Math.round((completed / total) * 100) : 0 });
        const current = allItems.find((i) => i.id === playback.currentPlaylistItemId);
        if (current) {
          const link = await getLinkById(current.linkId);
          if (link) setActiveItemLink(link);
        }
      }
    };
    load();
  }, [playback, playbackLoading]);

  useEffect(() => {
    if (collections.length === 0) return;
    const loadCounts = async () => {
      const allLinks = await getAllLinks();
      const counts = new Map<number, number>();
      for (const link of allLinks) {
        if (link.collectionId) {
          counts.set(link.collectionId, (counts.get(link.collectionId) || 0) + 1);
        }
      }
      setCollectionLinkCounts(counts);
    };
    loadCounts();
  }, [collections]);

  useEffect(() => {
    const loadRecent = async () => {
      const all = await getAllLinks();
      const sorted = [...all].sort((a, b) => {
        const da = a.createdAt instanceof Date ? a.createdAt.getTime() : 0;
        const db = b.createdAt instanceof Date ? b.createdAt.getTime() : 0;
        return db - da;
      });
      setRecentLinks(sorted.slice(0, 5));
    };
    loadRecent();
  }, []);

  const recentPlaylists = [...playlists]
    .sort((a, b) => {
      const da = a.createdAt instanceof Date ? a.createdAt.getTime() : 0;
      const db = b.createdAt instanceof Date ? b.createdAt.getTime() : 0;
      return db - da;
    })
    .slice(0, 5);

  const progressArray = Array.from(progressMap.values());

  const handleCreateCollection = async (data: Omit<Collection, 'id'>) => {
    await addCollection(data);
    setCreateCollectionOpen(false);
  };

  const handleCreatePlaylist = async (data: Omit<Playlist, 'id'>) => {
    await addPlaylist(data);
    setCreatePlaylistOpen(false);
  };

  const handlePlay = async (playlistId: number) => {
    await play(playlistId);
    const items = await getPlaylistItems(playlistId);
    const first = items.find((i) => !i.completed);
    if (first) {
      const link = await getLinkById(first.linkId);
      if (link) {
        videoWindowRef.current = window.open(link.url, 'web-playlist-video');
      }
    }
  };

  const handleNext = async () => {
    const url = await goNext();
    if (!url) return;
    try {
      if (videoWindowRef.current && !videoWindowRef.current.closed) {
        videoWindowRef.current.location.href = url;
        return;
      }
    } catch { /* ref is stale */ }
    videoWindowRef.current = window.open(url, 'web-playlist-video');
  };

  const handlePrev = async () => {
    const url = await goPrev();
    if (!url) return;
    try {
      if (videoWindowRef.current && !videoWindowRef.current.closed) {
        videoWindowRef.current.location.href = url;
        return;
      }
    } catch { /* ref is stale */ }
    videoWindowRef.current = window.open(url, 'web-playlist-video');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-xl font-bold text-gray-900 dark:text-white">
            <ListMusic size={24} />
            Web Playlist
          </Link>
          <div className="flex items-center gap-4">
            <Link to="/save" className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300" title="Save Link">
              <BookmarkPlus size={20} />
            </Link>
            <Link to="/settings" className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
              <Settings size={20} />
            </Link>
          </div>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-6 py-8">
        {playback && playback.currentPlaylistId && activePlaylist && (
          <ContinueListening
            playback={playback}
            playlist={activePlaylist}
            currentLink={activeItemLink}
            progress={activeProgress}
            onResume={resume}
            onPause={pause}
            onPrev={handlePrev}
            onNext={handleNext}
          />
        )}

        <RecentPlaylists
          playlists={recentPlaylists}
          progressMap={progressMap}
          onPlay={handlePlay}
          onCreate={() => setCreatePlaylistOpen(true)}
        />

        <CollectionGrid
          collections={collections}
          linkCounts={collectionLinkCounts}
          onCreate={() => setCreateCollectionOpen(true)}
        />

        <RecentLinks links={recentLinks} />

        <OverallStats playlists={progressArray} />
      </main>

      {/* Create Collection Modal */}
      <Modal open={createCollectionOpen} onClose={() => setCreateCollectionOpen(false)} title="New Collection">
        <CollectionForm
          onSave={handleCreateCollection}
          onCancel={() => setCreateCollectionOpen(false)}
        />
      </Modal>

      {/* Create Playlist Modal */}
      <Modal open={createPlaylistOpen} onClose={() => setCreatePlaylistOpen(false)} title="New Playlist">
        <PlaylistForm
          onSave={handleCreatePlaylist}
          onCancel={() => setCreatePlaylistOpen(false)}
        />
      </Modal>
    </div>
  );
}
