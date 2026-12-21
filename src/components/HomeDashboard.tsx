import React, { useMemo, useState } from 'react';
import { ArrowUpLeft, Mic, Search, Settings, Shield, Trophy } from 'lucide-react';
import { CATEGORY_LABELS, NEXUS_APPS } from '../data/appCatalog';
import { useNexus } from '../hooks/useNexusStore';
import { AppCategory } from '../types/nexus';
import { NexusIcon } from './ui/NexusIcon';

export const HomeDashboard: React.FC = () => {
  const { now, profile, recentApps, navigate, setSearchOpen, activeWallpaperUrl } = useNexus();
  const [selectedCategory, setSelectedCategory] = useState<'all' | AppCategory>('all');

  const timeString = useMemo(() => {
    const h = String(now.getHours()).padStart(2, '0');
    const m = String(now.getMinutes()).padStart(2, '0');
    return `${h}:${m}`;
  }, [now]);

  const secondsString = String(now.getSeconds()).padStart(2, '0');

  const dateString = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('he-IL', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(now);
    } catch {
      return now.toLocaleDateString();
    }
  }, [now]);

  const greeting = useMemo(() => {
    const hr = now.getHours();
    if (hr < 12) return 'בוקר טוב';
    if (hr < 17) return 'צהריים טובים';
    if (hr < 21) return 'ערב טוב';
    return 'לילה טוב';
  }, [now]);

  const recentDefs = useMemo(
    () => recentApps.map((id) => NEXUS_APPS.find((a) => a.id === id)).filter(Boolean) as typeof NEXUS_APPS,
    [recentApps]
  );

  const pinnedDefs = useMemo(
    () => profile.pinnedApps.map((id) => NEXUS_APPS.find((a) => a.id === id)).filter(Boolean) as typeof NEXUS_APPS,
    [profile.pinnedApps]
  );

  const filteredApps = useMemo(() => {
    if (selectedCategory === 'all') return NEXUS_APPS;
    return NEXUS_APPS.filter((a) => a.category === selectedCategory);
  }, [selectedCategory]);

  const categories: ('all' | AppCategory)[] = ['all', 'daily', 'media', 'learning', 'creative', 'system', 'tools'];

  return (
    <div className="nexus-view-enter mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6 sm:py-8">
      {/* Hero Control Panel */}
      <section className="relative overflow-hidden rounded-3xl border border-white/[0.1] bg-[#090D12]">
        <img
          src={activeWallpaperUrl}
          alt="רקע NEXUS"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#06090C]/95 via-[#06090C]/65 to-[#06090C]/45" />

        <div className="relative grid grid-cols-1 items-end gap-8 p-6 sm:p-8 lg:grid-cols-12">
          {/* Clock & Identity */}
          <div className="lg:col-span-7">
            <div className="font-display text-xs font-medium tracking-[0.22em] text-[#C8D3DC]">
              YOUR PERSONAL DIGITAL UNIVERSE
            </div>
            <div className="mt-4 flex items-baseline gap-2" dir="ltr">
              <span className="font-mono-num text-5xl font-semibold tracking-tight text-[#EEF2F5] sm:text-7xl">
                {timeString}
              </span>
              <span className="font-mono-num text-lg font-medium nexus-accent-text sm:text-2xl">
                :{secondsString}
              </span>
            </div>
            <p className="mt-2 text-sm text-[#C8D3DC]">{dateString}</p>
            <h1 className="mt-5 text-xl font-semibold text-[#EEF2F5] sm:text-2xl">
              {greeting}, {profile.displayName}
            </h1>
            <p className="mt-1 text-sm text-[#93A4B4]">{profile.greetingSubtitle}</p>
          </div>

          {/* Quick Shortcuts Center */}
          <div className="flex flex-col gap-3 lg:col-span-5">
            <button
              onClick={() => setSearchOpen(true)}
              className="nexus-focus flex h-12 w-full items-center gap-3 rounded-2xl border border-white/[0.14] bg-[#0B1117]/80 px-4 text-sm text-[#93A4B4] backdrop-blur-md transition-colors hover:border-white/30 hover:text-[#EEF2F5]"
            >
              <Search className="h-4 w-4 shrink-0" />
              <span className="flex-1 text-right">חיפוש מהיר ב-18 האפליקציות ובכלים...</span>
              <span className="hidden font-mono-num text-xs text-[#6E7F91] sm:inline">Ctrl+K</span>
            </button>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-2">
              <button
                onClick={() => navigate('voice')}
                className="nexus-focus flex h-12 items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-[#0B1117]/75 px-3 text-xs font-medium text-[#EEF2F5] backdrop-blur-md transition-colors hover:border-white/30"
              >
                <Mic className="h-4 w-4 nexus-accent-text" />
                <span>פקודות קוליות</span>
              </button>
              <button
                onClick={() => navigate('vault')}
                className="nexus-focus flex h-12 items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-[#0B1117]/75 px-3 text-xs font-medium text-[#EEF2F5] backdrop-blur-md transition-colors hover:border-white/30"
              >
                <Shield className="h-4 w-4 nexus-accent-text" />
                <span>הכספת שלי</span>
              </button>
              <button
                onClick={() => navigate('achievements')}
                className="nexus-focus flex h-12 items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-[#0B1117]/75 px-3 text-xs font-medium text-[#EEF2F5] backdrop-blur-md transition-colors hover:border-white/30"
              >
                <Trophy className="h-4 w-4 nexus-accent-text" />
                <span>הישגים</span>
              </button>
              <button
                onClick={() => navigate('settings')}
                className="nexus-focus flex h-12 items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-[#0B1117]/75 px-3 text-xs font-medium text-[#EEF2F5] backdrop-blur-md transition-colors hover:border-white/30"
              >
                <Settings className="h-4 w-4 nexus-accent-text" />
                <span>הגדרות</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Pinned & Recent Row */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          <h2 className="mb-3 text-sm font-semibold text-[#C8D3DC]">קיצורי דרך מועדפים</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2">
            {pinnedDefs.map((app) => (
              <button
                key={app.id}
                onClick={() => navigate(app.id)}
                className="nexus-surface nexus-focus flex items-center gap-3 rounded-2xl p-3.5 text-right transition-colors hover:border-white/25 hover:bg-[#111820]"
              >
                <div className="nexus-accent-soft nexus-accent-text flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                  <NexusIcon name={app.iconName} className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-[#EEF2F5]">{app.titleHe}</div>
                  <div className="truncate font-display text-xs text-[#93A4B4]">{app.titleEn}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div>
          <h2 className="mb-3 text-sm font-semibold text-[#C8D3DC]">נפתחו לאחרונה</h2>
          {recentDefs.length === 0 ? (
            <div className="nexus-surface flex h-[116px] items-center justify-center rounded-2xl px-6 text-center text-sm text-[#93A4B4]">
              האפליקציות שתפתח יופיעו כאן לגישה מהירה.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {recentDefs.map((app) => (
                <button
                  key={app.id}
                  onClick={() => navigate(app.id)}
                  className="nexus-surface nexus-focus flex items-center gap-2.5 rounded-2xl p-3 text-right transition-colors hover:border-white/25 hover:bg-[#111820]"
                >
                  <NexusIcon name={app.iconName} className="h-4.5 w-4.5 shrink-0 nexus-accent-text" />
                  <span className="truncate text-sm font-medium text-[#EEF2F5]">{app.titleHe}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* All 18 Apps + 4 System Tools */}
      <section>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#EEF2F5]">האפליקציות וכלים משולבים</h2>
            <p className="mt-0.5 text-xs text-[#93A4B4]">
              18 אפליקציות פנימיות · 4 כלי מערכת · שמירה מקומית מלאה ללא צורך באינטרנט
            </p>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mb-5 flex gap-1.5 overflow-x-auto pb-1">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`nexus-focus h-9 shrink-0 whitespace-nowrap rounded-xl px-3.5 text-xs font-medium transition-colors ${
                  active
                    ? 'nexus-accent-bg font-semibold'
                    : 'border border-white/[0.08] bg-white/[0.02] text-[#C8D3DC] hover:border-white/20 hover:text-white'
                }`}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredApps.map((app) => (
            <button
              key={app.id}
              onClick={() => navigate(app.id)}
              className="nexus-surface nexus-focus group flex flex-col justify-between rounded-2xl p-4 text-right transition-all duration-150 hover:border-white/25 hover:bg-[#10171F]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="nexus-accent-soft nexus-accent-text flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-150 group-hover:scale-105">
                  <NexusIcon name={app.iconName} className="h-5 w-5" />
                </div>
                <div className="flex items-center gap-2 font-mono-num text-xs text-[#6E7F91]">
                  <span>{app.number}</span>
                  <ArrowUpLeft className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                </div>
              </div>

              <div className="mt-4">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-base font-semibold text-[#EEF2F5]">{app.titleHe}</h3>
                  <span className="font-display text-xs text-[#93A4B4]">{app.titleEn}</span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#93A4B4]">
                  {app.subtitleHe}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
