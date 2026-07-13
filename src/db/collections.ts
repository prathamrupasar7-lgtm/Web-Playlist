import { db } from './db';
import type { Collection } from '../types';

export async function getAllCollections(): Promise<Collection[]> {
  return db.collections.toArray();
}

export async function getCollectionById(id: number): Promise<Collection | undefined> {
  return db.collections.get(id);
}

export async function createCollection(data: Omit<Collection, 'id'>): Promise<number> {
  return db.collections.add(data as Collection);
}

export async function updateCollection(id: number, changes: Partial<Collection>): Promise<void> {
  await db.collections.update(id, changes);
}

export async function deleteCollection(id: number): Promise<void> {
  await db.transaction('rw', [db.collections, db.links], async () => {
    await db.links.where('collectionId').equals(id).delete();
    await db.collections.delete(id);
  });
}
