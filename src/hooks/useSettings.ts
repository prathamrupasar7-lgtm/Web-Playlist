import { useState, useEffect, useCallback } from 'react';
import type { Settings } from '../types';
import { getSettings, updateSettings } from '../db/settings';

function applyDarkMode(dark: boolean) {
  if (dark) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}

export function useSettings() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const s = await getSettings();
    setSettings(s);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (settings) {
      applyDarkMode(settings.darkMode);
    }
  }, [settings]);

  const update = useCallback(async (changes: Partial<Settings>) => {
    await updateSettings(changes);
    await refresh();
  }, [refresh]);

  return { settings, loading, update };
}

export { applyDarkMode };
