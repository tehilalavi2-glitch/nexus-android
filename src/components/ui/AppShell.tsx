import React from 'react';
import { ArrowRight, Home, LayoutGrid, Search, Settings, Shield } from 'lucide-react';
import { useNexus } from '../../hooks/useNexusStore';
import { NEXUS_APPS } from '../../data/appCatalog';
import { NexusEmblem } from './NexusIcon';

export const TopBar: React.FC = () => {
  const { activeApp, goBack, goHome, setSearchOpen, navigate } = useNexus();
  const currentDef = NEXUS_APPS.find((a) => a.id === activeApp);

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#06090C]/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Right side in RTL: Brand or Back + Active App */}
        <div className="flex min-w-0 items-center gap-3">
          {activeApp !== 'home' ? (
            <button
              onClick={goBack}
              aria-label="חזרה"
              className="nexus-focus flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.1] bg-white/[0.03] text-[#EEF2F5] transition-colors hover:border-white/25 hover:bg-white/[0.06]"
            >
              <ArrowRight className="h-4.5 w-4.5" />
            </button>
          ) : (
            <button
              onClick={goHome}
              className="nexus-focus flex shrink-0 items-center gap-2.5 whitespace-nowrap"
            >
              <NexusEmblem size={28} />
              <span className="font-display text-lg font-semibold tracking-[0.14em] text-[#EEF2F5]">
                NEXUS
              </span>
            </button>
          )}

          {currentDef && (
            <div className="min-w-0 truncate">
              <div className="flex items-baseline gap-2 truncate">
                <span className="truncate text-sm font-semibold text-[#EEF2F5]">{currentDef.titleHe}</span>
                <span className="hidden font-display text-xs text-[#93A4B4] sm:inline">
                  {currentDef.titleEn}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Clean single-line utility actions */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            onClick={() => setSearchOpen(true)}
            aria-label="חיפוש פנימי"
            className="nexus-focus flex h-10 items-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.03] px-3 text-xs font-medium text-[#C8D3DC] transition-colors hover:border-white/25 hover:text-white whitespace-nowrap shrink-0"
          >
            <Search className="h-4 w-4" />
            <span className="hidden sm:inline">חיפוש</span>
          </button>
          {activeApp !== 'home' && (
            <button
              onClick={goHome}
              aria-label="מסך הבית"
              className="nexus-focus flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.1] bg-white/[0.03] text-[#C8D3DC] transition-colors hover:border-white/25 hover:text-white"
            >
              <Home className="h-4 w-4" />
            </button>
          )}
          <button
            onClick={() => navigate('settings')}
            aria-label="הגדרות"
            className="nexus-focus flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.1] bg-white/[0.03] text-[#C8D3DC] transition-colors hover:border-white/25 hover:text-white"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
};

export const BottomNav: React.FC = () => {
  const { activeApp, navigate, setSearchOpen } = useNexus();

  const items: { id: string; label: string; active: boolean; icon: React.ReactNode; onClick: () => void }[] = [
    {
      id: 'home',
      label: 'בית',
      active: activeApp === 'home',
      icon: <Home className="h-5 w-5" />,
      onClick: () => navigate('home'),
    },
    {
      id: 'search',
      label: 'חיפוש',
      active: false,
      icon: <Search className="h-5 w-5" />,
      onClick: () => setSearchOpen(true),
    },
    {
      id: 'apps',
      label: 'המרחב שלי',
      active: activeApp === 'space',
      icon: <LayoutGrid className="h-5 w-5" />,
      onClick: () => navigate('space'),
    },
    {
      id: 'vault',
      label: 'כספת',
      active: activeApp === 'vault',
      icon: <Shield className="h-5 w-5" />,
      onClick: () => navigate('vault'),
    },
    {
      id: 'settings',
      label: 'הגדרות',
      active: activeApp === 'settings',
      icon: <Settings className="h-5 w-5" />,
      onClick: () => navigate('settings'),
    },
  ];

  return (
    <nav
      aria-label="ניווט ראשי"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/[0.08] bg-[#06090C]/92 backdrop-blur-md pb-safe"
    >
      <div className="mx-auto grid h-16 max-w-2xl grid-cols-5 items-center px-2">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={item.onClick}
            className={`nexus-focus flex h-12 flex-col items-center justify-center gap-1 rounded-xl transition-colors whitespace-nowrap ${
              item.active ? 'nexus-accent-text' : 'text-[#93A4B4] hover:text-[#EEF2F5]'
            }`}
          >
            {item.icon}
            <span className="text-[11px] font-medium leading-none">{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};
