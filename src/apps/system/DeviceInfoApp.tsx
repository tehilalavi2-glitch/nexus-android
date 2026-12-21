import React, { useEffect, useState } from 'react';
import { Battery, Cpu, HardDrive, ShieldCheck } from 'lucide-react';
import { formatBytes, getLocalStorageBytes } from '../../utils/storage';

interface BatteryManagerLike {
  level: number;
  charging: boolean;
  addEventListener: (ev: string, fn: () => void) => void;
  removeEventListener: (ev: string, fn: () => void) => void;
}

export const DeviceInfoApp: React.FC = () => {
  const [battery, setBattery] = useState<{ level: number; charging: boolean } | null>(null);
  const [storage, setStorage] = useState<{ usage: number; quota: number } | null>(null);
  const [micPerm, setMicPerm] = useState<string>('לא נבדק');
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const localBytes = getLocalStorageBytes();

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    const nav = navigator as unknown as {
      getBattery?: () => Promise<BatteryManagerLike>;
      storage?: { estimate: () => Promise<{ usage?: number; quota?: number }> };
      permissions?: { query: (q: { name: PermissionName }) => Promise<{ state: string }> };
    };

    if (nav.getBattery) {
      nav.getBattery().then((b) => {
        const update = () => setBattery({ level: Math.round(b.level * 100), charging: b.charging });
        update();
        b.addEventListener('levelchange', update);
        b.addEventListener('chargingchange', update);
      }).catch(() => undefined);
    }

    if (nav.storage && nav.storage.estimate) {
      nav.storage.estimate().then((est) => {
        setStorage({ usage: est.usage || 0, quota: est.quota || 0 });
      }).catch(() => undefined);
    }

    if (nav.permissions && nav.permissions.query) {
      nav.permissions.query({ name: 'microphone' as PermissionName })
        .then((res) => setMicPerm(res.state === 'granted' ? 'אושר' : res.state === 'denied' ? 'נדחה' : 'תשאל בעת שימוש'))
        .catch(() => setMicPerm('לא נתמך בדפדפן זה'));
    }

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const navAny = navigator as unknown as { deviceMemory?: number; hardwareConcurrency?: number };

  const rows: { label: string; value: string }[] = [
    { label: 'דגם יעד (Target Device)', value: 'OIL SKY M303 Pro · Android 9.0 (API 28)' },
    { label: 'פלטפורמה נוכחית', value: navigator.platform || 'לא זמין' },
    { label: 'ליבות מעבד מדווחות', value: navAny.hardwareConcurrency ? `${navAny.hardwareConcurrency} ליבות` : 'לא דווח על ידי הדפדפן' },
    { label: 'זיכרון RAM משוער', value: navAny.deviceMemory ? `${navAny.deviceMemory} GB` : 'לא דווח על ידי הדפדפן' },
    { label: 'רזולוציית מסך', value: `${window.screen.width} × ${window.screen.height} (DPR ${window.devicePixelRatio || 1})` },
    { label: 'שפת מערכת', value: navigator.language || 'he' },
    { label: 'חיבור רשת נוכחי', value: isOnline ? 'מקוון (לא נדרש ל-NEXUS)' : 'מנותק — מצב Offline מלא' },
    { label: 'גרסת NEXUS', value: '1.0.0 · com.nexus.mydigitalworld' },
  ];

  const storagePct = storage && storage.quota > 0 ? Math.min(100, (storage.usage / storage.quota) * 100) : 0;

  return (
    <div className="nexus-view-enter mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
      {/* Hardware summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="nexus-surface rounded-2xl p-5">
          <div className="mb-3 flex items-center gap-2 text-xs text-[#93A4B4]">
            <Battery className="h-4 w-4 nexus-accent-text" />
            <span>מצב סוללה</span>
          </div>
          <div className="font-mono-num text-3xl font-semibold text-[#EEF2F5]">
            {battery ? `${battery.level}%` : 'לא זמין'}
          </div>
          <div className="mt-1 text-xs text-[#93A4B4]">
            {battery ? (battery.charging ? 'בטעינה כעת' : 'פועל על סוללה') : 'Battery API אינו חשוף בדפדפן זה'}
          </div>
        </div>

        <div className="nexus-surface rounded-2xl p-5">
          <div className="mb-3 flex items-center gap-2 text-xs text-[#93A4B4]">
            <HardDrive className="h-4 w-4 nexus-accent-text" />
            <span>אחסון מקומי של NEXUS</span>
          </div>
          <div className="font-mono-num text-3xl font-semibold text-[#EEF2F5]">
            {formatBytes(storage?.usage || localBytes)}
          </div>
          {storage && storage.quota > 0 ? (
            <div className="mt-2">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                <div className="h-full" style={{ width: `${Math.max(1, storagePct)}%`, backgroundColor: 'var(--nexus-accent)' }} />
              </div>
              <div className="mt-1 text-xs text-[#93A4B4]">מכסה זמינה: {formatBytes(storage.quota)}</div>
            </div>
          ) : (
            <div className="mt-1 text-xs text-[#93A4B4]">נתוני LocalStorage בלבד</div>
          )}
        </div>

        <div className="nexus-surface rounded-2xl p-5">
          <div className="mb-3 flex items-center gap-2 text-xs text-[#93A4B4]">
            <ShieldCheck className="h-4 w-4 nexus-accent-text" />
            <span>הרשאות מיקרופון</span>
          </div>
          <div className="text-xl font-semibold text-[#EEF2F5]">{micPerm}</div>
          <div className="mt-1 text-xs text-[#93A4B4]">ללא הרשאות אינטרנט או מעקב ענן</div>
        </div>
      </div>

      {/* Real system table */}
      <div className="nexus-surface overflow-hidden rounded-3xl">
        <div className="flex items-center gap-2 border-b border-white/[0.08] px-5 py-4">
          <Cpu className="h-4 w-4 nexus-accent-text" />
          <h2 className="text-sm font-semibold text-[#EEF2F5]">נתוני מכשיר וסביבת הרצה אמיתיים</h2>
        </div>
        <div className="divide-y divide-white/[0.06]">
          {rows.map((r) => (
            <div key={r.label} className="flex flex-col justify-between gap-1 px-5 py-3.5 sm:flex-row sm:items-center">
              <span className="text-xs text-[#93A4B4]">{r.label}</span>
              <span className="font-mono-num text-xs text-[#EEF2F5]">{r.value}</span>
            </div>
          ))}
        </div>
      </div>

      <p className="text-xs leading-relaxed text-[#93A4B4]">
        כל הנתונים במסך זה נמשכים בזמן אמת מה-API של הדפדפן/מערכת. נתונים שאינם חשופים בסביבת הרצה זו מוצגים כ&ldquo;לא זמין&rdquo; ואינם מומצאים. בגרסת ה-Android הנייטיבית (Kotlin) הנתונים נמשכים ישירות מ-Build, BatteryManager, StatFs ו-ActivityManager.
      </p>
    </div>
  );
};
