import React, { useEffect, useMemo, useState } from 'react';
import { Bell, CalendarDays, Check, ChevronLeft, ChevronRight, Flag, Plus, Trash2 } from 'lucide-react';
import { useNexus } from '../../hooks/useNexusStore';
import { CalendarEventItem } from '../../types/nexus';
import { getTodayIso, loadLocal, makeId, saveLocal } from '../../utils/storage';

const DAYS_HE = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];

function toIso(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export const CalendarApp: React.FC = () => {
  const { notify, sfx } = useNexus();
  const [events, setEvents] = useState<CalendarEventItem[]>(() => loadLocal('nexus_calendar', []));
  const [view, setView] = useState<'month' | 'week'>('month');
  const [cursor, setCursor] = useState(() => new Date());
  const [selectedIso, setSelectedIso] = useState(() => getTodayIso());

  const [title, setTitle] = useState('');
  const [time, setTime] = useState('10:00');
  const [kind, setKind] = useState<'event' | 'task'>('event');
  const [important, setImportant] = useState(false);
  const [reminder, setReminder] = useState(true);

  useEffect(() => {
    saveLocal('nexus_calendar', events);
  }, [events]);

  const monthLabel = useMemo(() => {
    return new Intl.DateTimeFormat('he-IL', { month: 'long', year: 'numeric' }).format(cursor);
  }, [cursor]);

  const monthCells = useMemo(() => {
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const first = new Date(year, month, 1);
    const startOffset = first.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: (Date | null)[] = [];
    for (let i = 0; i < startOffset; i += 1) cells.push(null);
    for (let d = 1; d <= daysInMonth; d += 1) cells.push(new Date(year, month, d));
    return cells;
  }, [cursor]);

  const weekDays = useMemo(() => {
    const base = new Date(selectedIso + 'T12:00:00');
    const start = new Date(base);
    start.setDate(base.getDate() - base.getDay());
    return Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [selectedIso]);

  const selectedEvents = useMemo(
    () => events.filter((e) => e.date === selectedIso).sort((a, b) => a.time.localeCompare(b.time)),
    [events, selectedIso]
  );

  const addEntry = () => {
    if (!title.trim()) {
      notify('הזן כותרת לאירוע או למשימה.', 'error');
      return;
    }
    const item: CalendarEventItem = {
      id: makeId('ev'),
      title: title.trim(),
      date: selectedIso,
      time,
      kind,
      important,
      reminder,
      completed: false,
      notes: '',
    };
    setEvents((prev) => [...prev, item]);
    setTitle('');
    setImportant(false);
    sfx('success');
    notify(kind === 'event' ? 'האירוע נשמר ביומן.' : 'המשימה נוספה.', 'success');
  };

  const toggleCompleted = (id: string) => {
    setEvents((prev) => prev.map((e) => (e.id === id ? { ...e, completed: !e.completed } : e)));
    sfx('tap');
  };

  const deleteEntry = (id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id));
    notify('הוסר מהיומן.', 'info');
  };

  const shiftMonth = (delta: number) => {
    setCursor((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  };

  const todayIso = getTodayIso();

  return (
    <div className="nexus-view-enter mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
      {/* Calendar grid */}
      <div className="nexus-surface rounded-3xl p-5 lg:col-span-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => shiftMonth(-1)}
              aria-label="חודש קודם"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.1] text-[#C8D3DC] hover:bg-white/[0.06]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <h2 className="min-w-[130px] text-center text-base font-semibold text-[#EEF2F5]">{monthLabel}</h2>
            <button
              onClick={() => shiftMonth(1)}
              aria-label="חודש הבא"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.1] text-[#C8D3DC] hover:bg-white/[0.06]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>
          <div className="flex gap-1 rounded-xl border border-white/[0.08] p-1">
            <button
              onClick={() => setView('month')}
              className={`h-8 rounded-lg px-3 text-xs font-medium ${view === 'month' ? 'nexus-accent-bg' : 'text-[#93A4B4]'}`}
            >
              חודשי
            </button>
            <button
              onClick={() => setView('week')}
              className={`h-8 rounded-lg px-3 text-xs font-medium ${view === 'week' ? 'nexus-accent-bg' : 'text-[#93A4B4]'}`}
            >
              שבועי
            </button>
          </div>
        </div>

        <div className="mb-2 grid grid-cols-7 text-center text-xs text-[#93A4B4]">
          {DAYS_HE.map((d) => (
            <div key={d} className="py-1">{d}</div>
          ))}
        </div>

        {view === 'month' ? (
          <div className="grid grid-cols-7 gap-1.5">
            {monthCells.map((cell, idx) => {
              if (!cell) return <div key={`empty-${idx}`} />;
              const iso = toIso(cell);
              const count = events.filter((e) => e.date === iso).length;
              const isSelected = iso === selectedIso;
              const isToday = iso === todayIso;
              return (
                <button
                  key={iso}
                  onClick={() => setSelectedIso(iso)}
                  className={`flex h-12 flex-col items-center justify-center rounded-xl border text-sm transition-colors ${
                    isSelected
                      ? 'border-[var(--nexus-accent)] nexus-accent-soft font-semibold text-[#EEF2F5]'
                      : isToday
                      ? 'border-white/25 bg-white/[0.05] text-[#EEF2F5]'
                      : 'border-transparent bg-white/[0.02] text-[#C8D3DC] hover:bg-white/[0.06]'
                  }`}
                >
                  <span className="font-mono-num">{cell.getDate()}</span>
                  {count > 0 && (
                    <span className="mt-0.5 font-mono-num text-[10px] nexus-accent-text">{count}</span>
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-7 gap-1.5">
            {weekDays.map((day) => {
              const iso = toIso(day);
              const dayEvents = events.filter((e) => e.date === iso);
              const isSelected = iso === selectedIso;
              return (
                <button
                  key={iso}
                  onClick={() => setSelectedIso(iso)}
                  className={`flex min-h-[140px] flex-col rounded-xl border p-2 text-right ${
                    isSelected ? 'border-[var(--nexus-accent)] nexus-accent-soft' : 'border-white/[0.08] bg-white/[0.02]'
                  }`}
                >
                  <span className="font-mono-num text-sm font-semibold text-[#EEF2F5]">{day.getDate()}</span>
                  <div className="mt-2 space-y-1">
                    {dayEvents.slice(0, 3).map((ev) => (
                      <div key={ev.id} className="truncate text-[10px] text-[#C8D3DC]">
                        {ev.time} {ev.title}
                      </div>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Selected Day Panel */}
      <div className="nexus-surface space-y-5 rounded-3xl p-5 lg:col-span-5">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-5 w-5 nexus-accent-text" />
          <h3 className="text-base font-semibold text-[#EEF2F5]">
            {new Date(selectedIso + 'T12:00:00').toLocaleDateString('he-IL', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </h3>
        </div>

        {/* Add form */}
        <div className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#080C10] p-4">
          <div className="flex gap-2">
            <button
              onClick={() => setKind('event')}
              className={`h-8 flex-1 rounded-lg text-xs font-medium ${kind === 'event' ? 'nexus-accent-bg' : 'border border-white/[0.1] text-[#93A4B4]'}`}
            >
              אירוע
            </button>
            <button
              onClick={() => setKind('task')}
              className={`h-8 flex-1 rounded-lg text-xs font-medium ${kind === 'task' ? 'nexus-accent-bg' : 'border border-white/[0.1] text-[#93A4B4]'}`}
            >
              משימה
            </button>
          </div>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={kind === 'event' ? 'שם האירוע...' : 'תיאור המשימה...'}
            className="h-10 w-full rounded-xl border border-white/[0.12] bg-[#0C1116] px-3 text-sm text-[#EEF2F5] placeholder-[#6E7F91] outline-none"
          />
          <div className="flex items-center gap-2">
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="h-10 rounded-xl border border-white/[0.12] bg-[#0C1116] px-3 font-mono-num text-xs text-[#EEF2F5]"
            />
            <button
              onClick={() => setImportant((v) => !v)}
              className={`flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs ${
                important ? 'border-amber-400/50 bg-amber-400/15 text-amber-300' : 'border-white/[0.1] text-[#93A4B4]'
              }`}
            >
              <Flag className="h-3.5 w-3.5" />
              <span>חשוב</span>
            </button>
            <button
              onClick={() => setReminder((v) => !v)}
              className={`flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs ${
                reminder ? 'border-[var(--nexus-accent)] nexus-accent-soft nexus-accent-text' : 'border-white/[0.1] text-[#93A4B4]'
              }`}
            >
              <Bell className="h-3.5 w-3.5" />
              <span>תזכורת</span>
            </button>
          </div>
          <button
            onClick={addEntry}
            className="nexus-accent-bg flex h-10 w-full items-center justify-center gap-1.5 rounded-xl text-sm font-semibold"
          >
            <Plus className="h-4 w-4" />
            <span>שמור ביומן</span>
          </button>
        </div>

        {/* Entries list */}
        <div className="space-y-2">
          {selectedEvents.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#93A4B4]">אין אירועים או משימות לתאריך זה.</p>
          ) : (
            selectedEvents.map((ev) => (
              <div key={ev.id} className="flex items-start justify-between gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-3.5">
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => toggleCompleted(ev.id)}
                    aria-label="סמן כהושלם"
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                      ev.completed ? 'border-transparent nexus-accent-bg' : 'border-white/25'
                    }`}
                  >
                    {ev.completed && <Check className="h-3.5 w-3.5" />}
                  </button>
                  <div>
                    <div className={`text-sm font-medium ${ev.completed ? 'text-[#6E7F91] line-through' : 'text-[#EEF2F5]'}`}>
                      {ev.title}
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-xs text-[#93A4B4]">
                      <span className="font-mono-num">{ev.time}</span>
                      <span>·</span>
                      <span>{ev.kind === 'event' ? 'אירוע' : 'משימה'}</span>
                      {ev.important && (
                        <>
                          <span>·</span>
                          <span className="text-amber-300">חשוב</span>
                        </>
                      )}
                      {ev.reminder && (
                        <>
                          <span>·</span>
                          <span className="nexus-accent-text">תזכורת</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => deleteEntry(ev.id)}
                  aria-label="מחק"
                  className="text-[#6E7F91] hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
