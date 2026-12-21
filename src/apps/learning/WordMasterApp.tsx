import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Flag, Plus, RotateCw, Trash2, Upload } from 'lucide-react';
import { INITIAL_WORDS } from '../../data/appCatalog';
import { useNexus } from '../../hooks/useNexusStore';
import { WordEntry } from '../../types/nexus';
import { loadLocal, makeId, saveLocal } from '../../utils/storage';

type WordTab = 'cards' | 'quiz' | 'list';

export const WordMasterApp: React.FC = () => {
  const { notify, bumpStat, sfx } = useNexus();
  const [words, setWords] = useState<WordEntry[]>(() => loadLocal('nexus_words', INITIAL_WORDS));
  const [tab, setTab] = useState<WordTab>('cards');
  const [direction, setDirection] = useState<'en-he' | 'he-en'>('en-he');
  const [onlyDifficult, setOnlyDifficult] = useState(false);
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Add word form
  const [english, setEnglish] = useState('');
  const [hebrew, setHebrew] = useState('');
  const [example, setExample] = useState('');
  const [category, setCategory] = useState('כללי');
  const importRef = useRef<HTMLInputElement | null>(null);

  // Quiz state
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizSelected, setQuizSelected] = useState<string | null>(null);
  const [quizDone, setQuizDone] = useState(false);

  useEffect(() => {
    saveLocal('nexus_words', words);
  }, [words]);

  const deck = useMemo(() => {
    const base = onlyDifficult ? words.filter((w) => w.difficult) : words;
    return base.length > 0 ? base : words;
  }, [words, onlyDifficult]);

  const currentCard = deck[cardIdx % Math.max(1, deck.length)] || null;

  const masteredCount = words.filter((w) => w.mastery >= 3).length;

  const addWord = () => {
    if (!english.trim() || !hebrew.trim()) {
      notify('הזן גם את המילה באנגלית וגם את התרגום לעברית.', 'error');
      return;
    }
    setWords((prev) => [
      {
        id: makeId('wd'),
        english: english.trim(),
        hebrew: hebrew.trim(),
        example: example.trim(),
        category: category.trim() || 'כללי',
        difficult: false,
        mastery: 0,
      },
      ...prev,
    ]);
    setEnglish('');
    setHebrew('');
    setExample('');
    sfx('success');
    notify('המילה נוספה למאגר האישי.', 'success');
  };

  const handleImportCsv = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const added: WordEntry[] = [];
    for (const line of lines) {
      const parts = line.split(/[,;\t]/).map((p) => p.trim());
      if (parts.length >= 2 && parts[0] && parts[1]) {
        added.push({
          id: makeId('wd'),
          english: parts[0],
          hebrew: parts[1],
          example: parts[2] || '',
          category: 'מיובא',
          difficult: false,
          mastery: 0,
        });
      }
    }
    if (added.length > 0) {
      setWords((prev) => [...added, ...prev]);
      notify(`יובאו ${added.length} מילים מהקובץ.`, 'success');
    } else {
      notify('פורמט לא זוהה. השתמש בשורות של: english,עברית', 'error');
    }
    e.target.value = '';
  };

  const markCard = (known: boolean) => {
    if (!currentCard) return;
    setWords((prev) =>
      prev.map((w) =>
        w.id === currentCard.id
          ? {
              ...w,
              mastery: known ? Math.min(5, w.mastery + 1) : Math.max(0, w.mastery - 1),
              difficult: known ? w.difficult : true,
              lastReviewedAt: new Date().toISOString(),
            }
          : w
      )
    );
    bumpStat('totalWordsReviewed', 1);
    setFlipped(false);
    setCardIdx((i) => (i + 1) % deck.length);
    sfx(known ? 'success' : 'tap');
  };

  const toggleDifficult = (id: string) => {
    setWords((prev) => prev.map((w) => (w.id === id ? { ...w, difficult: !w.difficult } : w)));
  };

  const deleteWord = (id: string) => {
    setWords((prev) => prev.filter((w) => w.id !== id));
    notify('המילה הוסרה.', 'info');
  };

  // Quiz question builder
  const quizQuestions = useMemo(() => {
    const sample = [...words].slice(0, Math.min(8, words.length));
    return sample.map((target) => {
      const distractors = words
        .filter((w) => w.id !== target.id)
        .slice(0, 3)
        .map((w) => (direction === 'en-he' ? w.hebrew : w.english));
      const answer = direction === 'en-he' ? target.hebrew : target.english;
      const options = [...distractors, answer].sort((a, b) => a.localeCompare(b));
      return {
        target,
        prompt: direction === 'en-he' ? target.english : target.hebrew,
        answer,
        options,
      };
    });
  }, [words, direction]);

  const currentQ = quizQuestions[quizIdx];

  const handleAnswer = (opt: string) => {
    if (quizSelected || !currentQ) return;
    setQuizSelected(opt);
    const correct = opt === currentQ.answer;
    if (correct) setQuizScore((s) => s + 1);
    bumpStat('totalWordsReviewed', 1);
    sfx(correct ? 'success' : 'error');
  };

  const nextQuizQ = () => {
    if (quizIdx + 1 >= quizQuestions.length) {
      setQuizDone(true);
    } else {
      setQuizIdx((i) => i + 1);
      setQuizSelected(null);
    }
  };

  const restartQuiz = () => {
    setQuizIdx(0);
    setQuizScore(0);
    setQuizSelected(null);
    setQuizDone(false);
  };

  return (
    <div className="nexus-view-enter mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
      {/* Summary & Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5">
          {([
            { id: 'cards', label: 'כרטיסיות' },
            { id: 'quiz', label: 'מבחן' },
            { id: 'list', label: 'מאגר מילים' },
          ] as { id: WordTab; label: string }[]).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`h-10 rounded-xl px-4 text-xs font-medium ${
                tab === t.id ? 'nexus-accent-bg font-semibold' : 'border border-white/[0.1] text-[#C8D3DC]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-[#93A4B4]">
          <span className="font-mono-num">נלמדו: {masteredCount}/{words.length}</span>
          <button
            onClick={() => setDirection((d) => (d === 'en-he' ? 'he-en' : 'en-he'))}
            className="flex h-9 items-center gap-1.5 rounded-xl border border-white/[0.1] px-3 text-[#EEF2F5]"
          >
            <RotateCw className="h-3.5 w-3.5" />
            <span>{direction === 'en-he' ? 'EN → HE' : 'HE → EN'}</span>
          </button>
        </div>
      </div>

      {/* FLASHCARDS */}
      {tab === 'cards' && currentCard && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-[#93A4B4]">
            <span>כרטיסייה {(cardIdx % deck.length) + 1} מתוך {deck.length}</span>
            <button
              onClick={() => {
                setOnlyDifficult((v) => !v);
                setCardIdx(0);
                setFlipped(false);
              }}
              className={`flex h-8 items-center gap-1.5 rounded-lg border px-2.5 ${
                onlyDifficult ? 'border-amber-400/50 bg-amber-400/15 text-amber-300' : 'border-white/[0.1] text-[#C8D3DC]'
              }`}
            >
              <Flag className="h-3.5 w-3.5" />
              <span>מילים קשות בלבד</span>
            </button>
          </div>

          <button
            onClick={() => setFlipped((v) => !v)}
            className="nexus-surface flex min-h-[260px] w-full flex-col items-center justify-center rounded-3xl p-8 text-center transition-colors hover:border-white/25"
          >
            <span className="text-xs text-[#93A4B4]">
              {flipped ? 'תרגום' : direction === 'en-he' ? 'אנגלית (לחץ להפיכה)' : 'עברית (לחץ להפיכה)'}
            </span>
            <div className="mt-4 font-display text-4xl font-semibold text-[#EEF2F5]">
              {flipped
                ? direction === 'en-he'
                  ? currentCard.hebrew
                  : currentCard.english
                : direction === 'en-he'
                ? currentCard.english
                : currentCard.hebrew}
            </div>
            {flipped && currentCard.example && (
              <p className="mt-4 max-w-md text-sm text-[#93A4B4]" dir="ltr">{currentCard.example}</p>
            )}
          </button>

          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => markCard(false)}
              className="h-12 rounded-2xl border border-rose-500/35 bg-rose-500/10 text-sm font-medium text-rose-200 hover:bg-rose-500/20"
            >
              לחזרה נוספת
            </button>
            <button
              onClick={() => toggleDifficult(currentCard.id)}
              className={`h-12 rounded-2xl border text-sm font-medium ${
                currentCard.difficult ? 'border-amber-400/50 bg-amber-400/15 text-amber-200' : 'border-white/[0.12] text-[#C8D3DC]'
              }`}
            >
              {currentCard.difficult ? 'מסומן כקשה' : 'סמן כקשה'}
            </button>
            <button
              onClick={() => markCard(true)}
              className="nexus-accent-bg flex h-12 items-center justify-center gap-1.5 rounded-2xl text-sm font-semibold"
            >
              <Check className="h-4 w-4" />
              <span>ידעתי</span>
            </button>
          </div>
        </div>
      )}

      {/* QUIZ */}
      {tab === 'quiz' && (
        <div className="nexus-surface rounded-3xl p-6 sm:p-8">
          {quizDone ? (
            <div className="py-8 text-center">
              <div className="font-mono-num text-5xl font-semibold nexus-accent-text">
                {quizScore}/{quizQuestions.length}
              </div>
              <p className="mt-2 text-sm text-[#C8D3DC]">סיימת את המבחן באוצר מילים!</p>
              <button onClick={restartQuiz} className="nexus-accent-bg mt-6 h-11 rounded-xl px-6 text-sm font-semibold">
                תרגול חדש
              </button>
            </div>
          ) : currentQ ? (
            <div className="space-y-6">
              <div className="flex justify-between text-xs text-[#93A4B4]">
                <span>שאלה {quizIdx + 1} מתוך {quizQuestions.length}</span>
                <span className="font-mono-num">ניקוד: {quizScore}</span>
              </div>
              <div className="py-4 text-center font-display text-3xl font-semibold text-[#EEF2F5]">
                {currentQ.prompt}
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {currentQ.options.map((opt) => {
                  const chosen = quizSelected === opt;
                  const isCorrect = opt === currentQ.answer;
                  const cls = quizSelected
                    ? isCorrect
                      ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200'
                      : chosen
                      ? 'border-rose-400 bg-rose-500/15 text-rose-200'
                      : 'border-white/[0.06] text-[#6E7F91]'
                    : 'border-white/[0.12] bg-white/[0.02] text-[#EEF2F5] hover:border-white/30';
                  return (
                    <button
                      key={opt}
                      onClick={() => handleAnswer(opt)}
                      className={`h-12 rounded-2xl border px-4 text-sm font-medium transition-colors ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {quizSelected && (
                <div className="flex justify-end">
                  <button onClick={nextQuizQ} className="nexus-accent-bg h-10 rounded-xl px-5 text-sm font-semibold">
                    {quizIdx + 1 >= quizQuestions.length ? 'צפה בתוצאה' : 'שאלה הבאה'}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-[#93A4B4]">הוסף לפחות 4 מילים כדי להתחיל מבחן.</p>
          )}
        </div>
      )}

      {/* WORD BANK */}
      {tab === 'list' && (
        <div className="space-y-4">
          <div className="nexus-surface space-y-3 rounded-2xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#EEF2F5]">הוספת מילה חדשה</h3>
              <input ref={importRef} type="file" accept=".csv,.txt" className="hidden" onChange={handleImportCsv} />
              <button
                onClick={() => importRef.current?.click()}
                className="flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.12] px-3 text-xs text-[#C8D3DC]"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>ייבוא CSV/TXT</span>
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <input
                value={english}
                onChange={(e) => setEnglish(e.target.value)}
                placeholder="אנגלית (English)"
                dir="ltr"
                className="h-10 rounded-xl border border-white/[0.12] bg-[#080C10] px-3 text-sm text-[#EEF2F5]"
              />
              <input
                value={hebrew}
                onChange={(e) => setHebrew(e.target.value)}
                placeholder="תרגום לעברית"
                className="h-10 rounded-xl border border-white/[0.12] bg-[#080C10] px-3 text-sm text-[#EEF2F5]"
              />
              <input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="קטגוריה"
                className="h-10 rounded-xl border border-white/[0.12] bg-[#080C10] px-3 text-sm text-[#EEF2F5]"
              />
            </div>
            <input
              value={example}
              onChange={(e) => setExample(e.target.value)}
              placeholder="משפט לדוגמה (אופציונלי)"
              dir="ltr"
              className="h-10 w-full rounded-xl border border-white/[0.12] bg-[#080C10] px-3 text-sm text-[#EEF2F5]"
            />
            <button onClick={addWord} className="nexus-accent-bg flex h-10 items-center gap-1.5 rounded-xl px-5 text-xs font-semibold">
              <Plus className="h-4 w-4" />
              <span>הוסף מילה</span>
            </button>
          </div>

          <div className="nexus-surface divide-y divide-white/[0.06] overflow-hidden rounded-2xl">
            {words.map((w) => (
              <div key={w.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-display text-sm font-semibold text-[#EEF2F5]">{w.english}</span>
                    <span className="text-sm text-[#C8D3DC]">{w.hebrew}</span>
                  </div>
                  <div className="text-xs text-[#93A4B4]">
                    {w.category} · שליטה {w.mastery}/5
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => toggleDifficult(w.id)}
                    aria-label="סמן כקשה"
                    className={`flex h-8 w-8 items-center justify-center rounded-lg ${w.difficult ? 'text-amber-300' : 'text-[#6E7F91]'}`}
                  >
                    <Flag className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => deleteWord(w.id)}
                    aria-label="מחק מילה"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6E7F91] hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
