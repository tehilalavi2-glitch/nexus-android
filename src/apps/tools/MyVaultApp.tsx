import React, { useEffect, useMemo, useState } from 'react';
import { Check, Lock, Plus, Shield, Trash2 } from 'lucide-react';
import { useNexus } from '../../hooks/useNexusStore';
import { VaultEntry } from '../../types/nexus';
import {
  decryptVaultData,
  encryptVaultData,
  generateSaltB64,
  hashPin,
  isWebCryptoAvailable,
} from '../../utils/crypto';
import { loadLocal, makeId, saveLocal } from '../../utils/storage';

interface PinMeta {
  salt: string;
  hash: string;
  encrypted: boolean;
}

interface EncryptedPayload {
  cipherB64: string;
  ivB64: string;
  encrypted: boolean;
}

export const MyVaultApp: React.FC = () => {
  const { notify, refreshVaultPinState, sfx } = useNexus();
  const cryptoReady = useMemo(() => isWebCryptoAvailable(), []);

  const [pinMeta, setPinMeta] = useState<PinMeta | null>(() => loadLocal('nexus_vault_pin_meta', null));
  const [unlockedPin, setUnlockedPin] = useState<string | null>(null);
  const [entries, setEntries] = useState<VaultEntry[]>([]);
  const [pinInput, setPinInput] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');

  // Entry editor
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newKind, setNewKind] = useState<'note' | 'doc'>('note');

  // Auto-lock when leaving Vault component
  useEffect(() => {
    return () => {
      setUnlockedPin(null);
      setEntries([]);
    };
  }, []);

  const persistVaultEntries = async (pin: string, salt: string, nextEntries: VaultEntry[]) => {
    const json = JSON.stringify(nextEntries);
    const enc = await encryptVaultData(pin, salt, json);
    saveLocal('nexus_vault_payload', enc);
  };

  const setupPin = async () => {
    if (pinInput.length < 4) {
      notify('בחר קוד PIN של לפחות 4 ספרות.', 'error');
      return;
    }
    if (pinInput !== pinConfirm) {
      notify('שני הקודים אינם תואמים.', 'error');
      return;
    }
    const salt = generateSaltB64();
    const hash = await hashPin(pinInput, salt);
    const meta: PinMeta = { salt, hash, encrypted: cryptoReady };
    saveLocal('nexus_vault_pin_meta', meta);
    await persistVaultEntries(pinInput, salt, []);
    setPinMeta(meta);
    setUnlockedPin(pinInput);
    setEntries([]);
    setPinInput('');
    setPinConfirm('');
    refreshVaultPinState();
    sfx('success');
    notify('הכספת הוקמה ונעלתה באמצעות PIN אישי.', 'success');
  };

  const unlock = async () => {
    if (!pinMeta) return;
    const computed = await hashPin(pinInput, pinMeta.salt);
    if (computed !== pinMeta.hash) {
      sfx('error');
      notify('קוד PIN שגוי.', 'error');
      setPinInput('');
      return;
    }
    const payload = loadLocal<EncryptedPayload | null>('nexus_vault_payload', null);
    if (payload) {
      const plain = await decryptVaultData(pinInput, pinMeta.salt, payload.cipherB64, payload.ivB64, payload.encrypted);
      if (plain === null) {
        notify('שגיאה בפענוח הכספת.', 'error');
        return;
      }
      setEntries(JSON.parse(plain) as VaultEntry[]);
    } else {
      setEntries([]);
    }
    setUnlockedPin(pinInput);
    setPinInput('');
    sfx('success');
  };

  const lockVault = () => {
    setUnlockedPin(null);
    setEntries([]);
    setSelectedId(null);
    sfx('tap');
  };

  const addEntry = async () => {
    if (!unlockedPin || !pinMeta) return;
    const e: VaultEntry = {
      id: makeId('vlt'),
      title: newTitle.trim() || (newKind === 'note' ? 'פתק פרטי חדש' : 'מסמך פרטי חדש'),
      kind: newKind,
      body: '',
      updatedAt: new Date().toISOString(),
    };
    const next = [e, ...entries];
    setEntries(next);
    setSelectedId(e.id);
    setNewTitle('');
    await persistVaultEntries(unlockedPin, pinMeta.salt, next);
    sfx('success');
  };

  const updateEntry = async (id: string, patch: Partial<VaultEntry>) => {
    if (!unlockedPin || !pinMeta) return;
    const next = entries.map((item) =>
      item.id === id ? { ...item, ...patch, updatedAt: new Date().toISOString() } : item
    );
    setEntries(next);
    await persistVaultEntries(unlockedPin, pinMeta.salt, next);
  };

  const deleteEntry = async (id: string) => {
    if (!unlockedPin || !pinMeta) return;
    const next = entries.filter((item) => item.id !== id);
    setEntries(next);
    if (selectedId === id) setSelectedId(null);
    await persistVaultEntries(unlockedPin, pinMeta.salt, next);
    notify('נמחק מהכספת.', 'info');
  };

  const activeEntry = entries.find((e) => e.id === selectedId) || null;

  if (!pinMeta) {
    return (
      <div className="nexus-view-enter mx-auto max-w-md px-4 py-10">
        <div className="nexus-surface space-y-5 rounded-3xl p-6 text-center">
          <div className="nexus-accent-soft nexus-accent-text mx-auto flex h-14 w-14 items-center justify-center rounded-2xl">
            <Shield className="h-7 w-7" />
          </div>
          <h2 className="text-xl font-semibold text-[#EEF2F5]">הגדרת הכספת האישית</h2>
          <p className="text-xs leading-relaxed text-[#93A4B4]">
            {cryptoReady
              ? 'הנתונים בכספת מוצפנים מקומית באמצעות Web Crypto (AES-GCM 256-bit) ונפתחים רק עם קוד ה-PIN שלך. אין שחזור סיסמה בענן.'
              : 'דפדפן זה אינו חושף Web Crypto API — הכספת מוגנת בנעילת PIN מקומית בלבד ואינה מוצפנת קריפטוגרפית.'}
          </p>
          <input
            type="password"
            inputMode="numeric"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 8))}
            placeholder="קוד PIN (לפחות 4 ספרות)"
            className="h-12 w-full rounded-xl border border-white/[0.14] bg-[#080C10] text-center font-mono-num text-lg tracking-widest text-[#EEF2F5]"
          />
          <input
            type="password"
            inputMode="numeric"
            value={pinConfirm}
            onChange={(e) => setPinConfirm(e.target.value.replace(/\D/g, '').slice(0, 8))}
            placeholder="אישור קוד PIN"
            className="h-12 w-full rounded-xl border border-white/[0.14] bg-[#080C10] text-center font-mono-num text-lg tracking-widest text-[#EEF2F5]"
          />
          <button onClick={setupPin} className="nexus-accent-bg h-11 w-full rounded-xl text-sm font-semibold">
            צור כספת ונעל
          </button>
        </div>
      </div>
    );
  }

  if (!unlockedPin) {
    return (
      <div className="nexus-view-enter mx-auto max-w-md px-4 py-10">
        <div className="nexus-surface space-y-5 rounded-3xl p-6 text-center">
          <div className="nexus-accent-soft nexus-accent-text mx-auto flex h-14 w-14 items-center justify-center rounded-2xl">
            <Lock className="h-7 w-7" />
          </div>
          <h2 className="text-xl font-semibold text-[#EEF2F5]">הכספת נעולה</h2>
          <p className="text-xs text-[#93A4B4]">הכספת ננעלת אוטומטית בכל יציאה מהמסך.</p>
          <input
            type="password"
            inputMode="numeric"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 8))}
            onKeyDown={(e) => e.key === 'Enter' && unlock()}
            placeholder="הזן קוד PIN"
            className="h-12 w-full rounded-xl border border-white/[0.14] bg-[#080C10] text-center font-mono-num text-xl tracking-[0.3em] text-[#EEF2F5]"
          />
          <button onClick={unlock} className="nexus-accent-bg h-11 w-full rounded-xl text-sm font-semibold">
            פתח כספת
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="nexus-view-enter mx-auto grid max-w-5xl grid-cols-1 gap-5 px-4 py-6 sm:px-6 lg:grid-cols-12">
      <div className="space-y-3 lg:col-span-4">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-300">
            <Check className="h-3.5 w-3.5" />
            {pinMeta.encrypted ? 'פתוח · מוצפן AES-GCM' : 'פתוח · נעול PIN'}
          </span>
          <button
            onClick={lockVault}
            className="flex h-9 items-center gap-1.5 rounded-xl border border-white/[0.12] px-3 text-xs text-[#EEF2F5]"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>נעל כעת</span>
          </button>
        </div>

        <div className="nexus-surface space-y-2 rounded-2xl p-3">
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="כותרת חדשה..."
            className="h-9 w-full rounded-xl border border-white/[0.1] bg-[#080C10] px-3 text-xs text-[#EEF2F5]"
          />
          <div className="flex gap-2">
            <button onClick={() => setNewKind('note')} className={`h-8 flex-1 rounded-lg text-xs ${newKind === 'note' ? 'nexus-accent-bg font-semibold' : 'border border-white/[0.1] text-[#C8D3DC]'}`}>פתק פרטי</button>
            <button onClick={() => setNewKind('doc')} className={`h-8 flex-1 rounded-lg text-xs ${newKind === 'doc' ? 'nexus-accent-bg font-semibold' : 'border border-white/[0.1] text-[#C8D3DC]'}`}>מסמך</button>
          </div>
          <button onClick={addEntry} className="nexus-accent-bg flex h-9 w-full items-center justify-center gap-1 rounded-xl text-xs font-semibold">
            <Plus className="h-3.5 w-3.5" />
            <span>הוסף לכספת</span>
          </button>
        </div>

        <div className="space-y-2">
          {entries.map((item) => (
            <button
              key={item.id}
              onClick={() => setSelectedId(item.id)}
              className={`w-full rounded-xl border p-3 text-right ${selectedId === item.id ? 'border-[var(--nexus-accent)] nexus-accent-soft' : 'border-white/[0.08] bg-[#0C1116]'}`}
            >
              <div className="truncate text-sm font-medium text-[#EEF2F5]">{item.title}</div>
              <div className="text-[11px] text-[#93A4B4]">{item.kind === 'note' ? 'פתק פרטי' : 'מסמך'}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="lg:col-span-8">
        {!activeEntry ? (
          <div className="nexus-surface flex min-h-[300px] items-center justify-center rounded-3xl p-6 text-sm text-[#93A4B4]">
            בחר פריט או צור פתק/מסמך פרטי חדש בתוך הכספת.
          </div>
        ) : (
          <div className="nexus-surface flex min-h-[380px] flex-col rounded-3xl p-5">
            <div className="mb-3 flex items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
              <input
                value={activeEntry.title}
                onChange={(e) => updateEntry(activeEntry.id, { title: e.target.value })}
                className="flex-1 bg-transparent text-lg font-semibold text-[#EEF2F5] outline-none"
              />
              <button
                onClick={() => deleteEntry(activeEntry.id)}
                aria-label="מחק פריט"
                className="text-[#93A4B4] hover:text-rose-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <textarea
              value={activeEntry.body}
              onChange={(e) => updateEntry(activeEntry.id, { body: e.target.value })}
              placeholder="התוכן נשמר ומוצפן מקומית בכל הקלדה..."
              className="flex-1 resize-none bg-transparent text-sm leading-relaxed text-[#D8E1E8] outline-none"
            />
          </div>
        )}
      </div>
    </div>
  );
};
