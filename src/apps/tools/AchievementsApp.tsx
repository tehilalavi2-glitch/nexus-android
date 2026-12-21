import React from 'react';
import { Award, Lock, Trophy } from 'lucide-react';
import { ACHIEVEMENT_DEFS } from '../../data/appCatalog';
import { useNexus } from '../../hooks/useNexusStore';

export const AchievementsApp: React.FC = () => {
  const { stats, highScores, hasVaultPin } = useNexus();

  const ctx = {
    uniqueAppsOpened: Object.keys(stats.appOpens).length,
    bestSnake: highScores.snake,
    bestBrain: Math.max(highScores.brainMemory, highScores.brainSequence, highScores.brainMath),
    bestReflex: highScores.reflexBestMs,
    hasVaultPin,
  };

  const evaluated = ACHIEVEMENT_DEFS.map((def) => ({
    def,
    res: def.check(stats, ctx),
  }));

  const unlockedCount = evaluated.filter((e) => e.res.unlocked).length;
  const totalPoints = evaluated.filter((e) => e.res.unlocked).reduce((acc, e) => acc + e.def.points, 0);

  return (
    <div className="nexus-view-enter mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6">
      {/* Header summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="nexus-surface rounded-2xl p-5">
          <div className="text-xs text-[#93A4B4]">נקודות מצטברות</div>
          <div className="mt-1 font-mono-num text-3xl font-semibold nexus-accent-text">{totalPoints}</div>
        </div>
        <div className="nexus-surface rounded-2xl p-5">
          <div className="text-xs text-[#93A4B4]">תגים שהושגו</div>
          <div className="mt-1 font-mono-num text-3xl font-semibold text-[#EEF2F5]">
            {unlockedCount}/{ACHIEVEMENT_DEFS.length}
          </div>
        </div>
        <div className="nexus-surface rounded-2xl p-5">
          <div className="text-xs text-[#93A4B4]">אפליקציות שפתחת</div>
          <div className="mt-1 font-mono-num text-3xl font-semibold text-[#EEF2F5]">{ctx.uniqueAppsOpened}</div>
        </div>
      </div>

      {/* Achievements grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {evaluated.map(({ def, res }) => {
          const pct = Math.min(100, Math.round((res.progress / res.target) * 100));
          return (
            <div
              key={def.id}
              className={`nexus-surface rounded-2xl p-5 ${res.unlocked ? 'border-[var(--nexus-accent)]/60' : ''}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${res.unlocked ? 'nexus-accent-bg' : 'bg-white/[0.05] text-[#6E7F91]'}`}>
                    {res.unlocked ? <Trophy className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#EEF2F5]">{def.title}</h3>
                    <p className="mt-0.5 text-xs text-[#93A4B4]">{def.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 font-mono-num text-xs text-[#C8D3DC]">
                  <Award className="h-3.5 w-3.5 nexus-accent-text" />
                  <span>{def.points}</span>
                </div>
              </div>

              <div className="mt-4">
                <div className="mb-1 flex justify-between text-[11px] text-[#93A4B4]">
                  <span>{def.category}</span>
                  <span className="font-mono-num">{res.progress} / {res.target}</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                  <div
                    className="h-full transition-all"
                    style={{ width: `${pct}%`, backgroundColor: res.unlocked ? 'var(--nexus-accent)' : '#64748B' }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
