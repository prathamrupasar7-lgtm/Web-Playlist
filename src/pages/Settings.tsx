import { Link } from 'react-router-dom';
import { ArrowLeft, Info } from 'lucide-react';
import { useSettings } from '../hooks/useSettings';
import SettingsToggle from '../components/settings/SettingsToggle';
import SettingsSlider from '../components/settings/SettingsSlider';
import DataManagement from '../components/settings/DataManagement';

export default function Settings() {
  const { settings, loading, update } = useSettings();

  if (loading || !settings) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-2xl mx-auto px-6 py-8">
          <p className="text-gray-400 dark:text-gray-500">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-2xl mx-auto px-6 py-8">
        <Link to="/" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 mb-6">
          <ArrowLeft size={16} />
          Back
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Settings</h1>

        {/* Playback */}
        <section className="mb-8">
          <h2 className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-3">Playback</h2>
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 divide-y divide-gray-100 dark:divide-gray-700 px-4">
            <SettingsToggle
              label="Auto Next"
              description="Automatically open next playlist item when video completes"
              checked={settings.autoNext}
              onChange={(v) => update({ autoNext: v })}
            />
            <SettingsSlider
              label="Countdown Seconds"
              description="Seconds to wait before auto-advancing"
              value={settings.countdownSeconds}
              min={1}
              max={30}
              onChange={(v) => update({ countdownSeconds: v })}
            />
            <SettingsToggle
              label="Open in Current Tab"
              description="Open playlist items in the current tab instead of a new tab"
              checked={settings.openLinksInCurrentTab}
              onChange={(v) => update({ openLinksInCurrentTab: v })}
            />
          </div>
        </section>

        {/* Appearance */}
        <section className="mb-8">
          <h2 className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-3">Appearance</h2>
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 divide-y divide-gray-100 dark:divide-gray-700 px-4">
            <SettingsToggle
              label="Dark Mode"
              description="Use dark theme"
              checked={settings.darkMode}
              onChange={(v) => update({ darkMode: v })}
            />
            <SettingsToggle
              label="Floating Controller"
              description="Show floating controller in browser extension"
              checked={settings.floatingController}
              onChange={(v) => update({ floatingController: v })}
            />
          </div>
        </section>

        {/* Data */}
        <section className="mb-8">
          <h2 className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-3">Data</h2>
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
            <DataManagement />
          </div>
        </section>

        {/* About */}
        <section>
          <h2 className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-3">About</h2>
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                <Info size={20} className="text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">Web Playlist v0.1.0</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Local-first, privacy-focused</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
