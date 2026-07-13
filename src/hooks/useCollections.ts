import { useState, useEffect, useCallback } from 'react';
import type { Collection } from '../types';
import { getAllCollections, getCollectionById, createCollection, updateCollection, deleteCollection } from '../db/collections';
import { db } from '../db/db';

export function useCollections() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      const all = await getAllCollections();
      setCollections(all);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load collections');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addCollection = useCallback(async (data: Omit<Collection, 'id'>) => {
    const id = await createCollection(data);
    await refresh();
    return id;
  }, [refresh]);

  const editCollection = useCallback(async (id: number, changes: Partial<Collection>) => {
    await updateCollection(id, changes);
    await refresh();
  }, [refresh]);

  const removeCollection = useCallback(async (id: number) => {
    await deleteCollection(id);
    await refresh();
  }, [refresh]);

  const getCollection = useCallback(async (id: number) => {
    return getCollectionById(id);
  }, []);

  const getLinkCount = useCallback(async (collectionId: number) => {
    return db.links.where('collectionId').equals(collectionId).count();
  }, []);

  return { collections, loading, error, addCollection, editCollection, removeCollection, getCollection, getLinkCount, refresh };
}
