import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import CollectionDetail from './pages/CollectionDetail';
import PlaylistDetail from './pages/PlaylistDetail';
import Settings from './pages/Settings';
import SaveLink from './pages/SaveLink';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/collection/:id" element={<CollectionDetail />} />
        <Route path="/playlist/:id" element={<PlaylistDetail />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/save" element={<SaveLink />} />
      </Routes>
    </BrowserRouter>
  );
}
