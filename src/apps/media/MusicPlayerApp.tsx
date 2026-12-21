import React, { useMemo, useRef, useState } from 'react';
import {
  Heart,
  ListMusic,
  Music2,
  Pause,
  Play,
  Plus,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import { useNexus } from '../../hooks/useNexusStore';
import { AudioTrackMeta, PlaylistItem } from '../../types/nexus';
import { deleteMediaBlob, formatDuration, loadLocal, makeId, putMediaBlob, saveLocal } from '../../utils/storage';

export const MusicPlayerApp: React.FC = () => {
  const {
    tracks,
    setTracks,
    currentTrackId,
    isPlaying,
    playbackTime,
    playbackDuration,
    volume,
    shuffle,
    repeatMode,
    playTrack,
    togglePlayPause,
    playNext,
    playPrev,
    seekTo,
    setVolume,
    setShuffle,
    cycleRepeat,
    notify,
  } = useNexus();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [playlists, setPlaylists] = useState<PlaylistItem[]>(() =>
    loadLocal('nexus_playlists', [{ id: 'pl-fav', name: 'האזנה שקטה', trackIds: ['synth-obsidian', 'synth-midnight'] }])
  );
  const [activeFilter, setActiveFilter] = useState<'all' | 'fav' | string>('all');
  const [newPlaylistName, setNewPlaylistName] = useState('');

  const persistPlaylists = (next: PlaylistItem[]) => {
    setPlaylists(next);
    saveLocal('nexus_playlists', next);
  };

  const currentTrack = tracks.find((t) => t.id === currentTrackId) || tracks[0] || null;

  const visibleTracks = useMemo(() => {
    if (activeFilter === 'all') return tracks;
    if (activeFilter === 'fav') return tracks.filter((t) => t.favorite);
    const pl = playlists.find((p) => p.id === activeFilter);
    if (!pl) return tracks;
    return tracks.filter((t) => pl.trackIds.includes(t.id));
  }, [tracks, activeFilter, playlists]);

  const handleImportFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    let added = 0;
    for (const file of files) {
      if (!file.type.startsWith('audio/')) continue;
      const id = makeId('trk');
      try {
        await putMediaBlob(`audio_${id}`, file);
        const duration = await new Promise<number>((resolve) => {
          const url = URL.createObjectURL(file);
          const a = new Audio(url);
          a.onloadedmetadata = () => {
            const d = Number.isFinite(a.duration) ? a.duration : 0;
            URL.revokeObjectURL(url);
            resolve(d);
          };
          a.onerror = () => {
            URL.revokeObjectURL(url);
            resolve(0);
          };
        });
        const cleanTitle = file.name.replace(/\.[^.]+$/, '');
        const meta: AudioTrackMeta = {
          id,
          title: cleanTitle,
          artist: 'קובץ מקומי',
          album: 'אחסון המכשיר',
          durationSec: Math.round(duration),
          source: 'local',
          mimeType: file.type,
          favorite: false,
          addedAt: new Date().toISOString(),
        };
        setTracks((prev) => [meta, ...prev]);
        added += 1;
      } catch {
        notify(`שגיאה בייבוא ${file.name}`, 'error');
      }
    }
    if (added > 0) notify(`נוספו ${added} קובצי שמע לנגן המקומי.`, 'success');
    e.target.value = '';
  };

  const toggleFav = (id: string) => {
    setTracks((prev) => prev.map((t) => (t.id === id ? { ...t, favorite: !t.favorite } : t)));
  };

  const removeTrack = async (track: AudioTrackMeta) => {
    if (track.source === 'local') {
      await deleteMediaBlob(`audio_${track.id}`);
    }
    setTracks((prev) => prev.filter((t) => t.id !== track.id));
    persistPlaylists(playlists.map((p) => ({ ...p, trackIds: p.trackIds.filter((tid) => tid !== track.id) })));
    notify('השיר הוסר מהספרייה.', 'info');
  };

  const createPlaylist = () => {
    if (!newPlaylistName.trim()) return;
    const pl: PlaylistItem = { id: makeId('pl'), name: newPlaylistName.trim(), trackIds: [] };
    persistPlaylists([...playlists, pl]);
    setNewPlaylistName('');
    setActiveFilter(pl.id);
    notify('רשימת השמעה נוצרה.', 'success');
  };

  const addToPlaylist = (plId: string, trackId: string) => {
    persistPlaylists(
      playlists.map((p) =>
        p.id === plId && !p.trackIds.includes(trackId)
          ? { ...p, trackIds: [...p.trackIds, trackId] }
          : p
      )
    );
    notify('נוסף לרשימת ההשמעה.', 'success');
  };

  return (
    <div className="nexus-view-enter mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
      {/* Player deck */}
      <div className="nexus-surface flex flex-col justify-between rounded-3xl p-6 lg:col-span-5">
        <div>
          <div className="relative mb-6 flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl border border-white/[0.1] bg-gradient-to-br from-[#0F1B24] via-[#080D12] to-[#05080A]">
            <div className="flex h-24 w-24 items-center justify-center rounded-full border border-white/15 bg-white/[0.03]">
              <Music2 className="h-10 w-10 nexus-accent-text" />
            </div>
          </div>

          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="truncate text-xl font-semibold text-[#EEF2F5]">
                {currentTrack?.title || 'אין שיר נבחר'}
              </h2>
              <p className="mt-0.5 truncate text-sm text-[#93A4B4]">
                {currentTrack ? `${currentTrack.artist} · ${currentTrack.album}` : 'ייבא קובצי MP3/WAV מהמכשיר'}
              </p>
            </div>
            {currentTrack && (
              <button
                onClick={() => toggleFav(currentTrack.id)}
                aria-label="מועדף"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.1] hover:bg-white/[0.06]"
              >
                <Heart className={`h-5 w-5 ${currentTrack.favorite ? 'fill-rose-400 text-rose-400' : 'text-[#93A4B4]'}`} />
              </button>
            )}
          </div>

          {/* Seek */}
          <div className="mt-6" dir="ltr">
            <input
              type="range"
              min={0}
              max={Math.max(1, playbackDuration || currentTrack?.durationSec || 1)}
              step={0.5}
              value={Math.min(playbackTime, playbackDuration || currentTrack?.durationSec || 1)}
              onChange={(e) => seekTo(Number(e.target.value))}
              className="w-full accent-[var(--nexus-accent)]"
            />
            <div className="mt-1 flex justify-between font-mono-num text-xs text-[#93A4B4]">
              <span>{formatDuration(playbackTime)}</span>
              <span>{formatDuration(playbackDuration || currentTrack?.durationSec || 0)}</span>
            </div>
          </div>

          {/* Transport Controls */}
          <div className="mt-6 flex items-center justify-center gap-3" dir="ltr">
            <button
              onClick={() => setShuffle((v) => !v)}
              aria-label="ערבוב"
              className={`flex h-10 w-10 items-center justify-center rounded-xl ${shuffle ? 'nexus-accent-soft nexus-accent-text' : 'text-[#93A4B4] hover:text-white'}`}
            >
              <Shuffle className="h-4 w-4" />
            </button>
            <button
              onClick={playPrev}
              aria-label="קודם"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.1] text-[#EEF2F5] hover:bg-white/[0.06]"
            >
              <SkipBack className="h-5 w-5" />
            </button>
            <button
              onClick={() => (currentTrackId ? togglePlayPause() : currentTrack && playTrack(currentTrack.id))}
              aria-label={isPlaying ? 'השהה' : 'נגן'}
              className="nexus-accent-bg flex h-14 w-14 items-center justify-center rounded-2xl shadow-lg"
            >
              {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
            </button>
            <button
              onClick={playNext}
              aria-label="הבא"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.1] text-[#EEF2F5] hover:bg-white/[0.06]"
            >
              <SkipForward className="h-5 w-5" />
            </button>
            <button
              onClick={cycleRepeat}
              aria-label="חזרה"
              className={`flex h-10 w-10 items-center justify-center rounded-xl ${repeatMode !== 'off' ? 'nexus-accent-soft nexus-accent-text' : 'text-[#93A4B4] hover:text-white'}`}
            >
              {repeatMode === 'one' ? <Repeat1 className="h-4 w-4" /> : <Repeat className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Volume */}
        <div className="mt-6 flex items-center gap-3 border-t border-white/[0.08] pt-4" dir="ltr">
          <Volume2 className="h-4 w-4 shrink-0 text-[#93A4B4]" />
          <input
            type="range"
            min={0}
            max={1}
            step={0.02}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="w-full accent-[var(--nexus-accent)]"
          />
          <span className="w-9 text-right font-mono-num text-xs text-[#93A4B4]">{Math.round(volume * 100)}%</span>
        </div>
      </div>

      {/* Library & Playlists */}
      <div className="nexus-surface space-y-4 rounded-3xl p-5 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-[#EEF2F5]">ספריית המוזיקה</h3>
            <p className="text-xs text-[#93A4B4]">הניגון נמשך ברקע גם כשעוברים בין האפליקציות ב-NEXUS.</p>
          </div>
          <input ref={fileInputRef} type="file" accept="audio/*" multiple className="hidden" onChange={handleImportFiles} />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="nexus-accent-bg flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold"
          >
            <Upload className="h-4 w-4" />
            <span>ייבא שירים מקומיים</span>
          </button>
        </div>

        {/* Filter bar */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setActiveFilter('all')}
            className={`h-8 rounded-lg px-3 text-xs ${activeFilter === 'all' ? 'nexus-accent-bg font-semibold' : 'border border-white/[0.08] text-[#C8D3DC]'}`}
          >
            הכל ({tracks.length})
          </button>
          <button
            onClick={() => setActiveFilter('fav')}
            className={`h-8 rounded-lg px-3 text-xs ${activeFilter === 'fav' ? 'nexus-accent-bg font-semibold' : 'border border-white/[0.08] text-[#C8D3DC]'}`}
          >
            מועדפים
          </button>
          {playlists.map((pl) => (
            <button
              key={pl.id}
              onClick={() => setActiveFilter(pl.id)}
              className={`flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs ${activeFilter === pl.id ? 'nexus-accent-bg font-semibold' : 'border border-white/[0.08] text-[#C8D3DC]'}`}
            >
              <ListMusic className="h-3.5 w-3.5" />
              <span>{pl.name}</span>
            </button>
          ))}
        </div>

        {/* Create playlist */}
        <div className="flex gap-2">
          <input
            value={newPlaylistName}
            onChange={(e) => setNewPlaylistName(e.target.value)}
            placeholder="שם רשימת השמעה חדשה..."
            className="h-9 flex-1 rounded-xl border border-white/[0.1] bg-[#080C10] px-3 text-xs text-[#EEF2F5] placeholder-[#6E7F91] outline-none"
          />
          <button
            onClick={createPlaylist}
            className="flex h-9 items-center gap-1 rounded-xl border border-white/[0.12] px-3 text-xs text-[#EEF2F5] hover:bg-white/[0.06]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>צור רשימה</span>
          </button>
        </div>

        {/* Tracks list */}
        <div className="max-h-[400px] space-y-2 overflow-y-auto pl-1">
          {visibleTracks.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#93A4B4]">אין שירים בתצוגה זו. ייבא קובצי שמע או בחר קטגוריה אחרת.</p>
          ) : (
            visibleTracks.map((t) => {
              const active = t.id === currentTrackId;
              return (
                <div
                  key={t.id}
                  className={`flex items-center justify-between gap-3 rounded-2xl border p-3 transition-colors ${
                    active ? 'border-[var(--nexus-accent)] nexus-accent-soft' : 'border-white/[0.07] bg-white/[0.02] hover:border-white/20'
                  }`}
                >
                  <button
                    onClick={() => playTrack(t.id)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-right"
                  >
                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${active ? 'nexus-accent-bg' : 'bg-white/[0.06] text-[#C8D3DC]'}`}>
                      {active && isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-[#EEF2F5]">{t.title}</div>
                      <div className="truncate text-xs text-[#93A4B4]">
                        {t.artist} · <span className="font-mono-num">{formatDuration(t.durationSec)}</span>
                        {t.source === 'synth' ? ' · Offline Synth' : ' · מקומי'}
                      </div>
                    </div>
                  </button>

                  <div className="flex shrink-0 items-center gap-1">
                    {playlists.length > 0 && (
                      <select
                        defaultValue=""
                        onChange={(e) => {
                          if (e.target.value) addToPlaylist(e.target.value, t.id);
                          e.target.value = '';
                        }}
                        aria-label="הוסף לרשימה"
                        className="h-8 max-w-[92px] rounded-lg border border-white/[0.08] bg-[#080C10] px-1.5 text-[11px] text-[#93A4B4]"
                      >
                        <option value="">+ רשימה</option>
                        {playlists.map((p) => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                      </select>
                    )}
                    <button
                      onClick={() => toggleFav(t.id)}
                      aria-label="מועדף"
                      className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/[0.06]"
                    >
                      <Heart className={`h-4 w-4 ${t.favorite ? 'fill-rose-400 text-rose-400' : 'text-[#6E7F91]'}`} />
                    </button>
                    {t.source === 'local' && (
                      <button
                        onClick={() => removeTrack(t)}
                        aria-label="מחק"
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6E7F91] hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
