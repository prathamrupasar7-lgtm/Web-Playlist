(function initCountdownOverlay() {
  const OVERLAY_ID = 'web-playlist-countdown';
  let currentCountdown: ReturnType<typeof setInterval> | null = null;
  let currentHost: HTMLDivElement | null = null;

  function removeOverlay() {
    if (currentCountdown) {
      clearInterval(currentCountdown);
      currentCountdown = null;
    }
    if (currentHost) {
      currentHost.remove();
      currentHost = null;
    }
  }

  function navigateTo(url: string) {
    removeOverlay();
    window.location.href = url;
  }

  function showCountdown(nextTitle: string, nextUrl: string, seconds: number) {
    removeOverlay();

    const host = document.createElement('div');
    host.id = OVERLAY_ID;
    const shadow = host.attachShadow({ mode: 'closed' });
    currentHost = host;

    let remaining = seconds;

    const style = document.createElement('style');
    style.textContent = `
      * { margin: 0; padding: 0; box-sizing: border-box; }
      .overlay {
        position: fixed;
        top: 0; left: 0; right: 0; bottom: 0;
        background: rgba(0, 0, 0, 0.75);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 2147483647;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        animation: fadeIn 0.2s ease;
      }
      @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
      .card {
        background: #1f2937;
        color: white;
        border-radius: 16px;
        padding: 32px 40px;
        text-align: center;
        box-shadow: 0 8px 32px rgba(0,0,0,0.4);
        max-width: 400px;
        width: 90%;
      }
      .emoji {
        font-size: 36px;
        margin-bottom: 12px;
      }
      .title {
        font-size: 20px;
        font-weight: 700;
        margin-bottom: 8px;
      }
      .next-label {
        font-size: 13px;
        color: #9ca3af;
        margin-bottom: 4px;
      }
      .next-title {
        font-size: 15px;
        color: #d1d5db;
        margin-bottom: 20px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .timer {
        font-size: 48px;
        font-weight: 700;
        color: #3b82f6;
        margin-bottom: 24px;
        line-height: 1;
      }
      .buttons {
        display: flex;
        gap: 12px;
        justify-content: center;
      }
      .buttons button {
        padding: 10px 24px;
        border-radius: 8px;
        border: none;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        transition: background 0.15s;
      }
      .open-now {
        background: #3b82f6;
        color: white;
      }
      .open-now:hover {
        background: #2563eb;
      }
      .cancel {
        background: #374151;
        color: #d1d5db;
      }
      .cancel:hover {
        background: #4b5563;
      }
    `;

    const card = document.createElement('div');
    card.className = 'overlay';
    card.innerHTML = `
      <div class="card">
        <div class="emoji">\u{1F389}</div>
        <div class="title">Lesson Complete!</div>
        <div class="next-label">Next:</div>
        <div class="next-title">${escapeHtml(nextTitle)}</div>
        <div class="timer">${remaining}</div>
        <div class="buttons">
          <button class="open-now">Open Now</button>
          <button class="cancel">Cancel</button>
        </div>
      </div>
    `;

    shadow.appendChild(style);
    shadow.appendChild(card);
    document.body.appendChild(host);

    const timerEl = shadow.querySelector('.timer') as HTMLElement;
    const openBtn = shadow.querySelector('.open-now') as HTMLButtonElement;
    const cancelBtn = shadow.querySelector('.cancel') as HTMLButtonElement;

    openBtn.addEventListener('click', () => navigateTo(nextUrl));
    cancelBtn.addEventListener('click', () => {
      removeOverlay();
      chrome.runtime.sendMessage({ type: 'DISMISS_COUNTDOWN' });
    });

    currentCountdown = setInterval(() => {
      remaining--;
      if (remaining <= 0) {
        navigateTo(nextUrl);
        return;
      }
      timerEl.textContent = String(remaining);
    }, 1000);
  }

  function escapeHtml(str: string): string {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type === 'SHOW_COUNTDOWN') {
      showCountdown(msg.nextTitle, msg.nextUrl, msg.countdownSeconds);
    }
    if (msg.type === 'DISMISS_COUNTDOWN') {
      removeOverlay();
    }
  });

  window.addEventListener('beforeunload', removeOverlay);
})();
