import React, { useRef } from 'react';
import { Check, Upload } from 'lucide-react';
import { NEXUS_APPS } from '../../data/appCatalog';
import { useNexus } from '../../hooks/useNexusStore';
import { AppId } from '../../types/nexus';
import { NexusIcon } from '../../components/ui/NexusIcon';

export const MySpaceApp: React.FC = () => {
  const { profile, updateProfile, navigate, notify } = useNexus();
  const avatarRef = useRef<HTMLInputElement | null>(null);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateProfile({ avatarUrl: reader.result });
        notify('תמונת הפרופיל עודכנה.', 'success');
      }
    };
    reader.readAsDataURL(file);
  };

  const togglePin = (id: AppId) => {
    const exists = profile.pinnedApps.includes(id);
    if (exists) {
      updateProfile({ pinnedApps: profile.pinnedApps.filter((x) => x !== id) });
    } else if (profile.pinnedApps.length >= 6) {
      notify('ניתן להצמיד עד 6 אפליקציות למסך הבית.', 'info');
    } else {
      updateProfile({ pinnedApps: [...profile.pinnedApps, id] });
    }
  };

  return (
    <div className="nexus-view-enter mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
      <div className="nexus-surface flex flex-col items-center gap-6 rounded-3xl p-6 sm:flex-row">
        <div className="relative">
          <img
            src={profile.avatarUrl}
            alt="תמונת פרופיל"
            referrerPolicy="no-referrer"
            className="h-24 w-24 rounded-2xl border border-white/[0.14] object-cover"
          />
          <input ref={avatarRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
          <button
            onClick={() => avatarRef.current?.click()}
            className="nexus-accent-bg mt-2 flex h-8 w-full items-center justify-center gap-1 rounded-xl text-[11px] font-semibold"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>שנה תמונה</span>
          </button>
        </div>

        <div className="w-full flex-1 space-y-3">
          <div>
            <label className="mb-1 block text-xs text-[#93A4B4]">שם תצוגה</label>
            <input
              value={profile.displayName}
              onChange={(e) => updateProfile({ displayName: e.target.value })}
              className="h-10 w-full rounded-xl border border-white/[0.12] bg-[#080C10] px-3 text-sm text-[#EEF2F5]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#93A4B4]">ברכה אישית במסך הבית</label>
            <input
              value={profile.greetingSubtitle}
              onChange={(e) => updateProfile({ greetingSubtitle: e.target.value })}
              className="h-10 w-full rounded-xl border border-white/[0.12] bg-[#080C10] px-3 text-sm text-[#EEF2F5]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#93A4B4]">תיאור קצר</label>
            <input
              value={profile.bio}
              onChange={(e) => updateProfile({ bio: e.target.value })}
              className="h-10 w-full rounded-xl border border-white/[0.12] bg-[#080C10] px-3 text-sm text-[#EEF2F5]"
            />
          </div>
        </div>
      </div>

      <div className="nexus-surface rounded-3xl p-6">
        <h2 className="text-base font-semibold text-[#EEF2F5]">קיצורי דרך מוצמדים למסך הבית</h2>
        <p className="mt-1 mb-4 text-xs text-[#93A4B4]">בחר עד 6 אפליקציות שיופיעו בחלק העליון של מסך הבית.</p>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {NEXUS_APPS.filter((a) => a.id !== 'space').map((app) => {
            const pinned = profile.pinnedApps.includes(app.id);
            return (
              <div
                key={app.id}
                className={`flex items-center justify-between gap-2 rounded-xl border p-3 ${
                  pinned ? 'border-[var(--nexus-accent)] nexus-accent-soft' : 'border-white/[0.08] bg-white/[0.02]'
                }`}
              >
                <button
                  onClick={() => navigate(app.id)}
                  className="flex min-w-0 items-center gap-2 text-right"
                >
                  <NexusIcon name={app.iconName} className="h-4 w-4 shrink-0 nexus-accent-text" />
                  <span className="truncate text-xs font-medium text-[#EEF2F5]">{app.titleHe}</span>
                </button>
                <button
                  onClick={() => togglePin(app.id)}
                  aria-label="הצמד למסך הבית"
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${
                    pinned ? 'border-transparent nexus-accent-bg' : 'border-white/[0.14] text-[#93A4B4]'
                  }`}
                >
                  {pinned ? <Check className="h-3.5 w-3.5" /> : '+'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
