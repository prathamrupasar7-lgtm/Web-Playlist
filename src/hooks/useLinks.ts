import { useState, useEffect, useCallback } from 'react';
import type { Link } from '../types';
import { getAllLinks, getLinksByCollectionId, createLink, updateLink, deleteLink, searchLinks } from '../db/links';

export function useLinks() {
  const [links, setLinks] = useState<Link[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      const all = await getAllLinks();
      setLinks(all);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load links');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addLink = useCallback(async (data: Omit<Link, 'id'>) => {
    const id = await createLink(data);
    await refresh();
    return id;
  }, [refresh]);

  const editLink = useCallback(async (id: number, changes: Partial<Link>) => {
    await updateLink(id, changes);
    await refresh();
  }, [refresh]);

  const removeLink = useCallback(async (id: number) => {
    await deleteLink(id);
    await refresh();
  }, [refresh]);

  const loadByCollection = useCallback(async (collectionId: number) => {
    try {
      setLoading(true);
      const filtered = await getLinksByCollectionId(collectionId);
      setLinks(filtered);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load links');
    } finally {
      setLoading(false);
    }
  }, []);

  const search = useCallback(async (query: string) => {
    try {
      setLoading(true);
      const results = await searchLinks(query);
      setLinks(results);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to search links');
    } finally {
      setLoading(false);
    }
  }, []);

  return { links, loading, error, addLink, editLink, removeLink, loadByCollection, search, refresh };
}
