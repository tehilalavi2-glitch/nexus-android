import React, { useEffect, useRef, useState } from 'react';
import { Edit2, Mic, Pause, Play, Square, Trash2 } from 'lucide-react';
import { EmptyState } from '../../components/ui/CommonStates';
import { useNexus } from '../../hooks/useNexusStore';
import { VoiceRecordingMeta } from '../../types/nexus';
import {
  deleteMediaBlob,
  formatBytes,
  formatDuration,
  getMediaBlob,
  loadLocal,
  makeId,
  putMediaBlob,
  saveLocal,
} from '../../utils/storage';

export const VoiceRecorderApp: React.FC = () => {
  const { notify, bumpStat, sfx } = useNexus();
  const [recordings, setRecordings] = useState<VoiceRecordingMeta[]>(() => loadLocal('nexus_recordings', []));
  const [status, setStatus] = useState<'idle' | 'recording' | 'paused'>('idle');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');
  const [permissionError, setPermissionError] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const elapsedRef = useRef(0);

  useEffect(() => {
    saveLocal('nexus_recordings', recordings);
  }, [recordings]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      audioRef.current?.pause();
    };
  }, []);

  const startTimer = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      elapsedRef.current += 1;
      setElapsedSec(elapsedRef.current);
    }, 1000);
  };

  const stopTimer = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const startRecording = async () => {
    setPermissionError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setPermissionError('הדפדפן או המכשיר אינם תומכים בהקלטת שמע.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        const mime = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mime });
        stream.getTracks().forEach((t) => t.stop());
        if (blob.size === 0) return;
        const id = makeId('rec');
        await putMediaBlob(`rec_${id}`, blob);
        const meta: VoiceRecordingMeta = {
          id,
          name: `הקלטה ${new Date().toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })}`,
          durationSec: Math.max(1, elapsedRef.current),
          sizeBytes: blob.size,
          mimeType: mime,
          createdAt: new Date().toISOString(),
        };
        setRecordings((prev) => [meta, ...prev]);
        elapsedRef.current = 0;
        setElapsedSec(0);
        bumpStat('totalRecordingsSaved', 1);
        sfx('success');
        notify('ההקלטה נשמרה באחסון המקומי.', 'success');
      };

      elapsedRef.current = 0;
      setElapsedSec(0);
      recorder.start();
      setStatus('recording');
      startTimer();
    } catch {
      setPermissionError('הגישה למיקרופון נדחתה או שאינה זמינה. אפשר הרשאת מיקרופון ונסה שוב.');
      sfx('error');
    }
  };

  const pauseResume = () => {
    const r = recorderRef.current;
    if (!r) return;
    if (status === 'recording') {
      r.pause();
      stopTimer();
      setStatus('paused');
    } else if (status === 'paused') {
      r.resume();
      startTimer();
      setStatus('recording');
    }
  };

  const stopRecording = () => {
    stopTimer();
    recorderRef.current?.stop();
    setStatus('idle');
  };

  const playRecording = async (rec: VoiceRecordingMeta) => {
    if (playingId === rec.id) {
      audioRef.current?.pause();
      setPlayingId(null);
      return;
    }
    const blob = await getMediaBlob(`rec_${rec.id}`);
    if (!blob) {
      notify('קובץ ההקלטה לא נמצא.', 'error');
      return;
    }
    if (audioRef.current) audioRef.current.pause();
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    audioRef.current = audio;
    audio.onended = () => {
      setPlayingId(null);
      URL.revokeObjectURL(url);
    };
    setPlayingId(rec.id);
    audio.play().catch(() => setPlayingId(null));
  };

  const deleteRecording = async (id: string) => {
    if (playingId === id) {
      audioRef.current?.pause();
      setPlayingId(null);
    }
    await deleteMediaBlob(`rec_${id}`);
    setRecordings((prev) => prev.filter((r) => r.id !== id));
    notify('ההקלטה נמחקה.', 'info');
  };

  const commitRename = (id: string) => {
    if (renameText.trim()) {
      setRecordings((prev) => prev.map((r) => (r.id === id ? { ...r, name: renameText.trim() } : r)));
    }
    setRenamingId(null);
  };

  return (
    <div className="nexus-view-enter mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
      {/* Recorder Panel */}
      <div className="nexus-surface rounded-3xl p-6 text-center sm:p-10">
        <div className={`mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full border ${
          status === 'recording' ? 'border-rose-400 bg-rose-500/15 text-rose-300' : 'border-white/[0.12] bg-white/[0.03] nexus-accent-text'
        }`}>
          <Mic className="h-9 w-9" />
        </div>

        <div className="font-mono-num text-5xl font-semibold text-[#EEF2F5]" dir="ltr">
          {formatDuration(elapsedSec)}
        </div>
        <p className="mt-2 text-xs text-[#93A4B4]">
          {status === 'recording' ? 'מקליט שמע מקומית...' : status === 'paused' ? 'ההקלטה מושהית' : 'מוכן להקלטה מקומית'}
        </p>

        {permissionError && (
          <div className="mx-auto mt-4 max-w-md rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
            {permissionError}
          </div>
        )}

        <div className="mt-6 flex items-center justify-center gap-3">
          {status === 'idle' ? (
            <button
              onClick={startRecording}
              className="nexus-accent-bg flex h-12 items-center gap-2 rounded-2xl px-7 text-sm font-semibold"
            >
              <Mic className="h-4 w-4" />
              <span>התחל הקלטה</span>
            </button>
          ) : (
            <>
              <button
                onClick={pauseResume}
                className="flex h-12 items-center gap-2 rounded-2xl border border-white/[0.14] px-5 text-sm font-medium text-[#EEF2F5]"
              >
                {status === 'recording' ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                <span>{status === 'recording' ? 'השהה' : 'המשך'}</span>
              </button>
              <button
                onClick={stopRecording}
                className="flex h-12 items-center gap-2 rounded-2xl bg-rose-600 px-6 text-sm font-semibold text-white hover:bg-rose-500"
              >
                <Square className="h-4 w-4" />
                <span>עצור ושמור</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Saved List */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-[#C8D3DC]">הקלטות שמורות ({recordings.length})</h2>
        {recordings.length === 0 ? (
          <EmptyState
            icon={Mic}
            title="אין הקלטות עדיין"
            description="לחץ על התחל הקלטה כדי ליצור את ההקלטה המקומית הראשונה שלך."
          />
        ) : (
          <div className="space-y-2.5">
            {recordings.map((rec) => (
              <div key={rec.id} className="nexus-surface flex items-center justify-between gap-3 rounded-2xl p-4">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <button
                    onClick={() => playRecording(rec)}
                    aria-label="השמע"
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      playingId === rec.id ? 'nexus-accent-bg' : 'border border-white/[0.1] bg-white/[0.04] text-[#EEF2F5]'
                    }`}
                  >
                    {playingId === rec.id ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </button>
                  <div className="min-w-0 flex-1">
                    {renamingId === rec.id ? (
                      <input
                        autoFocus
                        value={renameText}
                        onChange={(e) => setRenameText(e.target.value)}
                        onBlur={() => commitRename(rec.id)}
                        onKeyDown={(e) => e.key === 'Enter' && commitRename(rec.id)}
                        className="h-8 w-full rounded-lg border border-white/25 bg-[#080C10] px-2 text-sm text-[#EEF2F5]"
                      />
                    ) : (
                      <div className="truncate text-sm font-semibold text-[#EEF2F5]">{rec.name}</div>
                    )}
                    <div className="mt-0.5 text-xs text-[#93A4B4]">
                      <span className="font-mono-num">{formatDuration(rec.durationSec)}</span> · {formatBytes(rec.sizeBytes)} · {new Date(rec.createdAt).toLocaleDateString('he-IL')}
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    onClick={() => {
                      setRenamingId(rec.id);
                      setRenameText(rec.name);
                    }}
                    aria-label="שנה שם"
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-[#93A4B4] hover:bg-white/[0.06] hover:text-white"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => deleteRecording(rec.id)}
                    aria-label="מחק"
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-[#93A4B4] hover:bg-rose-500/15 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
