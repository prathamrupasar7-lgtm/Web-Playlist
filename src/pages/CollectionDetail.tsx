import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2, Plus, ListMusic, Check } from 'lucide-react';
import { useCollections } from '../hooks/useCollections';
import { useLinks } from '../hooks/useLinks';
import { createLink } from '../db/links';
import { getAllPlaylists, addPlaylistItem } from '../db/playlists';
import CollectionForm from '../components/collections/CollectionForm';
import LinkForm from '../components/links/LinkForm';
import LinkCard from '../components/links/LinkCard';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import type { Collection, Link as LinkType, Playlist } from '../types';

export default function CollectionDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const collectionId = Number(id);
  const { getCollection, editCollection, removeCollection } = useCollections();
  const { links, loading: linksLoading, loadByCollection, editLink, removeLink } = useLinks();

  const [collection, setCollection] = useState<Collection | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [addLinkModalOpen, setAddLinkModalOpen] = useState(false);
  const [editLinkData, setEditLinkData] = useState<LinkType | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  // Add to playlist modal
  const [addToPlaylistLink, setAddToPlaylistLink] = useState<LinkType | null>(null);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [addedToPlaylist, setAddedToPlaylist] = useState<Set<number>>(new Set());

  const loadCollection = useCallback(async () => {
    const col = await getCollection(collectionId);
    if (col) setCollection(col);
    else navigate('/');
  }, [collectionId, getCollection, navigate]);

  useEffect(() => {
    loadCollection();
  }, [loadCollection]);

  useEffect(() => {
    if (collectionId) loadByCollection(collectionId);
  }, [collectionId, loadByCollection]);

  const handleUpdateCollection = async (data: Omit<Collection, 'id'>) => {
    await editCollection(collectionId, data);
    await loadCollection();
    setEditModalOpen(false);
  };

  const handleDelete = async () => {
    await removeCollection(collectionId);
    navigate('/');
  };

  const handleEditLink = async (data: Omit<LinkType, 'id'>) => {
    if (editLinkData?.id) {
      await editLink(editLinkData.id, data);
      setEditLinkData(null);
    }
  };

  const handleDeleteLink = async (linkId: number) => {
    await removeLink(linkId);
  };

  const handleOpenAddToPlaylist = async (link: LinkType) => {
    setAddToPlaylistLink(link);
    setAddedToPlaylist(new Set());
    const all = await getAllPlaylists();
    setPlaylists(all);
  };

  const handleAddToPlaylist = async (playlistId: number) => {
    if (!addToPlaylistLink?.id) return;
    await addPlaylistItem(playlistId, addToPlaylistLink.id);
    setAddedToPlaylist((prev) => new Set(prev).add(playlistId));
  };

  const handleCloseAddToPlaylist = () => {
    setAddToPlaylistLink(null);
    setAddedToPlaylist(new Set());
  };

  if (!collection) return null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-6xl mx-auto px-6 py-8">
        <Link to="/" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 mb-6">
          <ArrowLeft size={16} />
          Back
        </Link>

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: collection.color + '20', color: collection.color }}
            >
              <span className="text-lg font-bold">{collection.name.charAt(0)}</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{collection.name}</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={() => setEditModalOpen(true)}>
              <Pencil size={16} className="mr-1" />
              Edit
            </Button>
            <Button variant="danger" onClick={() => setDeleteConfirm(true)}>
              <Trash2 size={16} className="mr-1" />
              Delete
            </Button>
          </div>
        </div>

        {/* Links */}
        {linksLoading ? (
          <p className="text-gray-500 dark:text-gray-400">Loading links...</p>
        ) : links.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <p className="text-gray-500 dark:text-gray-400 mb-4">No links in this collection yet</p>
            <Button onClick={() => setAddLinkModalOpen(true)}>
              <Plus size={16} className="mr-1" />
              Add Link
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {links.map((link) => (
              <LinkCard
                key={link.id}
                link={link}
                onEdit={(l) => setEditLinkData(l)}
                onDelete={handleDeleteLink}
                onAddToPlaylist={handleOpenAddToPlaylist}
              />
            ))}
            <div className="pt-4">
              <Button variant="secondary" onClick={() => setAddLinkModalOpen(true)}>
                <Plus size={16} className="mr-1" />
                Add Link to Collection
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Edit Collection Modal */}
      <Modal open={editModalOpen} onClose={() => setEditModalOpen(false)} title="Edit Collection">
        <CollectionForm
          collection={collection}
          onSave={handleUpdateCollection}
          onCancel={() => setEditModalOpen(false)}
        />
      </Modal>

      {/* Add Link Modal */}
      <Modal open={addLinkModalOpen} onClose={() => setAddLinkModalOpen(false)} title="Add Link to Collection">
        <LinkForm
          defaultCollectionId={collectionId}
          onSave={async (data) => {
            const id = await createLink(data);
            await loadByCollection(collectionId);
            setAddLinkModalOpen(false);
            return id;
          }}
          onCancel={() => setAddLinkModalOpen(false)}
        />
      </Modal>

      {/* Edit Link Modal */}
      <Modal open={!!editLinkData} onClose={() => setEditLinkData(null)} title="Edit Link">
        {editLinkData && (
          <LinkForm
            link={editLinkData}
            onSave={handleEditLink}
            onCancel={() => setEditLinkData(null)}
          />
        )}
      </Modal>

      {/* Add to Playlist Modal */}
      <Modal open={!!addToPlaylistLink} onClose={handleCloseAddToPlaylist} title="Add to Playlist">
        {addToPlaylistLink && (
          <div className="space-y-3">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Add <strong>{addToPlaylistLink.title}</strong> to:
            </p>
            {playlists.length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-gray-400 py-4 text-center">No playlists yet</p>
            ) : (
              <div className="space-y-1 max-h-60 overflow-y-auto">
                {playlists.map((pl) => {
                  const isAdded = addedToPlaylist.has(pl.id!);
                  return (
                    <button
                      key={pl.id}
                      onClick={() => !isAdded && handleAddToPlaylist(pl.id!)}
                      disabled={isAdded}
                      className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors ${
                        isAdded
                          ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400'
                          : 'hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer'
                      }`}
                    >
                      <ListMusic size={18} className={isAdded ? 'text-green-600 dark:text-green-400' : 'text-gray-400'} />
                      <span className="flex-1 text-sm font-medium text-gray-900 dark:text-white">{pl.name}</span>
                      {isAdded ? (
                        <Check size={16} className="text-green-600 dark:text-green-400" />
                      ) : (
                        <Plus size={16} className="text-gray-400" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
            <div className="pt-2">
              <Button variant="secondary" onClick={handleCloseAddToPlaylist} className="w-full">
                Done
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal open={deleteConfirm} onClose={() => setDeleteConfirm(false)} title="Delete Collection">
        <p className="text-gray-600 dark:text-gray-300 mb-4">
          Are you sure you want to delete <strong>{collection.name}</strong>? All links in this collection will also be deleted.
        </p>
        <div className="flex gap-3">
          <Button variant="danger" onClick={handleDelete}>
            Delete
          </Button>
          <Button variant="secondary" onClick={() => setDeleteConfirm(false)}>
            Cancel
          </Button>
        </div>
      </Modal>
    </div>
  );
}
