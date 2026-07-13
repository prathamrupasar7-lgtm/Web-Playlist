import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import type { PlaybackSnapshot, PlaylistSummary } from '../shared/types';
import './popup.css';

const STORAGE_KEY = 'web-playlist-playback';

function App() {
  const [state, setState] = useState<PlaybackSnapshot | null>(null);
  const [playlists, setPlaylists] = useState<PlaylistSummary[]>([]);

  useEffect(() => {
    chrome.storage.local.get(STORAGE_KEY).then((data) => {
      setState(data[STORAGE_KEY] || null);
    });

    chrome.storage.local.get('web-playlist-all-playlists').then((data) => {
      setPlaylists(data['web-playlist-all-playlists'] || []);
    });

    const listener = (changes: { [key: string]: chrome.storage.StorageChange }, area: string) => {
      if (area === 'local' && changes[STORAGE_KEY]) {
        setState(changes[STORAGE_KEY].newValue || null);
      }
    };
    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  }, []);

  const send = (msg: Record<string, unknown>) => chrome.runtime.sendMessage(msg);

  if (!state?.currentPlaylistId) {
    return (
      <div className="popup">
        <div className="header">
          <span className="logo">🎵</span>
          <h1>Web Playlist</h1>
        </div>
        <div className="empty">
          <div className="icon">🎶</div>
          <p>No playlist active</p>
          <p style={{ fontSize: 12 }}>Open the dashboard to start a playlist</p>
        </div>
        <div className="footer">
          <a href="http://localhost:5173" target="_blank" rel="noopener noreferrer">
            Open Dashboard
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="popup">
      <div className="header">
        <span className="logo">🎵</span>
        <h1>Web Playlist</h1>
      </div>

      <div className="section-label">Now Playing</div>
      <div className="now-playing">
        <div className="playlist-name">{state.playlistName || 'Playlist'}</div>
        <div className="item-name">{state.currentItemTitle || 'Loading...'}</div>
        {state.progress && (
          <>
            <div className="progress-bar">
              <div
                className={`progress-fill${state.progress.percentage >= 100 ? ' complete' : ''}`}
                style={{ width: `${state.progress.percentage}%` }}
              />
            </div>
            <div className="progress-text">
              {state.progress.completed} / {state.progress.total} ({state.progress.percentage}%)
            </div>
          </>
        )}
        <div className="controls">
          <button onClick={() => send({ type: 'PREV' })}>◀ Prev</button>
          <button className="primary" onClick={() => send({ type: state?.playing ? 'PAUSE' : 'PLAY' })}>
            {state?.playing ? '⏸ Pause' : '▶ Play'}
          </button>
          <button onClick={() => send({ type: 'NEXT' })}>Next ▶</button>
        </div>
        <div className="controls" style={{ marginTop: 8 }}>
          <button className="danger" onClick={() => send({ type: 'STOP' })}>⏹ Stop</button>
        </div>
      </div>

      {playlists.filter((p) => p.id !== state.currentPlaylistId && p.total > 0).length > 0 && (
        <>
          <div className="section-label">Other Playlists</div>
          <div className="other-playlists">
            {playlists
              .filter((p) => p.id !== state.currentPlaylistId && p.total > 0)
              .slice(0, 3)
              .map((p) => (
                <div key={p.id} className="playlist-row">
                  <span className="name">{p.name}</span>
                  <div className="mini-bar">
                    <div className="mini-fill" style={{ width: `${p.percentage}%` }} />
                  </div>
                  <span className="pct">{p.percentage}%</span>
                </div>
              ))}
          </div>
        </>
      )}

      <div className="footer">
        <a href="http://localhost:5173" target="_blank" rel="noopener noreferrer">
          Open Dashboard
        </a>
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
