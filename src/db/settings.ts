import { db } from './db';
import type { Settings } from '../types';

const DEFAULT_SETTINGS: Settings = {
  id: 1,
  autoNext: true,
  countdownSeconds: 5,
  floatingController: true,
  darkMode: false,
  openLinksInCurrentTab: false,
};

export async function getSettings(): Promise<Settings> {
  const existing = await db.settings.get(1);
  if (existing) return existing;
  await db.settings.add(DEFAULT_SETTINGS);
  return DEFAULT_SETTINGS;
}

export async function updateSettings(changes: Partial<Settings>): Promise<void> {
  await db.settings.update(1, changes);
}
