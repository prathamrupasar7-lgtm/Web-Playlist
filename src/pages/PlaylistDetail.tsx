import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2, Plus, Play, ListVideo, Search, PartyPopper } from 'lucide-react';
import { DndContext, closestCenter } from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import { usePlaylists } from '../hooks/usePlaylists';
import { usePlayback } from '../hooks/usePlayback';
import { getAllLinks, getLinkById } from '../db/links';
import { getPlaybackState } from '../db/playback';
import PlaylistForm from '../components/playlists/PlaylistForm';
import PlaylistItemRow from '../components/playlists/PlaylistItemRow';
import ProgressBar from '../components/ui/ProgressBar';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import type { Playlist, PlaylistItem, Link as LinkType } from '../types';

export default function PlaylistDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const playlistId = Number(id);

  const {
    getPlaylist,
    editPlaylist,
    removePlaylist,
    getItems,
    getProgress,
    addItem,
    removeItem,
    reorder,
  } = usePlaylists();

  const { play } = usePlayback();

  const [playlist, setPlaylist] = useState<Playlist | null>(null);
  const [items, setItems] = useState<PlaylistItem[]>([]);
  const [links, setLinks] = useState<Map<number, LinkType>>(new Map());
  const [progress, setProgress] = useState({ total: 0, completed: 0, percentage: 0 });
  const [currentItemId, setCurrentItemId] = useState<number | null>(null);

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [addLinkModalOpen, setAddLinkModalOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [allLinks, setAllLinks] = useState<LinkType[]>([]);
  const [linkSearch, setLinkSearch] = useState('');

  const loadData = useCallback(async () => {
    const pl = await getPlaylist(playlistId);
    if (!pl) { navigate('/'); return; }
    setPlaylist(pl);

    const plItems = await getItems(playlistId);
    setItems(plItems);

    const prog = await getProgress(playlistId);
    setProgress(prog);

    // Resolve links for each item
    const linkMap = new Map<number, LinkType>();
    for (const item of plItems) {
      const link = await getLinkById(item.linkId);
      if (link) linkMap.set(item.linkId, link);
    }
    setLinks(linkMap);

    // Get playback state for current item
    const state = await getPlaybackState();
    if (state.currentPlaylistId === playlistId) {
      setCurrentItemId(state.currentPlaylistItemId);
    }
  }, [playlistId, getPlaylist, getItems, getProgress, navigate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleUpdatePlaylist = async (data: Omit<Playlist, 'id'>) => {
    await editPlaylist(playlistId, data);
    await loadData();
    setEditModalOpen(false);
  };

  const handleDelete = async () => {
    await removePlaylist(playlistId);
    navigate('/');
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = items.findIndex((i) => i.id === active.id);
    const newIndex = items.findIndex((i) => i.id === over.id);
    const newItems = arrayMove(items, oldIndex, newIndex);
    setItems(newItems);

    const itemIds = newItems.map((i) => i.id!);
    await reorder(playlistId, itemIds);
  };

  const handleRemoveItem = async (itemId: number) => {
    await removeItem(itemId);
    await loadData();
  };

  const handleAddLink = async (linkId: number) => {
    await addItem(playlistId, linkId);
    await loadData();
    setAddLinkModalOpen(false);
    setLinkSearch('');
  };

  const handleOpenAddLink = async () => {
    const all = await getAllLinks();
    setAllLinks(all);
    setAddLinkModalOpen(true);
  };

  const filteredLinks = allLinks.filter((l) =>
    !linkSearch || l.title.toLowerCase().includes(linkSearch.toLowerCase()) ||
    l.url.toLowerCase().includes(linkSearch.toLowerCase())
  );

  if (!playlist) return null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-4xl mx-auto px-6 py-8">
        <Link to="/" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 mb-6">
          <ArrowLeft size={16} />
          Back
        </Link>

        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{playlist.name}</h1>
            {playlist.description && (
              <p className="text-sm text-gray-500 dark:text-gray-400">{playlist.description}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={async () => {
              await play(playlistId);
              await loadData();
              const items = await getItems(playlistId);
              const first = items.find((i) => !i.completed);
              if (first) {
                const link = await getLinkById(first.linkId);
                if (link) window.open(link.url, '_blank');
              }
            }}>
              <Play size={16} className="mr-1" fill="currentColor" />
              Play
            </Button>
            <Button variant="secondary" onClick={() => setEditModalOpen(true)}>
              <Pencil size={16} />
            </Button>
            <Button variant="danger" onClick={() => setDeleteConfirm(true)}>
              <Trash2 size={16} />
            </Button>
          </div>
        </div>

        {/* Progress */}
        <div className="mb-6">
          {progress.percentage >= 100 ? (
            <div className="flex items-center gap-3 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl">
              <PartyPopper size={24} className="text-green-600 dark:text-green-400" />
              <div>
                <p className="text-sm font-semibold text-green-700 dark:text-green-300">Playlist Complete!</p>
                <p className="text-xs text-green-600 dark:text-green-400">All {progress.total} items finished</p>
              </div>
            </div>
          ) : (
            <ProgressBar
              percentage={progress.percentage}
              label={`${progress.completed} / ${progress.total} completed`}
            />
          )}
        </div>

        {/* Items */}
        {items.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <ListVideo size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-3" />
            <p className="text-gray-500 dark:text-gray-400 mb-4">No items in this playlist yet</p>
            <Button onClick={handleOpenAddLink}>
              <Plus size={16} className="mr-1" />
              Add Link
            </Button>
          </div>
        ) : (
          <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={items.map((i) => i.id!)} strategy={verticalListSortingStrategy}>
              <div className="space-y-2">
                {items.map((item) => (
                  <PlaylistItemRow
                    key={item.id}
                    item={item}
                    link={links.get(item.linkId)}
                    isCurrent={item.id === currentItemId}
                    onRemove={handleRemoveItem}
                    onOpen={(url) => window.open(url, 'web-playlist-video')}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}

        {items.length > 0 && (
          <div className="mt-4">
            <Button variant="secondary" onClick={handleOpenAddLink}>
              <Plus size={16} className="mr-1" />
              Add Link
            </Button>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <Modal open={editModalOpen} onClose={() => setEditModalOpen(false)} title="Edit Playlist">
        <PlaylistForm
          playlist={playlist}
          onSave={handleUpdatePlaylist}
          onCancel={() => setEditModalOpen(false)}
        />
      </Modal>

      {/* Add Link Modal */}
      <Modal open={addLinkModalOpen} onClose={() => { setAddLinkModalOpen(false); setLinkSearch(''); }} title="Add Link to Playlist">
        <div className="space-y-3">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={linkSearch}
              onChange={(e) => setLinkSearch(e.target.value)}
              placeholder="Search links..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              autoFocus
            />
          </div>
          <div className="max-h-80 overflow-y-auto space-y-1">
            {filteredLinks.length === 0 ? (
              <p className="text-center text-gray-500 dark:text-gray-400 py-4 text-sm">No links found</p>
            ) : (
              filteredLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => handleAddLink(link.id!)}
                  className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-left cursor-pointer transition-colors"
                >
                  {link.thumbnail ? (
                    <img src={link.thumbnail} alt="" className="w-12 h-8 object-cover rounded flex-shrink-0" />
                  ) : (
                    <div className="w-12 h-8 rounded bg-gray-200 dark:bg-gray-600 flex items-center justify-center flex-shrink-0 text-xs text-gray-500">
                      {link.type}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{link.title}</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 truncate">{link.url}</p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <Modal open={deleteConfirm} onClose={() => setDeleteConfirm(false)} title="Delete Playlist">
        <p className="text-gray-600 dark:text-gray-300 mb-4">
          Are you sure you want to delete <strong>{playlist.name}</strong>?
        </p>
        <div className="flex gap-3">
          <Button variant="danger" onClick={handleDelete}>Delete</Button>
          <Button variant="secondary" onClick={() => setDeleteConfirm(false)}>Cancel</Button>
        </div>
      </Modal>
    </div>
  );
}
