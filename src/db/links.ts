import { db } from './db';
import type { Link } from '../types';

export async function getAllLinks(): Promise<Link[]> {
  return db.links.toArray();
}

export async function getLinksByCollectionId(collectionId: number): Promise<Link[]> {
  return db.links.where('collectionId').equals(collectionId).toArray();
}

export async function getLinkById(id: number): Promise<Link | undefined> {
  return db.links.get(id);
}

export async function createLink(data: Omit<Link, 'id'>): Promise<number> {
  return db.links.add(data as Link);
}

export async function updateLink(id: number, changes: Partial<Link>): Promise<void> {
  await db.links.update(id, changes);
}

export async function deleteLink(id: number): Promise<void> {
  await db.links.delete(id);
}

export async function searchLinks(query: string): Promise<Link[]> {
  const lower = query.toLowerCase();
  return db.links
    .filter((link) =>
      link.title.toLowerCase().includes(lower) ||
      link.url.toLowerCase().includes(lower) ||
      link.tags.some((tag) => tag.toLowerCase().includes(lower))
    )
    .toArray();
}
