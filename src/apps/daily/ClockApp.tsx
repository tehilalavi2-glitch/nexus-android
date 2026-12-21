import React, { useEffect, useMemo, useState } from 'react';
import { Maximize2, Minimize2, Pause, Play, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { PRESET_WORLD_CLOCKS } from '../../data/appCatalog';
import { useNexus } from '../../hooks/useNexusStore';
import { formatDuration, makeId } from '../../utils/storage';

type ClockTab = 'clock' | 'alarm' | 'timer' | 'stopwatch' | 'world';

export const ClockApp: React.FC = () => {
  const {
    now,
    alarms,
    setAlarms,
    timerDurationSec,
    timerRemainingSec,
    timerRunning,
    startTimer,
    pauseTimer,
    resumeTimer,
    resetTimer,
    notify,
    sfx,
  } = useNexus();

  const [tab, setTab] = useState<ClockTab>('clock');
  const [analog, setAnalog] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  // Alarm form
  const [alarmTime, setAlarmTime] = useState('08:00');
  const [alarmLabel, setAlarmLabel] = useState('');

  // Timer setup inputs
  const [timerMin, setTimerMin] = useState(5);
  const [timerSec, setTimerSec] = useState(0);

  // Stopwatch state
  const [swRunning, setSwRunning] = useState(false);
  const [swElapsedMs, setSwElapsedMs] = useState(0);
  const [swLaps, setSwLaps] = useState<number[]>([]);

  useEffect(() => {
    if (!swRunning) return;
    const startRef = Date.now() - swElapsedMs;
    const id = window.setInterval(() => {
      setSwElapsedMs(Date.now() - startRef);
    }, 50);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [swRunning]);

  const timeMain = useMemo(() => {
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
  }, [now]);

  const dateStr = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('he-IL', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(now);
    } catch {
      return now.toDateString();
    }
  }, [now]);

  const secDeg = now.getSeconds() * 6;
  const minDeg = now.getMinutes() * 6 + now.getSeconds() * 0.1;
  const hourDeg = (now.getHours() % 12) * 30 + now.getMinutes() * 0.5;

  const addAlarm = () => {
    if (!alarmTime) return;
    setAlarms((prev) => [
      ...prev,
      { id: makeId('al'), time: alarmTime, label: alarmLabel.trim() || 'התראה', enabled: true },
    ]);
    setAlarmLabel('');
    sfx('success');
    notify(`שעון מעורר נקבע ל-${alarmTime}`, 'success');
  };

  const toggleAlarm = (id: string) => {
    setAlarms((prev) => prev.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a)));
    sfx('tap');
  };

  const deleteAlarm = (id: string) => {
    setAlarms((prev) => prev.filter((a) => a.id !== id));
    notify('השעון המעורר הוסר.', 'info');
  };

  const handleStartCustomTimer = () => {
    const total = Math.max(1, timerMin * 60 + timerSec);
    startTimer(total);
    sfx('success');
  };

  const formatSw = (ms: number) => {
    const mins = Math.floor(ms / 60000);
    const secs = Math.floor((ms % 60000) / 1000);
    const cs = Math.floor((ms % 1000) / 10);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
  };

  if (fullscreen) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#040608] p-6" dir="ltr">
        <button
          onClick={() => setFullscreen(false)}
          aria-label="יציאה ממסך מלא"
          className="fixed left-5 top-5 flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.14] text-[#C8D3DC] hover:text-white"
        >
          <Minimize2 className="h-5 w-5" />
        </button>
        <div className="font-mono-num text-[clamp(3.25rem,14vw,9rem)] font-semibold tracking-tight text-[#EEF2F5]">
          {timeMain}
        </div>
        <p className="mt-3 text-base text-[#93A4B4]" dir="rtl">
          {dateStr}
        </p>
      </div>
    );
  }

  const tabs: { id: ClockTab; label: string }[] = [
    { id: 'clock', label: 'שעון' },
    { id: 'alarm', label: 'מעורר' },
    { id: 'timer', label: 'טיימר' },
    { id: 'stopwatch', label: 'סטופר' },
    { id: 'world', label: 'שעון עולמי' },
  ];

  const timerPct = timerDurationSec > 0 ? (timerRemainingSec / timerDurationSec) * 100 : 0;

  return (
    <div className="nexus-view-enter mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
      {/* Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`h-10 shrink-0 rounded-xl px-4 text-xs font-medium whitespace-nowrap transition-colors ${
              tab === t.id
                ? 'nexus-accent-bg font-semibold'
                : 'border border-white/[0.08] bg-white/[0.02] text-[#C8D3DC] hover:border-white/20'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* CLOCK */}
      {tab === 'clock' && (
        <div className="nexus-surface rounded-3xl p-6 text-center sm:p-10">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex gap-1 rounded-xl border border-white/[0.08] p-1">
              <button
                onClick={() => setAnalog(false)}
                className={`h-8 rounded-lg px-3 text-xs font-medium ${!analog ? 'nexus-accent-bg' : 'text-[#93A4B4]'}`}
              >
                דיגיטלי
              </button>
              <button
                onClick={() => setAnalog(true)}
                className={`h-8 rounded-lg px-3 text-xs font-medium ${analog ? 'nexus-accent-bg' : 'text-[#93A4B4]'}`}
              >
                אנלוגי
              </button>
            </div>
            <button
              onClick={() => setFullscreen(true)}
              className="flex h-9 items-center gap-2 rounded-xl border border-white/[0.1] px-3 text-xs text-[#C8D3DC] hover:border-white/25"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span>מסך מלא</span>
            </button>
          </div>

          {!analog ? (
            <div className="py-10">
              <div className="font-mono-num text-5xl font-semibold tracking-tight text-[#EEF2F5] sm:text-7xl" dir="ltr">
                {timeMain}
              </div>
              <p className="mt-3 text-sm text-[#93A4B4]">{dateStr}</p>
            </div>
          ) : (
            <div className="flex flex-col items-center py-6">
              <svg viewBox="0 0 220 220" className="h-60 w-60">
                <circle cx="110" cy="110" r="102" fill="#080C10" stroke="rgba(200,211,220,0.22)" strokeWidth="2" />
                {Array.from({ length: 12 }).map((_, i) => {
                  const angle = (i * 30 * Math.PI) / 180;
                  const x1 = 110 + Math.sin(angle) * 86;
                  const y1 = 110 - Math.cos(angle) * 86;
                  const x2 = 110 + Math.sin(angle) * 95;
                  const y2 = 110 - Math.cos(angle) * 95;
                  return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#93A4B4" strokeWidth={i % 3 === 0 ? 3 : 1.5} />;
                })}
                <line
                  x1="110" y1="110" x2="110" y2="58"
                  stroke="#EEF2F5" strokeWidth="5" strokeLinecap="round"
                  transform={`rotate(${hourDeg} 110 110)`}
                />
                <line
                  x1="110" y1="110" x2="110" y2="38"
                  stroke="#C8D3DC" strokeWidth="3.5" strokeLinecap="round"
                  transform={`rotate(${minDeg} 110 110)`}
                />
                <line
                  x1="110" y1="122" x2="110" y2="28"
                  stroke="var(--nexus-accent)" strokeWidth="2" strokeLinecap="round"
                  transform={`rotate(${secDeg} 110 110)`}
                />
                <circle cx="110" cy="110" r="4.5" fill="var(--nexus-accent)" />
              </svg>
              <p className="mt-4 text-sm text-[#93A4B4]">{dateStr}</p>
            </div>
          )}
        </div>
      )}

      {/* ALARM */}
      {tab === 'alarm' && (
        <div className="space-y-4">
          <div className="nexus-surface flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label className="mb-1.5 block text-xs text-[#93A4B4]">שעה</label>
              <input
                type="time"
                value={alarmTime}
                onChange={(e) => setAlarmTime(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#080C10] px-3 font-mono-num text-sm text-[#EEF2F5] outline-none focus:border-white/30"
              />
            </div>
            <div className="flex-[2]">
              <label className="mb-1.5 block text-xs text-[#93A4B4]">תיאור</label>
              <input
                type="text"
                value={alarmLabel}
                onChange={(e) => setAlarmLabel(e.target.value)}
                placeholder="לדוגמה: תרגול בוקר"
                className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#080C10] px-3 text-sm text-[#EEF2F5] placeholder-[#6E7F91] outline-none focus:border-white/30"
              />
            </div>
            <button
              onClick={addAlarm}
              className="nexus-accent-bg flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold"
            >
              <Plus className="h-4 w-4" />
              <span>הוסף</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {alarms.map((al) => (
              <div key={al.id} className="nexus-surface flex items-center justify-between gap-4 rounded-2xl px-5 py-4">
                <div>
                  <div className="font-mono-num text-2xl font-semibold text-[#EEF2F5]">{al.time}</div>
                  <div className="text-xs text-[#93A4B4]">{al.label}</div>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => toggleAlarm(al.id)}
                    aria-label={al.enabled ? 'כבה שעון מעורר' : 'הפעל שעון מעורר'}
                    className={`h-8 w-14 rounded-full border p-1 transition-colors ${
                      al.enabled ? 'border-transparent nexus-accent-bg' : 'border-white/[0.16] bg-white/[0.04]'
                    }`}
                  >
                    <div
                      className={`h-6 w-6 rounded-full transition-transform ${
                        al.enabled ? 'translate-x-[-24px] bg-[#05080B]' : 'translate-x-0 bg-[#93A4B4]'
                      }`}
                    />
                  </button>
                  <button
                    onClick={() => deleteAlarm(al.id)}
                    aria-label="מחק שעון מעורר"
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-[#93A4B4] hover:bg-rose-500/15 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-[#93A4B4]">
            התזכורות פעילות כל עוד האפליקציה פתוחה. באפליקציית ה-Android הנייטיבית נעשה שימוש ב-AlarmManager למצב רקע מלא.
          </p>
        </div>
      )}

      {/* TIMER */}
      {tab === 'timer' && (
        <div className="nexus-surface rounded-3xl p-6 text-center sm:p-10">
          <div className="mx-auto max-w-xs">
            <div className="font-mono-num text-5xl font-semibold text-[#EEF2F5] sm:text-6xl" dir="ltr">
              {formatDuration(timerRemainingSec)}
            </div>
            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
              <div className="h-full transition-all" style={{ width: `${timerPct}%`, backgroundColor: 'var(--nexus-accent)' }} />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            {[1, 5, 10, 25].map((m) => (
              <button
                key={m}
                onClick={() => {
                  setTimerMin(m);
                  setTimerSec(0);
                  startTimer(m * 60);
                }}
                className="h-9 rounded-xl border border-white/[0.1] px-3.5 text-xs text-[#C8D3DC] hover:border-white/25"
              >
                {m} דקות
              </button>
            ))}
          </div>

          <div className="mx-auto mt-6 flex max-w-xs items-center gap-3">
            <div className="flex-1">
              <label className="mb-1 block text-xs text-[#93A4B4]">דקות</label>
              <input
                type="number"
                min={0}
                max={180}
                value={timerMin}
                onChange={(e) => setTimerMin(Math.max(0, Number(e.target.value) || 0))}
                className="h-10 w-full rounded-xl border border-white/[0.12] bg-[#080C10] text-center font-mono-num text-sm text-[#EEF2F5]"
              />
            </div>
            <div className="flex-1">
              <label className="mb-1 block text-xs text-[#93A4B4]">שניות</label>
              <input
                type="number"
                min={0}
                max={59}
                value={timerSec}
                onChange={(e) => setTimerSec(Math.min(59, Math.max(0, Number(e.target.value) || 0)))}
                className="h-10 w-full rounded-xl border border-white/[0.12] bg-[#080C10] text-center font-mono-num text-sm text-[#EEF2F5]"
              />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-center gap-3">
            {!timerRunning ? (
              <button
                onClick={timerRemainingSec > 0 && timerRemainingSec < timerDurationSec ? resumeTimer : handleStartCustomTimer}
                className="nexus-accent-bg flex h-11 items-center gap-2 rounded-xl px-6 text-sm font-semibold"
              >
                <Play className="h-4 w-4" />
                <span>{timerRemainingSec > 0 && timerRemainingSec < timerDurationSec ? 'המשך' : 'התחל טיימר'}</span>
              </button>
            ) : (
              <button
                onClick={pauseTimer}
                className="flex h-11 items-center gap-2 rounded-xl border border-white/20 px-6 text-sm font-semibold text-[#EEF2F5]"
              >
                <Pause className="h-4 w-4" />
                <span>השהה</span>
              </button>
            )}
            <button
              onClick={resetTimer}
              className="flex h-11 items-center gap-2 rounded-xl border border-white/[0.12] px-4 text-sm text-[#C8D3DC] hover:bg-white/[0.06]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>איפוס</span>
            </button>
          </div>
        </div>
      )}

      {/* STOPWATCH */}
      {tab === 'stopwatch' && (
        <div className="nexus-surface space-y-6 rounded-3xl p-6 text-center sm:p-10">
          <div className="font-mono-num text-5xl font-semibold text-[#EEF2F5] sm:text-6xl" dir="ltr">
            {formatSw(swElapsedMs)}
          </div>
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => setSwRunning((v) => !v)}
              className="nexus-accent-bg flex h-11 items-center gap-2 rounded-xl px-6 text-sm font-semibold"
            >
              {swRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span>{swRunning ? 'עצור' : 'התחל'}</span>
            </button>
            <button
              onClick={() => {
                if (swElapsedMs > 0) setSwLaps((prev) => [swElapsedMs, ...prev]);
              }}
              disabled={swElapsedMs === 0}
              className="h-11 rounded-xl border border-white/[0.12] px-4 text-sm text-[#C8D3DC] disabled:opacity-40"
            >
              הקפה
            </button>
            <button
              onClick={() => {
                setSwRunning(false);
                setSwElapsedMs(0);
                setSwLaps([]);
              }}
              className="flex h-11 items-center gap-2 rounded-xl border border-white/[0.12] px-4 text-sm text-[#C8D3DC]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>איפוס</span>
            </button>
          </div>

          {swLaps.length > 0 && (
            <div className="mx-auto max-w-sm divide-y divide-white/[0.06] border-t border-white/[0.08] pt-3 text-right">
              {swLaps.map((lap, idx) => (
                <div key={idx} className="flex items-center justify-between py-2 text-sm">
                  <span className="text-[#93A4B4]">הקפה {swLaps.length - idx}</span>
                  <span className="font-mono-num text-[#EEF2F5]" dir="ltr">{formatSw(lap)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* WORLD CLOCK */}
      {tab === 'world' && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {PRESET_WORLD_CLOCKS.map((wc) => {
            let localStr = '--:--';
            let dayStr = '';
            try {
              localStr = new Intl.DateTimeFormat('en-GB', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                timeZone: wc.zone,
              }).format(now);
              dayStr = new Intl.DateTimeFormat('he-IL', {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
                timeZone: wc.zone,
              }).format(now);
            } catch {
              // ignore
            }
            return (
              <div key={wc.zone} className="nexus-surface flex items-center justify-between rounded-2xl p-5">
                <div>
                  <div className="text-base font-semibold text-[#EEF2F5]">{wc.city}</div>
                  <div className="mt-0.5 text-xs text-[#93A4B4]">{dayStr} · {wc.zone}</div>
                </div>
                <div className="font-mono-num text-2xl font-semibold text-[#EEF2F5]" dir="ltr">
                  {localStr}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
