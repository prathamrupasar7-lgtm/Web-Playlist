import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { db } from './db/db'
import { getSettings } from './db/settings'
import App from './App.tsx'

async function bootstrap() {
  const existing = await db.settings.get(1);
  if (!existing) {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (prefersDark) {
      document.documentElement.classList.add('dark');
    }
  } else if (existing.darkMode) {
    document.documentElement.classList.add('dark');
  }

  const settings = await getSettings();
  if (settings.darkMode) {
    document.documentElement.classList.add('dark');
  }

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

bootstrap()
