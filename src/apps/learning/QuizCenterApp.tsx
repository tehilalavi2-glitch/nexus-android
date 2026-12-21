import React, { useEffect, useState } from 'react';
import { ClipboardCheck, Plus, Trash2 } from 'lucide-react';
import { INITIAL_QUIZZES } from '../../data/appCatalog';
import { useNexus } from '../../hooks/useNexusStore';
import { QuizItem, QuizQuestion } from '../../types/nexus';
import { loadLocal, makeId, saveLocal } from '../../utils/storage';

export const QuizCenterApp: React.FC = () => {
  const { notify, bumpStat, sfx } = useNexus();
  const [quizzes, setQuizzes] = useState<QuizItem[]>(() => loadLocal('nexus_quizzes', INITIAL_QUIZZES));
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  // Runner state
  const [answers, setAnswers] = useState<Record<string, string | number | boolean>>({});
  const [submitted, setSubmitted] = useState(false);

  // Creator form
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('כללי');
  const [qType, setQType] = useState<'mcq' | 'tf' | 'open'>('mcq');
  const [qPrompt, setQPrompt] = useState('');
  const [opt0, setOpt0] = useState('');
  const [opt1, setOpt1] = useState('');
  const [opt2, setOpt2] = useState('');
  const [opt3, setOpt3] = useState('');
  const [correctIdx, setCorrectIdx] = useState(0);
  const [correctBool, setCorrectBool] = useState(true);
  const [sampleAns, setSampleAns] = useState('');
  const [draftQs, setDraftQs] = useState<QuizQuestion[]>([]);

  useEffect(() => {
    saveLocal('nexus_quizzes', quizzes);
  }, [quizzes]);

  const activeQuiz = quizzes.find((q) => q.id === activeQuizId) || null;

  const addDraftQuestion = () => {
    if (!qPrompt.trim()) return;
    if (qType === 'mcq') {
      const options = [opt0, opt1, opt2, opt3].map((o) => o.trim()).filter(Boolean);
      if (options.length < 2) {
        notify('הזן לפחות 2 תשובות אפשריות.', 'error');
        return;
      }
      setDraftQs((prev) => [
        ...prev,
        { id: makeId('q'), type: 'mcq', prompt: qPrompt.trim(), options, correctIndex: Math.min(correctIdx, options.length - 1) },
      ]);
      setOpt0(''); setOpt1(''); setOpt2(''); setOpt3('');
    } else if (qType === 'tf') {
      setDraftQs((prev) => [...prev, { id: makeId('q'), type: 'tf', prompt: qPrompt.trim(), correctBool }]);
    } else {
      setDraftQs((prev) => [...prev, { id: makeId('q'), type: 'open', prompt: qPrompt.trim(), sampleAnswer: sampleAns.trim() }]);
      setSampleAns('');
    }
    setQPrompt('');
    sfx('tap');
  };

  const saveNewQuiz = () => {
    if (!title.trim() || draftQs.length === 0) {
      notify('הזן כותרת והוסף לפחות שאלה אחת.', 'error');
      return;
    }
    const created: QuizItem = {
      id: makeId('qz'),
      title: title.trim(),
      category: category.trim() || 'כללי',
      questions: draftQs,
      createdAt: new Date().toISOString(),
    };
    setQuizzes((prev) => [created, ...prev]);
    setCreating(false);
    setTitle('');
    setDraftQs([]);
    sfx('success');
    notify('החידון נשמר!', 'success');
  };

  const startQuiz = (id: string) => {
    setActiveQuizId(id);
    setAnswers({});
    setSubmitted(false);
  };

  const gradeQuiz = () => {
    if (!activeQuiz) return;
    let closedTotal = 0;
    let closedCorrect = 0;
    activeQuiz.questions.forEach((q) => {
      if (q.type === 'mcq') {
        closedTotal += 1;
        if (answers[q.id] === q.correctIndex) closedCorrect += 1;
      } else if (q.type === 'tf') {
        closedTotal += 1;
        if (answers[q.id] === q.correctBool) closedCorrect += 1;
      }
    });
    const pct = closedTotal > 0 ? Math.round((closedCorrect / closedTotal) * 100) : 100;
    setQuizzes((prev) =>
      prev.map((qz) =>
        qz.id === activeQuiz.id ? { ...qz, bestScore: Math.max(qz.bestScore || 0, pct) } : qz
      )
    );
    setSubmitted(true);
    bumpStat('totalQuizzesCompleted', 1);
    sfx('success');
  };

  if (activeQuiz) {
    let closedTotal = 0;
    let closedCorrect = 0;
    if (submitted) {
      activeQuiz.questions.forEach((q) => {
        if (q.type === 'mcq') { closedTotal += 1; if (answers[q.id] === q.correctIndex) closedCorrect += 1; }
        if (q.type === 'tf') { closedTotal += 1; if (answers[q.id] === q.correctBool) closedCorrect += 1; }
      });
    }

    return (
      <div className="nexus-view-enter mx-auto max-w-3xl space-y-5 px-4 py-6 sm:px-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-[#EEF2F5]">{activeQuiz.title}</h2>
            <p className="text-xs text-[#93A4B4]">{activeQuiz.category} · {activeQuiz.questions.length} שאלות</p>
          </div>
          <button
            onClick={() => setActiveQuizId(null)}
            className="h-9 rounded-xl border border-white/[0.12] px-4 text-xs text-[#C8D3DC]"
          >
            חזרה לרשימה
          </button>
        </div>

        {submitted && (
          <div className="nexus-surface rounded-2xl p-5 text-center">
            <div className="font-mono-num text-3xl font-semibold nexus-accent-text">
              {closedCorrect}/{closedTotal} שאלות סגורות נכונות
            </div>
            <p className="mt-1 text-xs text-[#93A4B4]">שאלות פתוחות מוצגות להשוואה עצמית עם התשובה לדוגמה.</p>
          </div>
        )}

        <div className="space-y-4">
          {activeQuiz.questions.map((q, idx) => (
            <div key={q.id} className="nexus-surface space-y-3 rounded-2xl p-5">
              <div className="text-sm font-semibold text-[#EEF2F5]">
                {idx + 1}. {q.prompt}
              </div>

              {q.type === 'mcq' && q.options && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {q.options.map((opt, oi) => {
                    const selected = answers[q.id] === oi;
                    const right = oi === q.correctIndex;
                    const cls = submitted
                      ? right
                        ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200'
                        : selected
                        ? 'border-rose-400 bg-rose-500/15 text-rose-200'
                        : 'border-white/[0.06] text-[#93A4B4]'
                      : selected
                      ? 'border-[var(--nexus-accent)] nexus-accent-soft text-[#EEF2F5]'
                      : 'border-white/[0.1] bg-white/[0.02] text-[#C8D3DC] hover:border-white/25';
                    return (
                      <button
                        key={oi}
                        disabled={submitted}
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                        className={`rounded-xl border p-3 text-right text-sm ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              )}

              {q.type === 'tf' && (
                <div className="flex gap-2">
                  {[{ label: 'נכון', v: true }, { label: 'לא נכון', v: false }].map(({ label, v }) => {
                    const selected = answers[q.id] === v;
                    const right = v === q.correctBool;
                    const cls = submitted
                      ? right
                        ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200'
                        : selected
                        ? 'border-rose-400 bg-rose-500/15 text-rose-200'
                        : 'border-white/[0.06] text-[#93A4B4]'
                      : selected
                      ? 'border-[var(--nexus-accent)] nexus-accent-soft text-[#EEF2F5]'
                      : 'border-white/[0.1] text-[#C8D3DC]';
                    return (
                      <button
                        key={label}
                        disabled={submitted}
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: v }))}
                        className={`h-10 flex-1 rounded-xl border text-sm ${cls}`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              )}

              {q.type === 'open' && (
                <div className="space-y-2">
                  <textarea
                    disabled={submitted}
                    value={(answers[q.id] as string) || ''}
                    onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                    placeholder="כתוב את תשובתך..."
                    className="min-h-[80px] w-full rounded-xl border border-white/[0.1] bg-[#080C10] p-3 text-sm text-[#EEF2F5]"
                  />
                  {submitted && q.sampleAnswer && (
                    <p className="text-xs text-[#93A4B4]">תשובה לדוגמה: {q.sampleAnswer}</p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {!submitted ? (
          <button onClick={gradeQuiz} className="nexus-accent-bg h-12 w-full rounded-2xl text-sm font-semibold">
            סיום וניקוד אוטומטי
          </button>
        ) : (
          <button onClick={() => startQuiz(activeQuiz.id)} className="h-11 w-full rounded-2xl border border-white/[0.14] text-sm text-[#EEF2F5]">
            פתור מחדש
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="nexus-view-enter mx-auto max-w-5xl space-y-5 px-4 py-6 sm:px-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-[#EEF2F5]">מרכז חידונים ומבחנים</h2>
          <p className="text-xs text-[#93A4B4]">צור חידונים אישיים עם שאלות אמריקאיות, נכון/לא נכון ושאלות פתוחות.</p>
        </div>
        <button
          onClick={() => setCreating((v) => !v)}
          className="nexus-accent-bg flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold"
        >
          <Plus className="h-4 w-4" />
          <span>{creating ? 'ביטול' : 'חידון חדש'}</span>
        </button>
      </div>

      {creating && (
        <div className="nexus-surface space-y-4 rounded-3xl p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="שם החידון..."
              className="h-10 rounded-xl border border-white/[0.12] bg-[#080C10] px-3 text-sm text-[#EEF2F5]"
            />
            <input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="קטגוריה..."
              className="h-10 rounded-xl border border-white/[0.12] bg-[#080C10] px-3 text-sm text-[#EEF2F5]"
            />
          </div>

          <div className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#080C10] p-4">
            <div className="flex gap-2">
              {([
                { id: 'mcq', label: 'אמריקאית' },
                { id: 'tf', label: 'נכון / לא נכון' },
                { id: 'open', label: 'פתוחה' },
              ] as const).map((t) => (
                <button
                  key={t.id}
                  onClick={() => setQType(t.id)}
                  className={`h-8 rounded-lg px-3 text-xs ${qType === t.id ? 'nexus-accent-bg font-semibold' : 'border border-white/[0.1] text-[#C8D3DC]'}`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <input
              value={qPrompt}
              onChange={(e) => setQPrompt(e.target.value)}
              placeholder="נוסח השאלה..."
              className="h-10 w-full rounded-xl border border-white/[0.12] bg-[#0C1116] px-3 text-sm text-[#EEF2F5]"
            />
            {qType === 'mcq' && (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {[opt0, opt1, opt2, opt3].map((val, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input type="radio" checked={correctIdx === i} onChange={() => setCorrectIdx(i)} aria-label="תשובה נכונה" />
                    <input
                      value={val}
                      onChange={(e) => [setOpt0, setOpt1, setOpt2, setOpt3][i](e.target.value)}
                      placeholder={`אפשרות ${i + 1}`}
                      className="h-9 flex-1 rounded-lg border border-white/[0.1] bg-[#0C1116] px-2.5 text-xs text-[#EEF2F5]"
                    />
                  </div>
                ))}
              </div>
            )}
            {qType === 'tf' && (
              <div className="flex gap-2">
                <button onClick={() => setCorrectBool(true)} className={`h-9 flex-1 rounded-lg text-xs ${correctBool ? 'nexus-accent-bg font-semibold' : 'border border-white/[0.1] text-[#C8D3DC]'}`}>התשובה: נכון</button>
                <button onClick={() => setCorrectBool(false)} className={`h-9 flex-1 rounded-lg text-xs ${!correctBool ? 'nexus-accent-bg font-semibold' : 'border border-white/[0.1] text-[#C8D3DC]'}`}>התשובה: לא נכון</button>
              </div>
            )}
            {qType === 'open' && (
              <input
                value={sampleAns}
                onChange={(e) => setSampleAns(e.target.value)}
                placeholder="תשובה לדוגמה..."
                className="h-9 w-full rounded-lg border border-white/[0.1] bg-[#0C1116] px-3 text-xs text-[#EEF2F5]"
              />
            )}
            <button onClick={addDraftQuestion} className="h-9 rounded-xl border border-white/[0.14] px-4 text-xs text-[#EEF2F5]">
              + הוסף שאלה לחידון ({draftQs.length})
            </button>
          </div>

          <button onClick={saveNewQuiz} className="nexus-accent-bg h-10 rounded-xl px-6 text-sm font-semibold">
            שמור חידון
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {quizzes.map((qz) => (
          <div key={qz.id} className="nexus-surface flex flex-col justify-between rounded-2xl p-5">
            <div>
              <div className="nexus-accent-soft nexus-accent-text mb-3 flex h-10 w-10 items-center justify-center rounded-xl">
                <ClipboardCheck className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-[#EEF2F5]">{qz.title}</h3>
              <p className="mt-1 text-xs text-[#93A4B4]">
                {qz.category} · {qz.questions.length} שאלות
                {qz.bestScore !== undefined ? ` · שיא ${qz.bestScore}%` : ''}
              </p>
            </div>
            <div className="mt-5 flex items-center gap-2">
              <button onClick={() => startQuiz(qz.id)} className="nexus-accent-bg h-9 flex-1 rounded-xl text-xs font-semibold">
                התחל חידון
              </button>
              <button
                onClick={() => setQuizzes((prev) => prev.filter((item) => item.id !== qz.id))}
                aria-label="מחק חידון"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.1] text-[#93A4B4] hover:text-rose-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
