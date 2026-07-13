import { useNavigate } from 'react-router-dom';
import { Play, Pause, ListVideo, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Playlist, PlaybackState, Link as LinkType } from '../../types';
import ProgressBar from '../ui/ProgressBar';
import Button from '../ui/Button';

interface ContinueListeningProps {
  playback: PlaybackState;
  playlist: Playlist | null;
  currentLink: LinkType | null;
  progress: { total: number; completed: number; percentage: number };
  onResume: () => void;
  onPause: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export default function ContinueListening({ playback, playlist, currentLink, progress, onResume, onPause, onPrev, onNext }: ContinueListeningProps) {
  const navigate = useNavigate();

  if (!playlist) return null;

  return (
    <section className="mb-8">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Continue Listening</h2>
      <div className="p-5 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
        <div className="flex items-start justify-between mb-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wide mb-1">Now Playing</p>
            <h3 className="text-base font-semibold text-gray-900 dark:text-white truncate">{playlist.name}</h3>
            {currentLink && (
              <p className="text-sm text-gray-500 dark:text-gray-400 truncate mt-0.5">{currentLink.title}</p>
            )}
          </div>
          <div className="flex gap-2 ml-4 flex-shrink-0">
            <Button variant="secondary" onClick={onPrev} title="Previous">
              <ChevronLeft size={16} />
            </Button>
            <Button variant="secondary" onClick={() => playback.playing ? onPause() : onResume()}>
              {playback.playing ? <Pause size={16} /> : <Play size={16} fill="currentColor" />}
            </Button>
            <Button variant="secondary" onClick={onNext} title="Next">
              <ChevronRight size={16} />
            </Button>
            <Button onClick={() => navigate(`/playlist/${playlist.id}`)}>
              <ListVideo size={16} className="mr-1" />
              View
            </Button>
          </div>
        </div>
        <ProgressBar
          percentage={progress.percentage}
          label={`${progress.completed} / ${progress.total} completed`}
          size="sm"
        />
      </div>
    </section>
  );
}
