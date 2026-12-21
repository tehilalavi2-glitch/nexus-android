import React, { useEffect, useMemo, useState } from 'react';
import { Check, CheckSquare, Flame, Plus, Trash2 } from 'lucide-react';
import { EmptyState } from '../../components/ui/CommonStates';
import { useNexus } from '../../hooks/useNexusStore';
import { HabitItem } from '../../types/nexus';
import { getTodayIso, loadLocal, makeId, saveLocal } from '../../utils/storage';

function getLast7Days(): { iso: string; label: string }[] {
  const days: { iso: string; label: string }[] = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const label = new Intl.DateTimeFormat('he-IL', { weekday: 'narrow' }).format(d);
    days.push({ iso, label });
  }
  return days;
}

function calcStreak(dates: string[]): number {
  const set = new Set(dates);
  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 365; i += 1) {
    const iso = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`;
    if (set.has(iso)) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else if (i === 0) {
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export const HabitTrackerApp: React.FC = () => {
  const { notify, bumpStat, sfx } = useNexus();
  const [habits, setHabits] = useState<HabitItem[]>(() =>
    loadLocal('nexus_habits', [
      { id: 'hb-1', name: 'קריאה של 15 דקות', goalPerWeek: 5, completedDates: [], createdAt: '2026-01-01T00:00:00.000Z' },
      { id: 'hb-2', name: 'תרגול אנגלית ב-Word Master', goalPerWeek: 6, completedDates: [], createdAt: '2026-01-01T00:00:00.000Z' },
    ])
  );
  const [newName, setNewName] = useState('');
  const [newGoal, setNewGoal] = useState(5);

  useEffect(() => {
    saveLocal('nexus_habits', habits);
  }, [habits]);

  const last7 = useMemo(() => getLast7Days(), []);
  const todayIso = getTodayIso();

  const totalTodayDone = habits.filter((h) => h.completedDates.includes(todayIso)).length;
  const bestStreak = habits.reduce((max, h) => Math.max(max, calcStreak(h.completedDates)), 0);

  const addHabit = () => {
    if (!newName.trim()) return;
    setHabits((prev) => [
      { id: makeId('hb'), name: newName.trim(), goalPerWeek: newGoal, completedDates: [], createdAt: new Date().toISOString() },
      ...prev,
    ]);
    setNewName('');
    sfx('success');
    notify('הרגל חדש נוסף.', 'success');
  };

  const toggleDate = (habitId: string, iso: string) => {
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== habitId) return h;
        const exists = h.completedDates.includes(iso);
        if (!exists) {
          bumpStat('totalHabitsChecked', 1);
          sfx('success');
        } else {
          sfx('tap');
        }
        return {
          ...h,
          completedDates: exists ? h.completedDates.filter((d) => d !== iso) : [...h.completedDates, iso],
        };
      })
    );
  };

  return (
    <div className="nexus-view-enter mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
      {/* Stats summary */}
      <div className="grid grid-cols-3 gap-3">
        <div className="nexus-surface rounded-2xl p-4 text-center">
          <div className="font-mono-num text-2xl font-semibold nexus-accent-text">{totalTodayDone}/{habits.length}</div>
          <div className="mt-0.5 text-xs text-[#93A4B4]">הושלמו היום</div>
        </div>
        <div className="nexus-surface rounded-2xl p-4 text-center">
          <div className="font-mono-num text-2xl font-semibold text-[#EEF2F5]">{bestStreak}</div>
          <div className="mt-0.5 text-xs text-[#93A4B4]">רצף ימים מוביל</div>
        </div>
        <div className="nexus-surface rounded-2xl p-4 text-center">
          <div className="font-mono-num text-2xl font-semibold text-[#EEF2F5]">
            {habits.reduce((acc, h) => acc + h.completedDates.length, 0)}
          </div>
          <div className="mt-0.5 text-xs text-[#93A4B4]">סימונים כוללים</div>
        </div>
      </div>

      {/* Add form */}
      <div className="nexus-surface flex flex-col gap-3 rounded-2xl p-4 sm:flex-row">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addHabit()}
          placeholder="שם ההרגל החדש..."
          className="h-10 flex-1 rounded-xl border border-white/[0.12] bg-[#080C10] px-3 text-sm text-[#EEF2F5]"
        />
        <select
          value={newGoal}
          onChange={(e) => setNewGoal(Number(e.target.value))}
          className="h-10 rounded-xl border border-white/[0.12] bg-[#080C10] px-3 text-xs text-[#EEF2F5]"
        >
          {[3, 4, 5, 6, 7].map((n) => (
            <option key={n} value={n}>יעד: {n} ימים בשבוע</option>
          ))}
        </select>
        <button onClick={addHabit} className="nexus-accent-bg flex h-10 items-center justify-center gap-1.5 rounded-xl px-5 text-sm font-semibold">
          <Plus className="h-4 w-4" />
          <span>הוסף</span>
        </button>
      </div>

      {/* List */}
      {habits.length === 0 ? (
        <EmptyState icon={CheckSquare} title="אין הרגלים עדיין" description="הוסף הרגל ראשון והתחל לעקוב אחר ההתמדה היומית שלך." />
      ) : (
        <div className="space-y-3">
          {habits.map((h) => {
            const streak = calcStreak(h.completedDates);
            const weekDone = last7.filter((d) => h.completedDates.includes(d.iso)).length;
            return (
              <div key={h.id} className="nexus-surface rounded-2xl p-5">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-[#EEF2F5]">{h.name}</h3>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-[#93A4B4]">
                      <span className="inline-flex items-center gap-1">
                        <Flame className="h-3.5 w-3.5 text-amber-400" />
                        רצף {streak} ימים
                      </span>
                      <span>·</span>
                      <span>השבוע {weekDone}/{h.goalPerWeek}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setHabits((prev) => prev.filter((item) => item.id !== h.id))}
                    aria-label="מחק הרגל"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6E7F91] hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-7 gap-2">
                  {last7.map((day) => {
                    const done = h.completedDates.includes(day.iso);
                    return (
                      <button
                        key={day.iso}
                        onClick={() => toggleDate(h.id, day.iso)}
                        className={`flex flex-col items-center justify-center rounded-xl border py-2.5 text-xs transition-colors ${
                          done
                            ? 'border-transparent nexus-accent-bg font-semibold'
                            : 'border-white/[0.1] bg-white/[0.02] text-[#93A4B4] hover:border-white/25'
                        }`}
                      >
                        <span>{day.label}</span>
                        <span className="mt-1 flex h-4 w-4 items-center justify-center">
                          {done ? <Check className="h-3.5 w-3.5" /> : '·'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
