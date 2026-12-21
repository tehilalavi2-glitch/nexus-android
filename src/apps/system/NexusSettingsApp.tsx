import React, { useEffect, useRef, useState } from 'react';
import { Download, RotateCcw, Smartphone, Upload, Volume2, VolumeX } from 'lucide-react';
import { downloadAndroidStudioProjectZip } from '../../androidExport/nexusAndroidProject';
import { ConfirmModal } from '../../components/ui/CommonStates';
import { useNexus } from '../../hooks/useNexusStore';
import { AccentTheme, FontScale } from '../../types/nexus';
import { clearAllMediaBlobs, exportAllNexusJson, importAllNexusJson } from '../../utils/storage';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const NexusSettingsApp: React.FC = () => {
  const { settings, updateSettings, resetSettings, notify, sfx } = useNexus();
  const restoreRef = useRef<HTMLInputElement | null>(null);
  const [confirmResetAll, setConfirmResetAll] = useState(false);
  const [exportingZip, setExportingZip] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const accents: { id: AccentTheme; label: string; color: string }[] = [
    { id: 'turquoise', label: 'טורקיז זוהר', color: '#00D4C8' },
    { id: 'silver', label: 'כסף מטאלי', color: '#CBD5E1' },
    { id: 'sapphire', label: 'תכלת קרח', color: '#38BDF8' },
    { id: 'emerald', label: 'ירקן עמוק', color: '#10B981' },
  ];

  const scales: { id: FontScale; label: string }[] = [
    { id: 'small', label: 'קטן' },
    { id: 'normal', label: 'רגיל' },
    { id: 'large', label: 'גדול' },
  ];

  const handleBackup = () => {
    const json = exportAllNexusJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexus-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
    sfx('success');
    notify('קובץ הגיבוי המקומי הורד למכשיר.', 'success');
  };

  const handleRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importAllNexusJson(text);
    if (res.ok) {
      sfx('success');
      notify(`שוחזרו ${res.count} רכיבי נתונים. הדף ייטען מחדש.`, 'success');
      window.setTimeout(() => window.location.reload(), 900);
    } else {
      sfx('error');
      notify(res.error || 'שחזור הגיבוי נכשל.', 'error');
    }
    e.target.value = '';
  };

  const handleExportAndroid = async () => {
    setExportingZip(true);
    try {
      await downloadAndroidStudioProjectZip();
      sfx('success');
      notify('חבילת פרויקט Android Studio (Kotlin + Compose + Gradle, API 28) הורדה!', 'success');
    } catch {
      sfx('error');
      notify('שגיאה ביצירת חבילת ה-ZIP.', 'error');
    } finally {
      setExportingZip(false);
    }
  };

  const handleClearAllData = async () => {
    Object.keys(localStorage).forEach((k) => {
      if (k.startsWith('nexus_')) localStorage.removeItem(k);
    });
    await clearAllMediaBlobs();
    setConfirmResetAll(false);
    window.location.reload();
  };

  return (
    <div className="nexus-view-enter mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
      {/* Android Studio Native Project Export */}
      <section className="nexus-surface rounded-3xl p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Smartphone className="h-5 w-5 nexus-accent-text" />
              <h2 className="text-base font-semibold text-[#EEF2F5]">ייצוא פרויקט Android Native (Kotlin + Compose)</h2>
            </div>
            <p className="max-w-xl text-xs leading-relaxed text-[#93A4B4]">
              סביבה זו אינה יכולה להריץ Gradle או לקמפל קובץ APK ישירות. ניתן להוריד את חבילת פרויקט ה-Android Studio המלאה (<span className="font-mono-num">com.nexus.mydigitalworld</span>, API 28 / Android 9.0, Room, DataStore, MVVM, ללא הרשאת INTERNET) עם הוראות בנייה מדויקות ל-Debug ו-Release APK.
            </p>
          </div>
          <button
            onClick={handleExportAndroid}
            disabled={exportingZip}
            className="nexus-accent-bg flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-xs font-semibold disabled:opacity-60"
          >
            <Download className="h-4 w-4" />
            <span>{exportingZip ? 'יוצר ZIP...' : 'הורד פרויקט Android (.zip)'}</span>
          </button>
        </div>

        {installPrompt && (
          <div className="mt-4 flex items-center justify-between border-t border-white/[0.08] pt-4">
            <span className="text-xs text-[#C8D3DC]">ניתן להתקין את גרסת ה-Web כאפליקציית Offline (PWA) ישירות למסך הבית.</span>
            <button
              onClick={async () => {
                await installPrompt.prompt();
                await installPrompt.userChoice;
                setInstallPrompt(null);
              }}
              className="h-9 rounded-xl border border-white/[0.16] px-4 text-xs font-medium text-[#EEF2F5]"
            >
              התקן במכשיר
            </button>
          </div>
        )}
      </section>

      {/* Appearance */}
      <section className="nexus-surface space-y-5 rounded-3xl p-6">
        <h2 className="text-base font-semibold text-[#EEF2F5]">נראות ועיצוב</h2>

        <div>
          <label className="mb-2.5 block text-xs text-[#93A4B4]">ערכת צבע דגש</label>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {accents.map((a) => {
              const active = settings.accent === a.id;
              return (
                <button
                  key={a.id}
                  onClick={() => updateSettings({ accent: a.id })}
                  className={`flex h-12 items-center gap-2.5 rounded-xl border px-3 text-xs font-medium ${
                    active ? 'border-[var(--nexus-accent)] nexus-accent-soft text-[#EEF2F5]' : 'border-white/[0.1] bg-white/[0.02] text-[#C8D3DC]'
                  }`}
                >
                  <span className="h-4 w-4 shrink-0 rounded-full" style={{ backgroundColor: a.color }} />
                  <span>{a.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="mb-2.5 block text-xs text-[#93A4B4]">גודל טקסט במערכת</label>
          <div className="flex gap-2">
            {scales.map((s) => (
              <button
                key={s.id}
                onClick={() => updateSettings({ fontScale: s.id })}
                className={`h-10 flex-1 rounded-xl border text-xs font-medium ${
                  settings.fontScale === s.id ? 'border-transparent nexus-accent-bg font-semibold' : 'border-white/[0.1] text-[#C8D3DC]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-white/[0.08] pt-4">
          <div className="flex items-center gap-2.5">
            {settings.soundsEnabled ? <Volume2 className="h-4 w-4 nexus-accent-text" /> : <VolumeX className="h-4 w-4 text-[#93A4B4]" />}
            <div>
              <div className="text-sm font-medium text-[#EEF2F5]">צלילי ממשק מקומיים</div>
              <div className="text-xs text-[#93A4B4]">משוב קולי עדין בעת לחיצה, שמירה והתראות</div>
            </div>
          </div>
          <button
            onClick={() => updateSettings({ soundsEnabled: !settings.soundsEnabled })}
            className={`h-8 w-14 rounded-full border p-1 transition-colors ${
              settings.soundsEnabled ? 'border-transparent nexus-accent-bg' : 'border-white/[0.16] bg-white/[0.04]'
            }`}
            aria-label="הפעל או כבה צלילי ממשק"
          >
            <div className={`h-6 w-6 rounded-full transition-transform ${settings.soundsEnabled ? 'translate-x-[-24px] bg-[#05080B]' : 'bg-[#93A4B4]'}`} />
          </button>
        </div>
      </section>

      {/* Data Backup & Restore */}
      <section className="nexus-surface space-y-4 rounded-3xl p-6">
        <h2 className="text-base font-semibold text-[#EEF2F5]">ניהול נתונים, גיבוי ושחזור</h2>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleBackup}
            className="nexus-accent-bg flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold"
          >
            <Download className="h-4 w-4" />
            <span>ייצא גיבוי מקומי (JSON)</span>
          </button>
          <input ref={restoreRef} type="file" accept=".json,application/json" className="hidden" onChange={handleRestore} />
          <button
            onClick={() => restoreRef.current?.click()}
            className="flex h-10 items-center gap-2 rounded-xl border border-white/[0.14] px-4 text-xs text-[#EEF2F5] hover:bg-white/[0.06]"
          >
            <Upload className="h-4 w-4" />
            <span>שחזר מקובץ גיבוי</span>
          </button>
          <button
            onClick={resetSettings}
            className="flex h-10 items-center gap-2 rounded-xl border border-white/[0.14] px-4 text-xs text-[#C8D3DC] hover:bg-white/[0.06]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>איפוס הגדרות בלבד</span>
          </button>
        </div>

        <div className="border-t border-white/[0.08] pt-4">
          <button
            onClick={() => setConfirmResetAll(true)}
            className="h-9 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 text-xs font-medium text-rose-200 hover:bg-rose-500/20"
          >
            איפוס מלא ומחיקת כל הנתונים המקומיים
          </button>
        </div>
      </section>

      {/* About */}
      <section className="nexus-surface rounded-3xl p-6 text-xs leading-relaxed text-[#93A4B4]">
        <div className="font-display text-sm font-semibold tracking-[0.16em] text-[#EEF2F5]">NEXUS</div>
        <div className="mt-1">YOUR PERSONAL DIGITAL UNIVERSE · גרסה 1.0.0</div>
        <div className="mt-1 font-mono-num">com.nexus.mydigitalworld · API 28+ (Android 9.0)</div>
      </section>

      <ConfirmModal
        open={confirmResetAll}
        title="מחיקת כל הנתונים המקומיים"
        description="פעולה זו תמחק לצמיתות את כל הפתקים, המילים, ההרגלים, ההקלטות, התמונות, הקבצים והכספת שנשמרו במכשיר זה."
        confirmLabel="מחק הכל ואפס"
        onConfirm={handleClearAllData}
        onCancel={() => setConfirmResetAll(false)}
      />
    </div>
  );
};
