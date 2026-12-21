import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { CATEGORY_LABELS, NEXUS_APPS } from '../../data/appCatalog';
import { useNexus } from '../../hooks/useNexusStore';
import { NexusIcon } from './NexusIcon';

export const SearchOverlay: React.FC = () => {
  const { searchOpen, setSearchOpen, navigate } = useNexus();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (searchOpen) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [searchOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(!searchOpen);
      } else if (e.key === 'Escape' && searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen, setSearchOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return NEXUS_APPS;
    return NEXUS_APPS.filter(
      (a) =>
        a.titleHe.toLowerCase().includes(q) ||
        a.titleEn.toLowerCase().includes(q) ||
        a.subtitleHe.toLowerCase().includes(q) ||
        a.keywords.some((k) => k.toLowerCase().includes(q))
    );
  }, [query]);

  if (!searchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 p-4 pt-16 backdrop-blur-sm"
      onClick={() => setSearchOpen(false)}
    >
      <div
        className="nexus-surface-elevated w-full max-w-xl overflow-hidden rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-white/[0.08] px-4 py-3">
          <Search className="h-5 w-5 shrink-0 text-[#93A4B4]" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="חפש אפליקציה, כלי או פעולה..."
            className="w-full bg-transparent text-sm text-[#EEF2F5] placeholder-[#93A4B4] outline-none"
          />
          <button
            onClick={() => setSearchOpen(false)}
            aria-label="סגור חיפוש"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#93A4B4] hover:bg-white/[0.06] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-[60vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#93A4B4]">
              לא נמצאו תוצאות עבור &ldquo;{query}&rdquo;
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
              {results.map((app) => (
                <button
                  key={app.id}
                  onClick={() => {
                    navigate(app.id);
                    setSearchOpen(false);
                  }}
                  className="flex items-center gap-3 rounded-xl p-3 text-right transition-colors hover:bg-white/[0.06]"
                >
                  <div className="nexus-accent-soft nexus-accent-text flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                    <NexusIcon name={app.iconName} className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-[#EEF2F5]">{app.titleHe}</div>
                    <div className="truncate text-xs text-[#93A4B4]">
                      {app.titleEn} · {CATEGORY_LABELS[app.category]}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
