(function initVideoDetector() {
  const STORAGE_KEY = 'web-playlist-playback';
  const DEBOUNCE_MS = 2000;

  let lastCompletedId: number | null = null;
  let lastCompletedAt = 0;

  async function getPlaybackState() {
    try {
      const data = await chrome.storage.local.get(STORAGE_KEY);
      return data[STORAGE_KEY] as {
        currentPlaylistItemId?: number | null;
        playing?: boolean;
        playlistName?: string;
        currentItemTitle?: string;
      } | undefined;
    } catch {
      return undefined;
    }
  }

  async function getCurrentPlaylistItemId(): Promise<number | null> {
    const state = await getPlaybackState();
    return state?.currentPlaylistItemId ?? null;
  }

  async function getPlayingFromStorage(): Promise<boolean> {
    const state = await getPlaybackState();
    return state?.playing === true;
  }

  function notifyVideoComplete(playlistItemId: number) {
    const now = Date.now();
    if (playlistItemId === lastCompletedId && now - lastCompletedAt < DEBOUNCE_MS) return;
    lastCompletedId = playlistItemId;
    lastCompletedAt = now;
    chrome.runtime.sendMessage({ type: 'VIDEO_COMPLETE', playlistItemId });
  }

  async function onVideoEnded() {
    const [playing, itemId] = await Promise.all([getPlayingFromStorage(), getCurrentPlaylistItemId()]);
    if (!playing) return;
    if (itemId != null) {
      notifyVideoComplete(itemId);
    }
  }

  // --- Media Session API (native tab controls) ---
  function initMediaSession() {
    if (!('mediaSession' in navigator)) return;

    function updateMetadata(state?: { playlistName?: string; currentItemTitle?: string }) {
      const title = state?.currentItemTitle || document.title;
      const artist = state?.playlistName || 'Web Playlist';
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title,
          artist,
          album: 'Web Playlist',
        });
      } catch {}
    }

    async function handlePrev() {
      chrome.runtime.sendMessage({ type: 'PREV' });
    }

    async function handleNext() {
      chrome.runtime.sendMessage({ type: 'NEXT' });
    }

    function handlePlay() {
      const video = document.querySelector('video') as HTMLVideoElement | null;
      if (video && video.paused) {
        video.play().catch(() => {});
      }
      chrome.runtime.sendMessage({ type: 'PLAY' });
    }

    function handlePause() {
      const video = document.querySelector('video') as HTMLVideoElement | null;
      if (video && !video.paused) {
        video.pause();
      }
      chrome.runtime.sendMessage({ type: 'PAUSE' });
    }

    try {
      navigator.mediaSession.setActionHandler('previoustrack', handlePrev);
      navigator.mediaSession.setActionHandler('nexttrack', handleNext);
      navigator.mediaSession.setActionHandler('play', handlePlay);
      navigator.mediaSession.setActionHandler('pause', handlePause);
    } catch {}

    getPlaybackState().then((state) => {
      if (state) updateMetadata(state);
    });

    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && changes[STORAGE_KEY]) {
        const snapshot = changes[STORAGE_KEY].newValue;
        if (snapshot) {
          updateMetadata(snapshot);
        }
      }
    });
  }

  // --- YouTube Detection ---
  function initYouTube() {
    const injectedKey = '__web_playlist_yt_hooked';
    if ((window as any)[injectedKey]) return;
    (window as any)[injectedKey] = true;

    const script = document.createElement('script');
    script.textContent = `
      (function() {
        function hookPlayer() {
          var player = document.getElementById('movie_player');
          if (!player || !player.getPlayerState) {
            setTimeout(hookPlayer, 1000);
            return;
          }
          var lastState = -1;
          function check() {
            try {
              var state = player.getPlayerState();
              if (state === 0 && lastState !== 0) {
                window.postMessage({ type: 'web-playlist-yt-ended' }, '*');
              }
              lastState = state;
            } catch(e) {}
            setTimeout(check, 1000);
          }
          check();
        }
        if (document.getElementById('movie_player')) {
          hookPlayer();
        } else {
          var obs = new MutationObserver(function() {
            if (document.getElementById('movie_player')) {
              obs.disconnect();
              hookPlayer();
            }
          });
          obs.observe(document.body, { childList: true, subtree: true });
        }
      })();
    `;
    (document.head || document.documentElement).appendChild(script);
    script.remove();

    window.addEventListener('message', (e) => {
      if (e.data?.type === 'web-playlist-yt-ended') {
        onVideoEnded();
      }
    });
  }

  // --- Vimeo Detection ---
  function initVimeo() {
    window.addEventListener('message', (e) => {
      if (typeof e.data !== 'string') return;
      try {
        const data = JSON.parse(e.data);
        if (data.event === 'ended') {
          onVideoEnded();
        }
      } catch {
        // not a Vimeo message
      }
    });
  }

  // --- HTML5 Video Detection ---
  function attachToVideo(video: HTMLVideoElement) {
    if ((video as any).__web_playlist_detected) return;
    (video as any).__web_playlist_detected = true;
    video.addEventListener('ended', () => onVideoEnded());
  }

  function initHTML5() {
    document.querySelectorAll('video').forEach(attachToVideo);

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (node instanceof HTMLVideoElement) {
            attachToVideo(node);
          }
          if (node instanceof HTMLElement) {
            node.querySelectorAll?.('video').forEach(attachToVideo);
          }
        }
      }
    });
    observer.observe(document.body || document.documentElement, { childList: true, subtree: true });
  }

  // --- Init ---
  initMediaSession();
  const host = location.hostname;
  if (host.includes('youtube.com') || host.includes('youtu.be')) {
    initYouTube();
  }
  if (host.includes('vimeo.com')) {
    initVimeo();
  }
  initHTML5();
})();
