import React, { useMemo, useState } from 'react';
import { AudioLines, Mic, Play } from 'lucide-react';
import { NEXUS_APPS } from '../../data/appCatalog';
import { useNexus } from '../../hooks/useNexusStore';

interface SpeechRecLike {
  lang: string;
  interimResults: boolean;
  onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onerror: () => void;
  onend: () => void;
  start: () => void;
}

const EXAMPLES = [
  'פתח מוזיקה',
  'פתח פתקים',
  'הפעל טיימר 5',
  'Open Calculator',
  'Open Word Master',
  'Open Vault',
];

export const NexusVoiceApp: React.FC = () => {
  const { navigate, startTimer, notify, sfx } = useNexus();
  const [command, setCommand] = useState('');
  const [listening, setListening] = useState(false);
  const [log, setLog] = useState<string[]>([]);

  const speechCtor = useMemo(() => {
    const w = window as unknown as { SpeechRecognition?: new () => SpeechRecLike; webkitSpeechRecognition?: new () => SpeechRecLike };
    return w.SpeechRecognition || w.webkitSpeechRecognition || null;
  }, []);

  const execute = (raw: string) => {
    const text = raw.trim();
    if (!text) return;
    const low = text.toLowerCase();

    // Timer command (Hebrew or English)
    const timerMatch = low.match(/(?:timer|טיימר)\s*(\d+)/);
    if (timerMatch) {
      const mins = Math.max(1, Number(timerMatch[1]));
      startTimer(mins * 60);
      setLog((p) => [`הופעל טיימר של ${mins} דקות`, ...p.slice(0, 7)]);
      notify(`הופעל טיימר של ${mins} דקות.`, 'success');
      navigate('clock');
      return;
    }

    // App open match
    const match = NEXUS_APPS.find(
      (a) =>
        low.includes(a.titleEn.toLowerCase()) ||
        low.includes(a.titleHe.toLowerCase()) ||
        a.keywords.some((k) => low.includes(k.toLowerCase()))
    );
    if (match) {
      setLog((p) => [`נפתח: ${match.titleHe} (${match.titleEn})`, ...p.slice(0, 7)]);
      sfx('success');
      navigate(match.id);
      return;
    }

    setLog((p) => [`פקודה לא זוהתה: "${text}"`, ...p.slice(0, 7)]);
    sfx('error');
    notify('לא זוהתה פקודה תואמת. נסה לדוגמה: פתח פתקים או Start Timer 5', 'info');
  };

  const listen = () => {
    if (!speechCtor) {
      notify('זיהוי דיבור אינו זמין בדפדפן זה — השתמש בפקודות הטקסט למטה.', 'info');
      return;
    }
    try {
      const rec = new speechCtor();
      rec.lang = 'he-IL';
      rec.interimResults = false;
      setListening(true);
      rec.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript || '';
        setCommand(transcript);
        execute(transcript);
      };
      rec.onerror = () => {
        setListening(false);
        notify('זיהוי הדיבור לא הצליח או שאין חיבור Offline לשירות הדיבור. השתמש בפקודת טקסט.', 'info');
      };
      rec.onend = () => setListening(false);
      rec.start();
    } catch {
      setListening(false);
    }
  };

  return (
    <div className="nexus-view-enter mx-auto max-w-3xl space-y-6 px-4 py-6 sm:px-6">
      <div className="nexus-surface rounded-3xl p-6 text-center sm:p-8">
        <div className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border ${listening ? 'border-[var(--nexus-accent)] nexus-accent-soft nexus-accent-text' : 'border-white/[0.12] bg-white/[0.03] nexus-accent-text'}`}>
          <AudioLines className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-semibold text-[#EEF2F5]">NEXUS Voice</h2>
        <p className="mt-1.5 text-xs text-[#93A4B4]">
          {speechCtor
            ? 'זיהוי דיבור זמין במכשיר זה (ייתכן וידרוש חבילת שפה מקומית), ותמיד קיימת חלופת טקסט Offline מלאה.'
            : 'בדפדפן זה אין זיהוי דיבור Offline — הפקודות פועלות מיידית דרך שורת הטקסט.'}
        </p>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <input
            value={command}
            onChange={(e) => setCommand(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && execute(command)}
            placeholder="לדוגמה: פתח מוזיקה / Open Notes / Start Timer 5"
            className="h-12 flex-1 rounded-xl border border-white/[0.14] bg-[#080C10] px-4 text-sm text-[#EEF2F5] outline-none"
          />
          <button
            onClick={() => execute(command)}
            className="nexus-accent-bg flex h-12 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold"
          >
            <Play className="h-4 w-4" />
            <span>הפעל</span>
          </button>
          <button
            onClick={listen}
            className="flex h-12 items-center justify-center gap-2 rounded-xl border border-white/[0.14] px-4 text-sm text-[#EEF2F5]"
          >
            <Mic className="h-4 w-4 nexus-accent-text" />
            <span>{listening ? 'מאזין...' : 'דבר'}</span>
          </button>
        </div>

        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              onClick={() => {
                setCommand(ex);
                execute(ex);
              }}
              className="rounded-xl border border-white/[0.1] bg-white/[0.02] px-3 py-1.5 text-xs text-[#C8D3DC] hover:border-white/25"
            >
              {ex}
            </button>
          ))}
        </div>
      </div>

      {log.length > 0 && (
        <div className="nexus-surface rounded-2xl p-4">
          <h3 className="mb-2 text-xs font-semibold text-[#93A4B4]">פקודות אחרונות</h3>
          <div className="space-y-1.5 text-sm text-[#C8D3DC]">
            {log.map((l, i) => (
              <div key={i} className="border-b border-white/[0.05] pb-1.5 last:border-b-0">{l}</div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
