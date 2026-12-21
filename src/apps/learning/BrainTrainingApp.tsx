import React, { useEffect, useState } from 'react';
import { Brain, RotateCcw } from 'lucide-react';
import { useNexus } from '../../hooks/useNexusStore';

type Mode = 'pairs' | 'sequence' | 'math';

const SYMBOLS = ['◆', '▲', '●', '■', '✦', '⬡'];

export const BrainTrainingApp: React.FC = () => {
  const { highScores, updateHighScore, bumpStat, sfx } = useNexus();
  const [mode, setMode] = useState<Mode>('pairs');

  // --- PAIRS ---
  const [cards, setCards] = useState<{ id: number; sym: string; flipped: boolean; matched: boolean }[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);

  const initPairs = () => {
    const deck = [...SYMBOLS, ...SYMBOLS]
      .sort(() => Math.random() - 0.5)
      .map((sym, i) => ({ id: i, sym, flipped: false, matched: false }));
    setCards(deck);
    setSelectedIds([]);
    setMoves(0);
  };

  useEffect(() => {
    initPairs();
  }, []);

  const flipCard = (id: number) => {
    if (selectedIds.length === 2) return;
    const card = cards.find((c) => c.id === id);
    if (!card || card.flipped || card.matched) return;
    sfx('tap');
    const nextCards = cards.map((c) => (c.id === id ? { ...c, flipped: true } : c));
    const nextSel = [...selectedIds, id];
    setCards(nextCards);
    setSelectedIds(nextSel);

    if (nextSel.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = nextSel.map((sid) => nextCards.find((c) => c.id === sid)!);
      if (a.sym === b.sym) {
        window.setTimeout(() => {
          setCards((prev) => {
            const updated = prev.map((c) => (c.id === a.id || c.id === b.id ? { ...c, matched: true } : c));
            if (updated.every((c) => c.matched)) {
              const score = Math.max(10, 120 - moves * 5);
              updateHighScore('brainMemory', score);
              bumpStat('totalGamesPlayed', 1);
              sfx('success');
            }
            return updated;
          });
          setSelectedIds([]);
        }, 280);
      } else {
        window.setTimeout(() => {
          setCards((prev) => prev.map((c) => (c.id === a.id || c.id === b.id ? { ...c, flipped: false } : c)));
          setSelectedIds([]);
        }, 650);
      }
    }
  };

  // --- SEQUENCE ---
  const [seq, setSeq] = useState<number[]>([]);
  const [seqInput, setSeqInput] = useState('');
  const [seqShow, setSeqShow] = useState(false);
  const [seqLevel, setSeqLevel] = useState(1);
  const [seqMsg, setSeqMsg] = useState('');

  const startSeq = (lvl = seqLevel) => {
    const len = 2 + lvl;
    const nums = Array.from({ length: len }).map(() => Math.floor(Math.random() * 9) + 1);
    setSeq(nums);
    setSeqInput('');
    setSeqMsg('');
    setSeqShow(true);
    window.setTimeout(() => setSeqShow(false), 1800 + lvl * 280);
  };

  const checkSeq = () => {
    const expected = seq.join('');
    if (seqInput.replace(/\s+/g, '') === expected) {
      updateHighScore('brainSequence', seqLevel);
      bumpStat('totalGamesPlayed', 1);
      sfx('success');
      setSeqMsg('מדויק! מוכן לשלב הבא.');
      setSeqLevel((l) => l + 1);
    } else {
      sfx('error');
      setSeqMsg(`לא מדויק. הרצף הנכון היה: ${expected}`);
      setSeqLevel(1);
    }
  };

  // --- MATH CHALLENGE ---
  const [mathQ, setMathQ] = useState({ a: 12, b: 7, op: '+', ans: 19 });
  const [mathIn, setMathIn] = useState('');
  const [mathStreak, setMathStreak] = useState(0);
  const [mathFeedback, setMathFeedback] = useState('');

  const nextMath = () => {
    const ops = ['+', '-', '×'];
    const op = ops[Math.floor(Math.random() * ops.length)];
    const a = op === '×' ? Math.floor(Math.random() * 11) + 2 : Math.floor(Math.random() * 40) + 5;
    const b = op === '×' ? Math.floor(Math.random() * 10) + 2 : Math.floor(Math.random() * 30) + 3;
    const ans = op === '+' ? a + b : op === '-' ? a - b : a * b;
    setMathQ({ a, b, op, ans });
    setMathIn('');
  };

  const submitMath = () => {
    if (Number(mathIn) === mathQ.ans) {
      const next = mathStreak + 1;
      setMathStreak(next);
      updateHighScore('brainMath', next);
      bumpStat('totalGamesPlayed', 1);
      setMathFeedback('תשובה נכונה!');
      sfx('success');
      nextMath();
    } else {
      setMathFeedback(`לא נכון (${mathQ.ans}). הרצף אופס.`);
      setMathStreak(0);
      sfx('error');
      nextMath();
    }
  };

  return (
    <div className="nexus-view-enter mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
      {/* Mode selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5">
          {([
            { id: 'pairs', label: 'התאמת זוגות' },
            { id: 'sequence', label: 'זכירת רצפים' },
            { id: 'math', label: 'אתגר מספרים' },
          ] as { id: Mode; label: string }[]).map((m) => (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className={`h-10 rounded-xl px-4 text-xs font-medium ${
                mode === m.id ? 'nexus-accent-bg font-semibold' : 'border border-white/[0.1] text-[#C8D3DC]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3 font-mono-num text-xs text-[#93A4B4]">
          <span>זוגות: {highScores.brainMemory}</span>
          <span>·</span>
          <span>רצף: {highScores.brainSequence}</span>
          <span>·</span>
          <span>מספרים: {highScores.brainMath}</span>
        </div>
      </div>

      {mode === 'pairs' && (
        <div className="nexus-surface space-y-5 rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <div className="text-sm text-[#C8D3DC]">מהלכים: <span className="font-mono-num font-semibold text-[#EEF2F5]">{moves}</span></div>
            <button onClick={initPairs} className="flex h-9 items-center gap-1.5 rounded-xl border border-white/[0.12] px-3 text-xs text-[#EEF2F5]">
              <RotateCcw className="h-3.5 w-3.5" />
              <span>ערבב מחדש</span>
            </button>
          </div>
          <div className="mx-auto grid max-w-md grid-cols-4 gap-3">
            {cards.map((c) => (
              <button
                key={c.id}
                onClick={() => flipCard(c.id)}
                className={`flex aspect-square items-center justify-center rounded-2xl border text-3xl transition-transform active:scale-95 ${
                  c.matched
                    ? 'border-[var(--nexus-accent)] nexus-accent-soft nexus-accent-text'
                    : c.flipped
                    ? 'border-white/30 bg-[#18232E] text-[#EEF2F5]'
                    : 'border-white/[0.08] bg-[#0B1117] text-transparent hover:border-white/25'
                }`}
              >
                {c.flipped || c.matched ? c.sym : '•'}
              </button>
            ))}
          </div>
        </div>
      )}

      {mode === 'sequence' && (
        <div className="nexus-surface space-y-5 rounded-3xl p-8 text-center">
          <Brain className="mx-auto h-10 w-10 nexus-accent-text" />
          <div className="text-sm text-[#93A4B4]">שלב נוכחי: {seqLevel}</div>

          {seq.length === 0 ? (
            <button onClick={() => startSeq(1)} className="nexus-accent-bg h-11 rounded-xl px-6 text-sm font-semibold">
              הצג רצף ראשון
            </button>
          ) : seqShow ? (
            <div className="py-6 font-mono-num text-5xl font-semibold tracking-[0.28em] text-[#EEF2F5]" dir="ltr">
              {seq.join('')}
            </div>
          ) : (
            <div className="mx-auto max-w-xs space-y-3">
              <input
                value={seqInput}
                onChange={(e) => setSeqInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && checkSeq()}
                placeholder="הקלד את הרצף..."
                dir="ltr"
                className="h-12 w-full rounded-xl border border-white/[0.15] bg-[#080C10] text-center font-mono-num text-xl text-[#EEF2F5] outline-none"
              />
              <div className="flex gap-2">
                <button onClick={checkSeq} className="nexus-accent-bg h-10 flex-1 rounded-xl text-sm font-semibold">בדוק</button>
                <button onClick={() => startSeq(seqLevel)} className="h-10 rounded-xl border border-white/[0.14] px-4 text-sm text-[#EEF2F5]">רצף הבא</button>
              </div>
            </div>
          )}

          {seqMsg && <p className="text-sm text-[#C8D3DC]">{seqMsg}</p>}
        </div>
      )}

      {mode === 'math' && (
        <div className="nexus-surface space-y-5 rounded-3xl p-8 text-center">
          <div className="text-xs text-[#93A4B4]">רצף תשובות נכונות: <span className="font-mono-num nexus-accent-text">{mathStreak}</span></div>
          <div className="font-mono-num text-5xl font-semibold text-[#EEF2F5]" dir="ltr">
            {mathQ.a} {mathQ.op} {mathQ.b} = ?
          </div>
          <div className="mx-auto flex max-w-xs gap-2">
            <input
              type="number"
              value={mathIn}
              onChange={(e) => setMathIn(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submitMath()}
              placeholder="תשובה"
              dir="ltr"
              className="h-12 flex-1 rounded-xl border border-white/[0.15] bg-[#080C10] text-center font-mono-num text-xl text-[#EEF2F5]"
            />
            <button onClick={submitMath} className="nexus-accent-bg h-12 rounded-xl px-6 text-sm font-semibold">שלח</button>
          </div>
          {mathFeedback && <p className="text-sm text-[#C8D3DC]">{mathFeedback}</p>}
        </div>
      )}
    </div>
  );
};
