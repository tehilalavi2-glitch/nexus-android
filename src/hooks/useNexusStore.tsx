import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_AVATAR_PATH,
  INITIAL_SYNTH_TRACKS,
  PRESET_WALLPAPERS,
} from '../data/appCatalog';
import {
  AlarmItem,
  AppId,
  AudioTrackMeta,
  HighScores,
  NexusProfile,
  NexusSettings,
  ToastMessage,
  UsageStats,
} from '../types/nexus';
import { getMediaBlob, loadLocal, makeId, playTone, saveLocal } from '../utils/storage';

const DEFAULT_SETTINGS: NexusSettings = {
  accent: 'turquoise',
  fontScale: 'normal',
  soundsEnabled: true,
  wallpaperId: 'wp-hero',
  wallpaperCustomUrl: null,
  lastUpdated: new Date().toISOString(),
};

const DEFAULT_PROFILE: NexusProfile = {
  displayName: 'משתמש NEXUS',
  greetingSubtitle: 'העולם הדיגיטלי האישי שלך פועל במצב מקומי מלא',
  bio: 'נגן אישי · OIL SKY M303 Pro · Offline Ready',
  avatarUrl: DEFAULT_AVATAR_PATH,
  pinnedApps: ['clock', 'notes', 'music', 'words'],
};

const DEFAULT_STATS: UsageStats = {
  appOpens: {},
  totalNotesCreated: 0,
  totalWordsReviewed: 0,
  totalHabitsChecked: 0,
  totalDrawingsSaved: 0,
  totalQuizzesCompleted: 0,
  totalRecordingsSaved: 0,
  totalGamesPlayed: 0,
};

const DEFAULT_HIGH_SCORES: HighScores = {
  snake: 0,
  memoryMatrix: 0,
  reflexBestMs: 0,
  brainMemory: 0,
  brainSequence: 0,
  brainMath: 0,
};

interface NexusContextValue {
  // Navigation
  activeApp: AppId;
  history: AppId[];
  recentApps: AppId[];
  navigate: (appId: AppId) => void;
  goBack: () => void;
  goHome: () => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;

  // Settings & Profile
  settings: NexusSettings;
  updateSettings: (patch: Partial<NexusSettings>) => void;
  resetSettings: () => void;
  profile: NexusProfile;
  updateProfile: (patch: Partial<NexusProfile>) => void;
  activeWallpaperUrl: string;

  // Clock / Timers / Alarms (global so they fire across apps)
  now: Date;
  alarms: AlarmItem[];
  setAlarms: React.Dispatch<React.SetStateAction<AlarmItem[]>>;
  ringingAlarm: AlarmItem | null;
  dismissRingingAlarm: () => void;
  timerDurationSec: number;
  timerRemainingSec: number;
  timerRunning: boolean;
  startTimer: (seconds: number) => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  resetTimer: () => void;

  // Usage & Achievements
  stats: UsageStats;
  bumpStat: (key: keyof Omit<UsageStats, 'appOpens'>, delta?: number) => void;
  highScores: HighScores;
  updateHighScore: (key: keyof HighScores, value: number, lowerIsBetter?: boolean) => void;
  hasVaultPin: boolean;
  refreshVaultPinState: () => void;

  // Persistent Audio Engine
  tracks: AudioTrackMeta[];
  setTracks: React.Dispatch<React.SetStateAction<AudioTrackMeta[]>>;
  currentTrackId: string | null;
  isPlaying: boolean;
  playbackTime: number;
  playbackDuration: number;
  volume: number;
  shuffle: boolean;
  repeatMode: 'off' | 'all' | 'one';
  playTrack: (trackId: string) => void;
  togglePlayPause: () => void;
  playNext: () => void;
  playPrev: () => void;
  seekTo: (sec: number) => void;
  setVolume: (v: number) => void;
  setShuffle: React.Dispatch<React.SetStateAction<boolean>>;
  cycleRepeat: () => void;

  // Notifications & Audio FX
  toasts: ToastMessage[];
  notify: (message: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
  sfx: (kind?: 'tap' | 'chime' | 'alarm' | 'success' | 'error') => void;
}

const NexusContext = createContext<NexusContextValue | null>(null);

export const NexusProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeApp, setActiveApp] = useState<AppId>('home');
  const [history, setHistory] = useState<AppId[]>(['home']);
  const [recentApps, setRecentApps] = useState<AppId[]>(() => loadLocal('nexus_recent_apps', []));
  const [searchOpen, setSearchOpen] = useState(false);

  const [settings, setSettings] = useState<NexusSettings>(() => loadLocal('nexus_settings', DEFAULT_SETTINGS));
  const [profile, setProfile] = useState<NexusProfile>(() => loadLocal('nexus_profile', DEFAULT_PROFILE));
  const [stats, setStats] = useState<UsageStats>(() => loadLocal('nexus_stats', DEFAULT_STATS));
  const [highScores, setHighScores] = useState<HighScores>(() => loadLocal('nexus_high_scores', DEFAULT_HIGH_SCORES));
  const [hasVaultPin, setHasVaultPin] = useState(() => !!localStorage.getItem('nexus_vault_pin_meta'));

  const [alarms, setAlarms] = useState<AlarmItem[]>(() =>
    loadLocal('nexus_alarms', [
      { id: 'al-1', time: '07:30', label: 'השכמת בוקר', enabled: false },
    ])
  );
  const [ringingAlarm, setRingingAlarm] = useState<AlarmItem | null>(null);

  const [now, setNow] = useState<Date>(() => new Date());
  const [timerDurationSec, setTimerDurationSec] = useState(300);
  const [timerRemainingSec, setTimerRemainingSec] = useState(300);
  const [timerRunning, setTimerRunning] = useState(false);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Audio player state
  const [tracks, setTracks] = useState<AudioTrackMeta[]>(() =>
    loadLocal('nexus_tracks', INITIAL_SYNTH_TRACKS)
  );
  const [currentTrackId, setCurrentTrackId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackTime, setPlaybackTime] = useState(0);
  const [playbackDuration, setPlaybackDuration] = useState(0);
  const [volume, setVolumeState] = useState<number>(() => loadLocal('nexus_volume', 0.7));
  const [shuffle, setShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<'off' | 'all' | 'one'>('all');

  const htmlAudioRef = useRef<HTMLAudioElement | null>(null);
  const currentObjectUrlRef = useRef<string | null>(null);
  const synthNodeRef = useRef<{
    ctx: AudioContext;
    gain: GainNode;
    oscillators: OscillatorNode[];
    lfo?: OscillatorNode;
  } | null>(null);
  const synthTimerRef = useRef<number | null>(null);

  const notify = useCallback((message: string, tone: ToastMessage['tone'] = 'info') => {
    const id = makeId('toast');
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const sfx = useCallback(
    (kind: 'tap' | 'chime' | 'alarm' | 'success' | 'error' = 'tap') => {
      playTone(kind, settings.soundsEnabled);
    },
    [settings.soundsEnabled]
  );

  // Persist core slices
  useEffect(() => {
    saveLocal('nexus_settings', settings);
    document.documentElement.setAttribute('data-accent', settings.accent);
    const scale = settings.fontScale === 'small' ? '0.92' : settings.fontScale === 'large' ? '1.12' : '1';
    document.documentElement.style.setProperty('--nexus-font-scale', scale);
  }, [settings]);

  useEffect(() => {
    saveLocal('nexus_profile', profile);
  }, [profile]);

  useEffect(() => {
    saveLocal('nexus_recent_apps', recentApps);
  }, [recentApps]);

  useEffect(() => {
    saveLocal('nexus_stats', stats);
  }, [stats]);

  useEffect(() => {
    saveLocal('nexus_high_scores', highScores);
  }, [highScores]);

  useEffect(() => {
    saveLocal('nexus_alarms', alarms);
  }, [alarms]);

  useEffect(() => {
    saveLocal('nexus_tracks', tracks);
  }, [tracks]);

  useEffect(() => {
    saveLocal('nexus_volume', volume);
    if (htmlAudioRef.current) {
      htmlAudioRef.current.volume = volume;
    }
    if (synthNodeRef.current) {
      synthNodeRef.current.gain.gain.setTargetAtTime(volume * 0.14, synthNodeRef.current.ctx.currentTime, 0.08);
    }
  }, [volume]);

  // Global clock tick & alarm check
  useEffect(() => {
    const id = window.setInterval(() => {
      const d = new Date();
      setNow(d);
      const hhmm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      if (d.getSeconds() === 0) {
        setAlarms((prev) => {
          let changed = false;
          const next = prev.map((al) => {
            if (al.enabled && al.time === hhmm && al.lastTriggeredDate !== dateStr) {
              changed = true;
              setRingingAlarm(al);
              playTone('alarm', true);
              return { ...al, lastTriggeredDate: dateStr };
            }
            return al;
          });
          return changed ? next : prev;
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Global countdown timer
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerRemainingSec((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          playTone('alarm', true);
          notify('הטיימר הסתיים!', 'success');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, notify]);

  const stopSynth = useCallback(() => {
    if (synthTimerRef.current) {
      window.clearInterval(synthTimerRef.current);
      synthTimerRef.current = null;
    }
    if (synthNodeRef.current) {
      const { oscillators, lfo, ctx } = synthNodeRef.current;
      oscillators.forEach((o) => {
        try {
          o.stop();
          o.disconnect();
        } catch {
          // ignore
        }
      });
      if (lfo) {
        try {
          lfo.stop();
          lfo.disconnect();
        } catch {
          // ignore
        }
      }
      ctx.close().catch(() => undefined);
      synthNodeRef.current = null;
    }
  }, []);

  const stopHtmlAudio = useCallback(() => {
    if (htmlAudioRef.current) {
      htmlAudioRef.current.pause();
    }
  }, []);

  // Track navigation helpers
  const tracksRef = useRef(tracks);
  tracksRef.current = tracks;
  const currentTrackIdRef = useRef(currentTrackId);
  currentTrackIdRef.current = currentTrackId;
  const shuffleRef = useRef(shuffle);
  shuffleRef.current = shuffle;
  const repeatRef = useRef(repeatMode);
  repeatRef.current = repeatMode;
  const playTrackRef = useRef<(id: string) => void>(() => undefined);

  const startSynthPreset = useCallback(
    (track: AudioTrackMeta, startFromSec = 0) => {
      stopSynth();
      stopHtmlAudio();
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const masterGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = track.synthPreset === 'pulse' ? 680 : 480;
      masterGain.gain.value = Math.max(0.0001, volume * 0.14);
      filter.connect(masterGain);
      masterGain.connect(ctx.destination);

      const chordFreqs =
        track.synthPreset === 'obsidian'
          ? [110, 164.81, 220, 261.63]
          : track.synthPreset === 'midnight'
          ? [98, 146.83, 196, 233.08]
          : [130.81, 196, 246.94, 293.66];

      const oscillators = chordFreqs.map((freq, idx) => {
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.value = freq;
        oscGain.gain.value = idx === 0 ? 0.35 : 0.18;
        osc.connect(oscGain);
        oscGain.connect(filter);
        osc.start();
        return osc;
      });

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = track.synthPreset === 'pulse' ? 0.45 : 0.14;
      lfoGain.gain.value = 140;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();

      synthNodeRef.current = { ctx, gain: masterGain, oscillators, lfo };
      setPlaybackDuration(track.durationSec);
      setPlaybackTime(startFromSec);

      let elapsed = startFromSec;
      synthTimerRef.current = window.setInterval(() => {
        elapsed += 0.5;
        if (elapsed >= track.durationSec) {
          stopSynth();
          if (repeatRef.current === 'one') {
            startSynthPreset(track, 0);
          } else {
            const list = tracksRef.current;
            if (list.length === 0) {
              setIsPlaying(false);
              return;
            }
            const idx = list.findIndex((t) => t.id === track.id);
            const nextIdx = shuffleRef.current
              ? Math.floor(Math.random() * list.length)
              : idx + 1 < list.length
              ? idx + 1
              : repeatRef.current === 'all'
              ? 0
              : -1;
            if (nextIdx >= 0) {
              playTrackRef.current(list[nextIdx].id);
            } else {
              setIsPlaying(false);
              setPlaybackTime(0);
            }
          }
        } else {
          setPlaybackTime(elapsed);
        }
      }, 500);
    },
    [stopHtmlAudio, stopSynth, volume]
  );

  const playNext = useCallback(() => {
    const list = tracksRef.current;
    if (!list.length) return;
    const idx = list.findIndex((t) => t.id === currentTrackIdRef.current);
    const nextIdx = shuffleRef.current
      ? Math.floor(Math.random() * list.length)
      : (idx + 1) % list.length;
    playTrackRef.current(list[nextIdx].id);
  }, []);

  const playPrev = useCallback(() => {
    const list = tracksRef.current;
    if (!list.length) return;
    const idx = list.findIndex((t) => t.id === currentTrackIdRef.current);
    const prevIdx = idx <= 0 ? list.length - 1 : idx - 1;
    playTrackRef.current(list[prevIdx].id);
  }, []);

  const playTrack = useCallback(
    async (trackId: string) => {
      const track = tracksRef.current.find((t) => t.id === trackId);
      if (!track) return;
      stopSynth();
      stopHtmlAudio();
      if (currentObjectUrlRef.current) {
        URL.revokeObjectURL(currentObjectUrlRef.current);
        currentObjectUrlRef.current = null;
      }

      setCurrentTrackId(track.id);
      setIsPlaying(true);

      if (track.source === 'synth') {
        startSynthPreset(track, 0);
        return;
      }

      const blob = await getMediaBlob(`audio_${track.id}`);
      if (!blob) {
        setIsPlaying(false);
        notify('קובץ השמע לא נמצא באחסון המקומי.', 'error');
        return;
      }
      const url = URL.createObjectURL(blob);
      currentObjectUrlRef.current = url;
      if (!htmlAudioRef.current) {
        const audio = new Audio();
        audio.ontimeupdate = () => setPlaybackTime(audio.currentTime || 0);
        audio.onloadedmetadata = () => setPlaybackDuration(audio.duration || track.durationSec || 0);
        audio.onended = () => {
          if (repeatRef.current === 'one') {
            audio.currentTime = 0;
            audio.play().catch(() => undefined);
          } else {
            const list = tracksRef.current;
            const idx = list.findIndex((t) => t.id === currentTrackIdRef.current);
            if (repeatRef.current === 'off' && idx === list.length - 1 && !shuffleRef.current) {
              setIsPlaying(false);
            } else {
              playNext();
            }
          }
        };
        htmlAudioRef.current = audio;
      }
      htmlAudioRef.current.src = url;
      htmlAudioRef.current.volume = volume;
      setPlaybackDuration(track.durationSec);
      setPlaybackTime(0);
      htmlAudioRef.current.play().catch(() => {
        setIsPlaying(false);
        notify('הדפדפן חסם השמעה אוטומטית — לחץ שוב על ניגון.', 'info');
      });
    },
    [notify, playNext, startSynthPreset, stopHtmlAudio, stopSynth, volume]
  );

  playTrackRef.current = playTrack;

  const togglePlayPause = useCallback(() => {
    const track = tracksRef.current.find((t) => t.id === currentTrackIdRef.current);
    if (!track) {
      if (tracksRef.current.length > 0) {
        playTrack(tracksRef.current[0].id);
      }
      return;
    }
    if (isPlaying) {
      if (track.source === 'synth') {
        stopSynth();
      } else {
        stopHtmlAudio();
      }
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      if (track.source === 'synth') {
        startSynthPreset(track, playbackTime);
      } else if (htmlAudioRef.current && htmlAudioRef.current.src) {
        htmlAudioRef.current.play().catch(() => setIsPlaying(false));
      } else {
        playTrack(track.id);
      }
    }
  }, [isPlaying, playTrack, playbackTime, startSynthPreset, stopHtmlAudio, stopSynth]);

  const seekTo = useCallback(
    (sec: number) => {
      const clamped = Math.max(0, Math.min(playbackDuration || sec, sec));
      setPlaybackTime(clamped);
      const track = tracksRef.current.find((t) => t.id === currentTrackIdRef.current);
      if (!track) return;
      if (track.source === 'synth' && isPlaying) {
        startSynthPreset(track, clamped);
      } else if (htmlAudioRef.current && htmlAudioRef.current.src) {
        htmlAudioRef.current.currentTime = clamped;
      }
    },
    [isPlaying, playbackDuration, startSynthPreset]
  );

  const setVolume = useCallback((v: number) => {
    setVolumeState(Math.max(0, Math.min(1, v)));
  }, []);

  const cycleRepeat = useCallback(() => {
    setRepeatMode((prev) => (prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off'));
  }, []);

  useEffect(() => {
    return () => {
      stopSynth();
      stopHtmlAudio();
      if (currentObjectUrlRef.current) {
        URL.revokeObjectURL(currentObjectUrlRef.current);
      }
    };
  }, [stopHtmlAudio, stopSynth]);

  // Navigation
  const navigate = useCallback(
    (appId: AppId) => {
      setActiveApp(appId);
      setHistory((prev) => (prev[prev.length - 1] === appId ? prev : [...prev.slice(-14), appId]));
      if (appId !== 'home') {
        setRecentApps((prev) => [appId, ...prev.filter((id) => id !== appId)].slice(0, 6));
        setStats((prev) => ({
          ...prev,
          appOpens: {
            ...prev.appOpens,
            [appId]: (prev.appOpens[appId] || 0) + 1,
          },
        }));
      }
      sfx('tap');
    },
    [sfx]
  );

  const goBack = useCallback(() => {
    setHistory((prev) => {
      if (prev.length <= 1) {
        setActiveApp('home');
        return ['home'];
      }
      const next = prev.slice(0, -1);
      setActiveApp(next[next.length - 1]);
      return next;
    });
    sfx('tap');
  }, [sfx]);

  const goHome = useCallback(() => {
    setActiveApp('home');
    setHistory(['home']);
    sfx('tap');
  }, [sfx]);

  const updateSettings = useCallback((patch: Partial<NexusSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch, lastUpdated: new Date().toISOString() }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings({ ...DEFAULT_SETTINGS, lastUpdated: new Date().toISOString() });
    notify('ההגדרות אופסו לברירת המחדל.', 'success');
  }, [notify]);

  const updateProfile = useCallback((patch: Partial<NexusProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  }, []);

  const bumpStat = useCallback((key: keyof Omit<UsageStats, 'appOpens'>, delta = 1) => {
    setStats((prev) => ({ ...prev, [key]: (prev[key] || 0) + delta }));
  }, []);

  const updateHighScore = useCallback((key: keyof HighScores, value: number, lowerIsBetter = false) => {
    setHighScores((prev) => {
      const current = prev[key];
      const shouldUpdate = lowerIsBetter ? current === 0 || value < current : value > current;
      if (!shouldUpdate) return prev;
      return { ...prev, [key]: value };
    });
  }, []);

  const refreshVaultPinState = useCallback(() => {
    setHasVaultPin(!!localStorage.getItem('nexus_vault_pin_meta'));
  }, []);

  const startTimer = useCallback((seconds: number) => {
    const safe = Math.max(1, Math.floor(seconds));
    setTimerDurationSec(safe);
    setTimerRemainingSec(safe);
    setTimerRunning(true);
  }, []);

  const pauseTimer = useCallback(() => setTimerRunning(false), []);
  const resumeTimer = useCallback(() => {
    if (timerRemainingSec > 0) setTimerRunning(true);
  }, [timerRemainingSec]);
  const resetTimer = useCallback(() => {
    setTimerRunning(false);
    setTimerRemainingSec(timerDurationSec);
  }, [timerDurationSec]);

  const activeWallpaperUrl = useMemo(() => {
    if (settings.wallpaperCustomUrl) return settings.wallpaperCustomUrl;
    return PRESET_WALLPAPERS.find((w) => w.id === settings.wallpaperId)?.imageUrl || PRESET_WALLPAPERS[0].imageUrl;
  }, [settings.wallpaperCustomUrl, settings.wallpaperId]);

  const value: NexusContextValue = {
    activeApp,
    history,
    recentApps,
    navigate,
    goBack,
    goHome,
    searchOpen,
    setSearchOpen,
    settings,
    updateSettings,
    resetSettings,
    profile,
    updateProfile,
    activeWallpaperUrl,
    now,
    alarms,
    setAlarms,
    ringingAlarm,
    dismissRingingAlarm: () => setRingingAlarm(null),
    timerDurationSec,
    timerRemainingSec,
    timerRunning,
    startTimer,
    pauseTimer,
    resumeTimer,
    resetTimer,
    stats,
    bumpStat,
    highScores,
    updateHighScore,
    hasVaultPin,
    refreshVaultPinState,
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
    toasts,
    notify,
    dismissToast,
    sfx,
  };

  return <NexusContext.Provider value={value}>{children}</NexusContext.Provider>;
};

export function useNexus(): NexusContextValue {
  const ctx = useContext(NexusContext);
  if (!ctx) throw new Error('useNexus must be used inside NexusProvider');
  return ctx;
}
