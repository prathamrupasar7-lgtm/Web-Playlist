(function injectController() {
  const CONTAINER_ID = 'web-playlist-controller';
  const STORAGE_KEY = 'web-playlist-playback';
  const STATE_KEY = 'web-playlist-controller-state';
  const AUTO_HIDE_MS = 30000;
  const HOVER_REVEAL_PX = 100;

  if (document.getElementById(CONTAINER_ID)) return;

  const savedState = (() => {
    try {
      return JSON.parse(localStorage.getItem(STATE_KEY) || '{}');
    } catch {
      return {};
    }
  })();

  if (savedState.showController === false) return;

  const host = document.createElement('div');
  host.id = CONTAINER_ID;

  const style = document.createElement('style');
  style.textContent = `
    * { margin: 0; padding: 0; box-sizing: border-box; }
    #${CONTAINER_ID} {
      position: fixed;
      z-index: 2147483647;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      font-size: 13px;
      user-select: none;
      transition: opacity 0.3s ease, transform 0.3s ease;
    }
    #${CONTAINER_ID}.controller-hidden {
      opacity: 0;
      pointer-events: none;
      transform: scale(0.9);
    }
    #${CONTAINER_ID}.controller-minimized {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: #1f2937;
      color: white;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      box-shadow: 0 4px 24px rgba(0,0,0,0.3);
    }
    #${CONTAINER_ID}.controller-minimized.flash {
      animation: wp-flash 0.6s ease;
    }
    @keyframes wp-flash {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.2); box-shadow: 0 0 16px rgba(59,130,246,0.6); }
    }
    #${CONTAINER_ID}.controller-expanded {
      width: 320px;
      padding: 12px;
      background: #1f2937;
      color: white;
      border-radius: 12px;
      box-shadow: 0 4px 24px rgba(0,0,0,0.3);
    }
    #${CONTAINER_ID} .wp-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 8px;
      cursor: grab;
      gap: 4px;
    }
    #${CONTAINER_ID} .wp-header:active { cursor: grabbing; }
    #${CONTAINER_ID} .wp-title {
      font-weight: 600;
      font-size: 12px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      flex: 1;
      min-width: 0;
    }
    #${CONTAINER_ID} .wp-nav-btn {
      background: #374151;
      border: none;
      color: white;
      width: 24px;
      height: 24px;
      border-radius: 4px;
      cursor: pointer;
      font-size: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: background 0.15s;
    }
    #${CONTAINER_ID} .wp-nav-btn:hover {
      background: #4b5563;
    }
    #${CONTAINER_ID} .wp-position {
      font-size: 11px;
      color: #9ca3af;
      flex-shrink: 0;
      margin-left: 4px;
    }
    #${CONTAINER_ID} .wp-item-title {
      font-size: 12px;
      color: #d1d5db;
      margin-bottom: 8px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    #${CONTAINER_ID} .wp-progress-bar {
      height: 4px;
      background: #374151;
      border-radius: 2px;
      overflow: hidden;
      margin-bottom: 10px;
    }
    #${CONTAINER_ID} .wp-progress-fill {
      height: 100%;
      background: #3b82f6;
      border-radius: 2px;
      transition: width 0.3s;
    }
    #${CONTAINER_ID} .wp-progress-fill.complete {
      background: #22c55e;
    }
    #${CONTAINER_ID} .wp-progress-text {
      font-size: 11px;
      color: #9ca3af;
      text-align: right;
      margin-bottom: 10px;
    }
    #${CONTAINER_ID} .wp-controls {
      display: flex;
      gap: 6px;
      align-items: center;
    }
    #${CONTAINER_ID} .wp-controls button {
      background: #374151;
      border: none;
      color: white;
      padding: 6px 10px;
      border-radius: 6px;
      cursor: pointer;
      font-size: 12px;
      transition: background 0.15s;
    }
    #${CONTAINER_ID} .wp-controls button:hover {
      background: #4b5563;
    }
    #${CONTAINER_ID} .wp-spacer {
      flex: 1;
    }
  `;

  document.head.appendChild(style);
  document.body.appendChild(host);

  let isMinimized = savedState.minimized !== false;
  let posX = savedState.posX ?? window.innerWidth - 340;
  let posY = savedState.posY ?? window.innerHeight - 160;
  let showController = savedState.showController !== false;

  let autoHideTimer: ReturnType<typeof setTimeout> | null = null;
  let isDragging = false;
  let dragOffsetX = 0;
  let dragOffsetY = 0;

  function saveState() {
    localStorage.setItem(STATE_KEY, JSON.stringify({
      minimized: isMinimized,
      showController,
      posX,
      posY,
    }));
  }

  function applyPosition() {
    host.style.left = posX + 'px';
    host.style.top = posY + 'px';
    host.style.right = 'auto';
    host.style.bottom = 'auto';
  }

  function buildExpandedHTML() {
    return `
      <div class="wp-header">
        <button class="wp-nav-btn wp-prev" title="Previous">\u25C0</button>
        <span class="wp-title">Web Playlist</span>
        <button class="wp-nav-btn wp-next" title="Next">\u25B6</button>
        <span class="wp-position"></span>
      </div>
      <div class="wp-item-title"></div>
      <div class="wp-progress-bar"><div class="wp-progress-fill" style="width:0%"></div></div>
      <div class="wp-progress-text"></div>
      <div class="wp-controls">
        <button class="wp-play-pause" title="Play/Pause">\u25B6</button>
        <span class="wp-spacer"></span>
        <button class="wp-open" title="Open Dashboard">Open</button>
        <button class="wp-minimize" title="Minimize">\u2014</button>
      </div>
    `;
  }

  function renderExpanded() {
    host.className = 'controller-expanded';
    host.innerHTML = buildExpandedHTML();
    bindExpandedEvents();
  }

  function renderMinimized() {
    host.className = 'controller-minimized';
    host.textContent = '\u{3B5}';
    host.onclick = onMinimizedClick;
  }

  function render() {
    host.innerHTML = '';
    host.onclick = null;
    if (isMinimized) {
      renderMinimized();
    } else {
      renderExpanded();
    }
    applyPosition();
    saveState();
  }

  function flashMinimized() {
    if (!isMinimized) return;
    host.classList.remove('flash');
    void host.offsetWidth;
    host.classList.add('flash');
  }

  function bindExpandedEvents() {
    const header = host.querySelector('.wp-header') as HTMLElement;
    const prevBtn = host.querySelector('.wp-prev') as HTMLButtonElement;
    const playPauseBtn = host.querySelector('.wp-play-pause') as HTMLButtonElement;
    const nextBtn = host.querySelector('.wp-next') as HTMLButtonElement;
    const openBtn = host.querySelector('.wp-open') as HTMLButtonElement;
    const minimizeBtn = host.querySelector('.wp-minimize') as HTMLButtonElement;

    header?.addEventListener('mousedown', onDragStart);
    prevBtn?.addEventListener('click', (e) => { e.stopPropagation(); chrome.runtime.sendMessage({ type: 'PREV' }); });
    nextBtn?.addEventListener('click', (e) => { e.stopPropagation(); chrome.runtime.sendMessage({ type: 'NEXT' }); });
    playPauseBtn?.addEventListener('click', () => chrome.runtime.sendMessage({ type: 'PLAY' }));
    openBtn?.addEventListener('click', () => {
      chrome.runtime.sendMessage({ type: 'OPEN_URL', url: chrome.runtime.getURL('popup/popup.html') });
    });
    minimizeBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      isMinimized = true;
      render();
    });
  }

  function onMinimizedClick() {
    isMinimized = false;
    render();
    loadPlaybackState();
  }

  function onDragStart(e: MouseEvent) {
    if (e.button !== 0) return;
    isDragging = true;
    dragOffsetX = e.clientX - posX;
    dragOffsetY = e.clientY - posY;
    e.preventDefault();

    document.addEventListener('mousemove', onDragMove);
    document.addEventListener('mouseup', onDragEnd);
  }

  function onDragMove(e: MouseEvent) {
    if (!isDragging) return;
    posX = e.clientX - dragOffsetX;
    posY = e.clientY - dragOffsetY;
    posX = Math.max(0, Math.min(window.innerWidth - 44, posX));
    posY = Math.max(0, Math.min(window.innerHeight - 44, posY));
    applyPosition();
  }

  function onDragEnd() {
    isDragging = false;
    saveState();
    document.removeEventListener('mousemove', onDragMove);
    document.removeEventListener('mouseup', onDragEnd);
  }

  function resetAutoHide() {
    if (autoHideTimer) clearTimeout(autoHideTimer);
    if (!isMinimized && showController) {
      host.classList.remove('controller-hidden');
      autoHideTimer = setTimeout(() => {
        if (!isMinimized) {
          host.classList.add('controller-hidden');
        }
      }, AUTO_HIDE_MS);
    }
  }

  function onMouseMoveGlobal(e: MouseEvent) {
    if (isMinimized || !showController) return;
    const rect = host.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const dist = Math.hypot(e.clientX - centerX, e.clientY - centerY);

    if (host.classList.contains('controller-hidden') && dist < HOVER_REVEAL_PX) {
      host.classList.remove('controller-hidden');
      resetAutoHide();
    } else if (!host.classList.contains('controller-hidden')) {
      resetAutoHide();
    }
  }

  document.addEventListener('mousemove', onMouseMoveGlobal);

  function updateView(s: {
    playlistName?: string;
    currentItemTitle?: string;
    playing?: boolean;
    progress?: { total: number; completed: number; percentage: number };
  }) {
    const titleEl = host.querySelector('.wp-title') as HTMLElement;
    const positionEl = host.querySelector('.wp-position') as HTMLElement;
    const itemTitleEl = host.querySelector('.wp-item-title') as HTMLElement;
    const progressFill = host.querySelector('.wp-progress-fill') as HTMLElement;
    const progressText = host.querySelector('.wp-progress-text') as HTMLElement;
    const playPauseBtn = host.querySelector('.wp-play-pause') as HTMLButtonElement;

    if (titleEl) titleEl.textContent = s.playlistName || 'Web Playlist';
    if (itemTitleEl) itemTitleEl.textContent = s.currentItemTitle || '';
    if (positionEl) positionEl.textContent = s.progress ? `${s.progress.completed + 1}/${s.progress.total}` : '';
    if (progressFill) {
      const pct = s.progress?.percentage || 0;
      progressFill.style.width = pct + '%';
      progressFill.className = 'wp-progress-fill' + (pct >= 100 ? ' complete' : '');
    }
    if (progressText) progressText.textContent = s.progress ? `${s.progress.completed} / ${s.progress.total} completed (${s.progress.percentage}%)` : '';
    if (playPauseBtn) playPauseBtn.textContent = s.playing ? '\u23F8' : '\u25B6';
  }

  let lastNotifiedState: string | null = null;

  function loadPlaybackState() {
    chrome.storage.local.get(STORAGE_KEY).then((data) => {
      const snapshot = data[STORAGE_KEY];
      if (snapshot) {
        updateView(snapshot);
        const stateStr = JSON.stringify({ playing: snapshot.playing, itemId: snapshot.currentPlaylistItemId });
        if (stateStr !== lastNotifiedState && isMinimized) {
          flashMinimized();
        }
        lastNotifiedState = stateStr;
      }
    });
  }

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes[STORAGE_KEY]) {
      const snapshot = changes[STORAGE_KEY].newValue;
      if (snapshot) {
        updateView(snapshot);
        const stateStr = JSON.stringify({ playing: snapshot.playing, itemId: snapshot.currentPlaylistItemId });
        if (stateStr !== lastNotifiedState && isMinimized) {
          flashMinimized();
        }
        lastNotifiedState = stateStr;
      }
    }
  });

  render();
  loadPlaybackState();
  resetAutoHide();
})();
