import React, { useEffect, useState } from 'react';
import { Delete, Trash2 } from 'lucide-react';
import { useNexus } from '../../hooks/useNexusStore';
import { CalcHistoryItem } from '../../types/nexus';
import { loadLocal, makeId, saveLocal } from '../../utils/storage';

// Safe recursive-descent arithmetic evaluator (no eval / new Function)
function safeEvaluate(raw: string): number {
  const expr = raw
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/\s+/g, '');

  if (!expr || /[^0-9+\-*/().%]/.test(expr)) {
    throw new Error('ביטוי לא תקין');
  }

  let i = 0;

  const parseExpression = (): number => {
    let val = parseTerm();
    while (i < expr.length && (expr[i] === '+' || expr[i] === '-')) {
      const op = expr[i++];
      const right = parseTerm();
      val = op === '+' ? val + right : val - right;
    }
    return val;
  };

  const parseTerm = (): number => {
    let val = parseFactor();
    while (i < expr.length && (expr[i] === '*' || expr[i] === '/')) {
      const op = expr[i++];
      const right = parseFactor();
      if (op === '/') {
        if (right === 0) throw new Error('חלוקה באפס');
        val /= right;
      } else {
        val *= right;
      }
    }
    return val;
  };

  const parseFactor = (): number => {
    let sign = 1;
    while (expr[i] === '+' || expr[i] === '-') {
      if (expr[i] === '-') sign *= -1;
      i += 1;
    }

    let val: number;
    if (expr[i] === '(') {
      i += 1;
      val = parseExpression();
      if (expr[i] !== ')') throw new Error('סוגר חסר');
      i += 1;
    } else {
      const start = i;
      while (i < expr.length && /[0-9.]/.test(expr[i])) i += 1;
      if (start === i) throw new Error('מספר חסר');
      val = Number(expr.slice(start, i));
      if (!Number.isFinite(val)) throw new Error('מספר לא תקין');
    }

    while (expr[i] === '%') {
      val /= 100;
      i += 1;
    }

    return sign * val;
  };

  const result = parseExpression();
  if (i !== expr.length || !Number.isFinite(result)) {
    throw new Error('ביטוי לא תקין');
  }
  return Math.round(result * 1e10) / 1e10;
}

export const CalculatorApp: React.FC = () => {
  const { sfx, notify } = useNexus();
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState('0');
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<CalcHistoryItem[]>(() => loadLocal('nexus_calc_history', []));

  useEffect(() => {
    saveLocal('nexus_calc_history', history);
  }, [history]);

  const append = (token: string) => {
    setError(null);
    setExpression((prev) => prev + token);
    sfx('tap');
  };

  const clearAll = () => {
    setExpression('');
    setResult('0');
    setError(null);
    sfx('tap');
  };

  const backspace = () => {
    setError(null);
    setExpression((prev) => prev.slice(0, -1));
  };

  const calculate = () => {
    if (!expression.trim()) return;
    try {
      const val = safeEvaluate(expression);
      const formatted = String(val);
      setResult(formatted);
      setError(null);
      setHistory((prev) => [
        { id: makeId('calc'), expression, result: formatted, createdAt: new Date().toISOString() },
        ...prev.slice(0, 39),
      ]);
      setExpression(formatted);
      sfx('success');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'שגיאה בחישוב');
      sfx('error');
    }
  };

  const clearHistory = () => {
    setHistory([]);
    notify('היסטוריית החישובים נמחקה.', 'info');
  };

  const keys = [
    ['C', '(', ')', '÷'],
    ['7', '8', '9', '×'],
    ['4', '5', '6', '−'],
    ['1', '2', '3', '+'],
    ['0', '.', '%', '='],
  ];

  return (
    <div className="nexus-view-enter mx-auto grid max-w-4xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
      {/* Main Keypad */}
      <div className="nexus-surface rounded-3xl p-5 lg:col-span-7">
        <div className="mb-4 rounded-2xl border border-white/[0.08] bg-[#06090C] p-5 text-left" dir="ltr">
          <div className="min-h-[24px] truncate font-mono-num text-sm text-[#93A4B4]">
            {expression || ' '}
          </div>
          <div className="mt-2 truncate font-mono-num text-4xl font-semibold text-[#EEF2F5]">
            {error || result}
          </div>
        </div>

        <div className="mb-3 flex justify-end">
          <button
            onClick={backspace}
            aria-label="מחק תו"
            className="flex h-9 items-center gap-1.5 rounded-xl border border-white/[0.08] px-3 text-xs text-[#C8D3DC] hover:border-white/25"
          >
            <Delete className="h-4 w-4" />
            <span>מחיקה</span>
          </button>
        </div>

        <div className="grid gap-2.5" dir="ltr">
          {keys.map((row, rIdx) => (
            <div key={rIdx} className="grid grid-cols-4 gap-2.5">
              {row.map((k) => {
                const isEq = k === '=';
                const isOp = ['÷', '×', '−', '+', '%', '(', ')'].includes(k);
                const isClear = k === 'C';
                return (
                  <button
                    key={k}
                    onClick={() => (isEq ? calculate() : isClear ? clearAll() : append(k))}
                    className={`h-14 rounded-2xl font-mono-num text-lg font-semibold transition-transform active:scale-95 ${
                      isEq
                        ? 'nexus-accent-bg'
                        : isClear
                        ? 'bg-rose-500/15 text-rose-300 hover:bg-rose-500/25'
                        : isOp
                        ? 'border border-white/[0.1] bg-white/[0.06] nexus-accent-text hover:bg-white/[0.1]'
                        : 'border border-white/[0.08] bg-[#101720] text-[#EEF2F5] hover:bg-[#16202C]'
                    }`}
                  >
                    {k}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* History */}
      <div className="nexus-surface flex flex-col rounded-3xl p-5 lg:col-span-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#EEF2F5]">היסטוריית חישובים</h2>
          {history.length > 0 && (
            <button
              onClick={clearHistory}
              className="flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.1] px-2.5 text-xs text-[#93A4B4] hover:text-rose-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>נקה</span>
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="flex flex-1 items-center justify-center py-10 text-center text-sm text-[#93A4B4]">
            החישובים שתבצע יישמרו כאן אוטומטית.
          </div>
        ) : (
          <div className="max-h-[420px] space-y-2 overflow-y-auto pl-1">
            {history.map((h) => (
              <button
                key={h.id}
                onClick={() => {
                  setExpression(h.result);
                  setResult(h.result);
                }}
                className="w-full rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-left transition-colors hover:border-white/20"
                dir="ltr"
              >
                <div className="truncate font-mono-num text-xs text-[#93A4B4]">{h.expression}</div>
                <div className="mt-0.5 truncate font-mono-num text-lg font-semibold nexus-accent-text">= {h.result}</div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
