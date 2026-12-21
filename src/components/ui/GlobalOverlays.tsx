import React from 'react';
import { BellRing, CheckCircle2, Info, Music2, Pause, Play, SkipBack, SkipForward, X, XCircle } from 'lucide-react';
import { useNexus } from '../../hooks/useNexusStore';
import { formatDuration } from '../../utils/storage';

export const MiniPlayer: React.FC = () => {
  const {
    activeApp,
    tracks,
    currentTrackId,
    isPlaying,
    playbackTime,
    playbackDuration,
    togglePlayPause,
    playNext,
    playPrev,
    navigate,
  } = useNexus();

  const currentTrack = tracks.find((t) => t.id === currentTrackId);
  if (!currentTrack || activeApp === 'music') return null;

  const pct = playbackDuration > 0 ? Math.min(100, (playbackTime / playbackDuration) * 100) : 0;

  return (
    <div className="fixed bottom-16 left-0 right-0 z-30 border-t border-white/[0.08] bg-[#0B1117]/95 backdrop-blur-md">
      <div className="h-0.5 w-full bg-white/[0.08]">
        <div className="h-full transition-all" style={{ width: `${pct}%`, backgroundColor: 'var(--nexus-accent)' }} />
      </div>
      <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-3 px-4">
        <button
          onClick={() => navigate('music')}
          className="flex min-w-0 flex-1 items-center gap-3 text-right"
        >
          <div className="nexus-accent-soft nexus-accent-text flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
            <Music2 className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-medium text-[#EEF2F5]">{currentTrack.title}</div>
            <div className="truncate font-mono-num text-xs text-[#93A4B4]">
              {currentTrack.artist} · {formatDuration(playbackTime)} / {formatDuration(playbackDuration)}
            </div>
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-1" dir="ltr">
          <button
            onClick={playPrev}
            aria-label="שיר קודם"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#C8D3DC] hover:bg-white/[0.07]"
          >
            <SkipBack className="h-4 w-4" />
          </button>
          <button
            onClick={togglePlayPause}
            aria-label={isPlaying ? 'השהה' : 'נגן'}
            className="nexus-accent-bg flex h-9 w-9 items-center justify-center rounded-lg"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <button
            onClick={playNext}
            aria-label="שיר הבא"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#C8D3DC] hover:bg-white/[0.07]"
          >
            <SkipForward className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export const ToastHost: React.FC = () => {
  const { toasts, dismissToast, ringingAlarm, dismissRingingAlarm } = useNexus();

  return (
    <>
      {ringingAlarm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="nexus-surface-elevated w-full max-w-sm rounded-2xl p-6 text-center shadow-2xl">
            <div className="nexus-accent-soft nexus-accent-text mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl">
              <BellRing className="h-7 w-7" />
            </div>
            <div className="font-mono-num text-3xl font-semibold text-[#EEF2F5]">{ringingAlarm.time}</div>
            <p className="mt-2 text-sm text-[#C8D3DC]">{ringingAlarm.label || 'שעון מעורר'}</p>
            <button
              onClick={dismissRingingAlarm}
              className="nexus-accent-bg mt-6 h-11 w-full rounded-xl text-sm font-semibold"
            >
              עצור צלצול
            </button>
          </div>
        </div>
      )}

      <div className="pointer-events-none fixed left-4 right-4 top-16 z-50 mx-auto flex max-w-md flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex items-center justify-between gap-3 rounded-xl border border-white/[0.14] bg-[#0F161D]/95 px-4 py-3 text-sm text-[#EEF2F5] shadow-xl backdrop-blur-md"
          >
            <div className="flex items-center gap-2.5">
              {t.tone === 'success' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              ) : t.tone === 'error' ? (
                <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
              ) : (
                <Info className="h-4 w-4 shrink-0 nexus-accent-text" />
              )}
              <span>{t.message}</span>
            </div>
            <button
              onClick={() => dismissToast(t.id)}
              aria-label="סגור הודעה"
              className="text-[#93A4B4] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </>
  );
};
