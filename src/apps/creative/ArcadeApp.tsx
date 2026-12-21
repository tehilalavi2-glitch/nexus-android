import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Gamepad2, RotateCcw, Zap } from 'lucide-react';
import { useNexus } from '../../hooks/useNexusStore';

type GameId = 'menu' | 'snake' | 'matrix' | 'reflex';

export const ArcadeApp: React.FC = () => {
  const { highScores, updateHighScore, bumpStat, sfx } = useNexus();
  const [game, setGame] = useState<GameId>('menu');

  return (
    <div className="nexus-view-enter mx-auto max-w-4xl space-y-5 px-4 py-6 sm:px-6">
      {game !== 'menu' && (
        <button
          onClick={() => setGame('menu')}
          className="h-9 rounded-xl border border-white/[0.12] px-4 text-xs text-[#C8D3DC] hover:text-white"
        >
          חזרה לבחירת משחק
        </button>
      )}

      {game === 'menu' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <button
            onClick={() => setGame('snake')}
            className="nexus-surface flex flex-col justify-between rounded-3xl p-6 text-right transition-colors hover:border-white/25"
          >
            <div>
              <div className="nexus-accent-soft nexus-accent-text mb-4 flex h-12 w-12 items-center justify-center rounded-2xl">
                <Gamepad2 className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold text-[#EEF2F5]">נחש הטורקיז</h3>
              <p className="mt-1 text-xs text-[#93A4B4]">משחק קלאסי מהיר עם שליטת מקלדת ומגע.</p>
            </div>
            <div className="mt-6 font-mono-num text-xs nexus-accent-text">שיא: {highScores.snake}</div>
          </button>

          <button
            onClick={() => setGame('matrix')}
            className="nexus-surface flex flex-col justify-between rounded-3xl p-6 text-right transition-colors hover:border-white/25"
          >
            <div>
              <div className="nexus-accent-soft nexus-accent-text mb-4 flex h-12 w-12 items-center justify-center rounded-2xl">
                <RotateCcw className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold text-[#EEF2F5]">לוח הזיכרון</h3>
              <p className="mt-1 text-xs text-[#93A4B4]">זכור את האריחים המוארים וחזור על התבנית.</p>
            </div>
            <div className="mt-6 font-mono-num text-xs nexus-accent-text">שיא שלב: {highScores.memoryMatrix}</div>
          </button>

          <button
            onClick={() => setGame('reflex')}
            className="nexus-surface flex flex-col justify-between rounded-3xl p-6 text-right transition-colors hover:border-white/25"
          >
            <div>
              <div className="nexus-accent-soft nexus-accent-text mb-4 flex h-12 w-12 items-center justify-center rounded-2xl">
                <Zap className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold text-[#EEF2F5]">תגובת בזק</h3>
              <p className="mt-1 text-xs text-[#93A4B4]">בדוק את מהירות התגובה שלך במילישניות.</p>
            </div>
            <div className="mt-6 font-mono-num text-xs nexus-accent-text">
              שיא: {highScores.reflexBestMs > 0 ? `${highScores.reflexBestMs}ms` : '--'}
            </div>
          </button>
        </div>
      )}

      {game === 'snake' && (
        <SnakeGame
          best={highScores.snake}
          onScore={(s) => {
            updateHighScore('snake', s);
            bumpStat('totalGamesPlayed', 1);
          }}
          sfx={sfx}
        />
      )}
      {game === 'matrix' && (
        <MemoryMatrixGame
          best={highScores.memoryMatrix}
          onLevel={(lvl) => {
            updateHighScore('memoryMatrix', lvl);
            bumpStat('totalGamesPlayed', 1);
          }}
          sfx={sfx}
        />
      )}
      {game === 'reflex' && (
        <ReflexGame
          bestMs={highScores.reflexBestMs}
          onResult={(ms) => {
            updateHighScore('reflexBestMs', ms, true);
            bumpStat('totalGamesPlayed', 1);
          }}
          sfx={sfx}
        />
      )}
    </div>
  );
};

/* --- 1. SNAKE GAME --- */
const GRID = 16;
const SnakeGame: React.FC<{ best: number; onScore: (s: number) => void; sfx: (k?: 'tap' | 'success' | 'error') => void }> = ({ best, onScore, sfx }) => {
  const [running, setRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [snake, setSnake] = useState([{ x: 8, y: 8 }]);
  const [food, setFood] = useState({ x: 12, y: 6 });
  const dirRef = useRef({ x: 1, y: 0 });

  const spawnFood = (body: { x: number; y: number }[]) => {
    let pt = { x: 0, y: 0 };
    do {
      pt = { x: Math.floor(Math.random() * GRID), y: Math.floor(Math.random() * GRID) };
    } while (body.some((b) => b.x === pt.x && b.y === pt.y));
    return pt;
  };

  const reset = () => {
    const start = [{ x: 8, y: 8 }, { x: 7, y: 8 }];
    dirRef.current = { x: 1, y: 0 };
    setSnake(start);
    setFood(spawnFood(start));
    setScore(0);
    setGameOver(false);
    setRunning(true);
  };

  const setDir = (dx: number, dy: number) => {
    if (dirRef.current.x === -dx && dirRef.current.y === -dy) return;
    dirRef.current = { x: dx, y: dy };
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w') setDir(0, -1);
      if (e.key === 'ArrowDown' || e.key === 's') setDir(0, 1);
      if (e.key === 'ArrowLeft' || e.key === 'a') setDir(-1, 0);
      if (e.key === 'ArrowRight' || e.key === 'd') setDir(1, 0);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!running || gameOver) return;
    const id = window.setInterval(() => {
      setSnake((prev) => {
        const head = { x: prev[0].x + dirRef.current.x, y: prev[0].y + dirRef.current.y };
        if (head.x < 0 || head.y < 0 || head.x >= GRID || head.y >= GRID || prev.some((p) => p.x === head.x && p.y === head.y)) {
          setGameOver(true);
          setRunning(false);
          sfx('error');
          onScore(score);
          return prev;
        }
        const next = [head, ...prev];
        if (head.x === food.x && head.y === food.y) {
          setScore((s) => {
            const ns = s + 1;
            onScore(ns);
            return ns;
          });
          setFood(spawnFood(next));
          sfx('success');
        } else {
          next.pop();
        }
        return next;
      });
    }, 150);
    return () => window.clearInterval(id);
  }, [running, gameOver, food, score, onScore, sfx]);

  return (
    <div className="nexus-surface flex flex-col items-center space-y-5 rounded-3xl p-6">
      <div className="flex w-full max-w-sm items-center justify-between text-sm">
        <span>ניקוד: <strong className="font-mono-num nexus-accent-text">{score}</strong></span>
        <span className="text-[#93A4B4]">שיא: <span className="font-mono-num">{best}</span></span>
      </div>

      <div
        className="relative grid aspect-square w-full max-w-[320px] rounded-2xl border border-white/[0.12] bg-[#06090C] p-1"
        style={{ gridTemplateColumns: `repeat(${GRID}, 1fr)`, gridTemplateRows: `repeat(${GRID}, 1fr)` }}
        dir="ltr"
      >
        {snake.map((seg, i) => (
          <div
            key={i}
            style={{ gridColumnStart: seg.x + 1, gridRowStart: seg.y + 1, backgroundColor: i === 0 ? 'var(--nexus-accent)' : 'rgba(200,211,220,0.75)' }}
            className="m-[1px] rounded-sm"
          />
        ))}
        <div
          style={{ gridColumnStart: food.x + 1, gridRowStart: food.y + 1 }}
          className="m-[2px] rounded-full bg-amber-400"
        />
      </div>

      {!running && (
        <button onClick={reset} className="nexus-accent-bg h-11 rounded-xl px-7 text-sm font-semibold">
          {gameOver ? 'משחק חדש' : 'התחל משחק'}
        </button>
      )}

      {/* Touch D-Pad */}
      <div className="grid grid-cols-3 gap-2" dir="ltr">
        <div />
        <button onClick={() => setDir(0, -1)} className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.04]"><ArrowUp className="h-5 w-5" /></button>
        <div />
        <button onClick={() => setDir(-1, 0)} className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.04]"><ArrowLeft className="h-5 w-5" /></button>
        <button onClick={() => setDir(0, 1)} className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.04]"><ArrowDown className="h-5 w-5" /></button>
        <button onClick={() => setDir(1, 0)} className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.04]"><ArrowRight className="h-5 w-5" /></button>
      </div>
    </div>
  );
};

/* --- 2. MEMORY MATRIX --- */
const MemoryMatrixGame: React.FC<{ best: number; onLevel: (l: number) => void; sfx: (k?: 'tap' | 'success' | 'error') => void }> = ({ best, onLevel, sfx }) => {
  const [level, setLevel] = useState(1);
  const [pattern, setPattern] = useState<number[]>([]);
  const [picked, setPicked] = useState<number[]>([]);
  const [phase, setPhase] = useState<'idle' | 'show' | 'guess' | 'fail'>('idle');

  const startLevel = (lvl: number) => {
    const count = Math.min(10, 2 + lvl);
    const chosen = new Set<number>();
    while (chosen.size < count) chosen.add(Math.floor(Math.random() * 16));
    setPattern(Array.from(chosen));
    setPicked([]);
    setLevel(lvl);
    setPhase('show');
    window.setTimeout(() => setPhase('guess'), 1100 + lvl * 180);
  };

  const tapTile = (idx: number) => {
    if (phase !== 'guess' || picked.includes(idx)) return;
    if (!pattern.includes(idx)) {
      sfx('error');
      setPhase('fail');
      return;
    }
    sfx('tap');
    const next = [...picked, idx];
    setPicked(next);
    if (next.length === pattern.length) {
      sfx('success');
      onLevel(level);
      window.setTimeout(() => startLevel(level + 1), 500);
    }
  };

  return (
    <div className="nexus-surface flex flex-col items-center space-y-5 rounded-3xl p-6 text-center">
      <div className="flex w-full max-w-xs justify-between text-sm">
        <span>שלב: <strong className="font-mono-num nexus-accent-text">{level}</strong></span>
        <span className="text-[#93A4B4]">שיא: <span className="font-mono-num">{best}</span></span>
      </div>

      <div className="grid aspect-square w-full max-w-[300px] grid-cols-4 gap-2.5">
        {Array.from({ length: 16 }).map((_, i) => {
          const lit = (phase === 'show' && pattern.includes(i)) || picked.includes(i);
          return (
            <button
              key={i}
              onClick={() => tapTile(i)}
              className={`rounded-xl border transition-colors ${
                lit ? 'border-transparent nexus-accent-bg' : 'border-white/[0.1] bg-[#0B1117] hover:border-white/25'
              }`}
            />
          );
        })}
      </div>

      {phase === 'idle' && (
        <button onClick={() => startLevel(1)} className="nexus-accent-bg h-11 rounded-xl px-7 text-sm font-semibold">התחל משחק</button>
      )}
      {phase === 'show' && <p className="text-xs text-[#93A4B4]">זכור את האריחים המוארים...</p>}
      {phase === 'guess' && <p className="text-xs text-[#C8D3DC]">לחץ על {pattern.length - picked.length} אריחים נוספים</p>}
      {phase === 'fail' && (
        <div className="space-y-3">
          <p className="text-sm text-rose-300">טעית באריח. הגעת לשלב {level}.</p>
          <button onClick={() => startLevel(1)} className="nexus-accent-bg h-10 rounded-xl px-6 text-sm font-semibold">נסה שוב</button>
        </div>
      )}
    </div>
  );
};

/* --- 3. REFLEX PULSE --- */
const ReflexGame: React.FC<{ bestMs: number; onResult: (ms: number) => void; sfx: (k?: 'tap' | 'success' | 'error') => void }> = ({ bestMs, onResult, sfx }) => {
  const [phase, setPhase] = useState<'idle' | 'wait' | 'go' | 'early' | 'done'>('idle');
  const [lastMs, setLastMs] = useState<number | null>(null);
  const startTimeRef = useRef(0);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => () => { if (timeoutRef.current) window.clearTimeout(timeoutRef.current); }, []);

  const begin = () => {
    setPhase('wait');
    const delay = 1400 + Math.random() * 2600;
    timeoutRef.current = window.setTimeout(() => {
      startTimeRef.current = performance.now();
      setPhase('go');
    }, delay);
  };

  const handleTap = () => {
    if (phase === 'idle' || phase === 'early' || phase === 'done') {
      begin();
    } else if (phase === 'wait') {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
      sfx('error');
      setPhase('early');
    } else if (phase === 'go') {
      const ms = Math.round(performance.now() - startTimeRef.current);
      setLastMs(ms);
      onResult(ms);
      sfx('success');
      setPhase('done');
    }
  };

  return (
    <div className="nexus-surface space-y-4 rounded-3xl p-6 text-center">
      <div className="text-xs text-[#93A4B4]">
        שיא מהירות: <span className="font-mono-num nexus-accent-text">{bestMs > 0 ? `${bestMs}ms` : '--'}</span>
      </div>
      <button
        onClick={handleTap}
        className={`flex h-64 w-full flex-col items-center justify-center rounded-3xl border text-center transition-colors ${
          phase === 'go'
            ? 'border-emerald-400 bg-emerald-500/25 text-emerald-100'
            : phase === 'wait'
            ? 'border-amber-400/40 bg-amber-500/10 text-amber-200'
            : phase === 'early'
            ? 'border-rose-400/40 bg-rose-500/10 text-rose-200'
            : 'border-white/[0.12] bg-[#080C10] text-[#EEF2F5]'
        }`}
      >
        <div className="text-2xl font-semibold">
          {phase === 'idle' && 'לחץ כדי להתחיל'}
          {phase === 'wait' && 'המתן לירוק...'}
          {phase === 'go' && 'לחץ עכשיו!'}
          {phase === 'early' && 'מוקדם מדי — לחץ לניסיון נוסף'}
          {phase === 'done' && `${lastMs}ms`}
        </div>
        {phase === 'done' && <div className="mt-2 text-xs text-[#C8D3DC]">לחץ לסיבוב נוסף</div>}
      </button>
    </div>
  );
};
