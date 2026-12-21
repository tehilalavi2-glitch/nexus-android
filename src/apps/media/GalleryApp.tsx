import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Heart, Images, Info, Search, Trash2, Upload, X } from 'lucide-react';
import { EmptyState } from '../../components/ui/CommonStates';
import { useNexus } from '../../hooks/useNexusStore';
import { GalleryItemMeta } from '../../types/nexus';
import { deleteMediaBlob, formatBytes, getMediaBlob, loadLocal, makeId, putMediaBlob, saveLocal } from '../../utils/storage';

export const GalleryApp: React.FC = () => {
  const { notify } = useNexus();
  const [items, setItems] = useState<GalleryItemMeta[]>(() => loadLocal('nexus_gallery', []));
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [search, setSearch] = useState('');
  const [onlyFav, setOnlyFav] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showMeta, setShowMeta] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    saveLocal('nexus_gallery', items);
  }, [items]);

  useEffect(() => {
    let cancelled = false;
    const loadMissing = async () => {
      const additions: Record<string, string> = {};
      for (const item of items) {
        if (!urls[item.id]) {
          const blob = await getMediaBlob(`img_${item.id}`);
          if (blob && !cancelled) {
            additions[item.id] = URL.createObjectURL(blob);
          }
        }
      }
      if (Object.keys(additions).length > 0 && !cancelled) {
        setUrls((prev) => ({ ...prev, ...additions }));
      }
    };
    loadMissing();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    let added = 0;
    for (const file of files) {
      if (!file.type.startsWith('image/')) continue;
      const id = makeId('img');
      await putMediaBlob(`img_${id}`, file);
      const url = URL.createObjectURL(file);
      const dims = await new Promise<{ w: number; h: number }>((resolve) => {
        const img = new Image();
        img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
        img.onerror = () => resolve({ w: 0, h: 0 });
        img.src = url;
      });
      setUrls((prev) => ({ ...prev, [id]: url }));
      setItems((prev) => [
        {
          id,
          name: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
          width: dims.w,
          height: dims.h,
          favorite: false,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      added += 1;
    }
    if (added > 0) notify(`נוספו ${added} תמונות לגלריה המקומית.`, 'success');
    e.target.value = '';
  };

  const toggleFav = (id: string) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, favorite: !it.favorite } : it)));
  };

  const removeItem = async (id: string) => {
    await deleteMediaBlob(`img_${id}`);
    if (urls[id]) URL.revokeObjectURL(urls[id]);
    setUrls((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
    setItems((prev) => prev.filter((it) => it.id !== id));
    if (selectedId === id) setSelectedId(null);
    notify('התמונה נמחקה.', 'info');
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((it) => {
      if (onlyFav && !it.favorite) return false;
      if (!q) return true;
      return it.name.toLowerCase().includes(q);
    });
  }, [items, search, onlyFav]);

  const activeItem = items.find((i) => i.id === selectedId) || null;

  return (
    <div className="nexus-view-enter mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 items-center gap-2">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#93A4B4]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="חפש תמונה לפי שם..."
              className="h-10 w-full rounded-xl border border-white/[0.1] bg-[#0C1116] pr-9 pl-3 text-sm text-[#EEF2F5] outline-none"
            />
          </div>
          <button
            onClick={() => setOnlyFav((v) => !v)}
            className={`flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs ${
              onlyFav ? 'border-rose-400/50 bg-rose-400/15 text-rose-300' : 'border-white/[0.1] text-[#C8D3DC]'
            }`}
          >
            <Heart className="h-3.5 w-3.5" />
            <span>מועדפים</span>
          </button>
        </div>

        <input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleImport} />
        <button
          onClick={() => inputRef.current?.click()}
          className="nexus-accent-bg flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold"
        >
          <Upload className="h-4 w-4" />
          <span>ייבא תמונות</span>
        </button>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Images}
          title="הגלריה ריקה"
          description="ייבא תמונות מהמכשיר או שמור ציורים מתוך לוח הציור כדי לראותם כאן."
          actionLabel="בחר תמונות"
          onAction={() => inputRef.current?.click()}
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setSelectedId(item.id);
                setShowMeta(false);
              }}
              className="group relative aspect-square overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0C1116]"
            >
              {urls[item.id] && (
                <img
                  src={urls[item.id]}
                  alt={item.name}
                  className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                />
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-2.5 text-right">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs text-white">{item.name}</span>
                  {item.favorite && <Heart className="h-3.5 w-3.5 shrink-0 fill-rose-400 text-rose-400" />}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Fullscreen lightbox */}
      {activeItem && (
        <div className="fixed inset-0 z-50 flex flex-col bg-black/95 p-4">
          <div className="flex items-center justify-between gap-3 pb-3">
            <span className="truncate text-sm font-medium text-[#EEF2F5]">{activeItem.name}</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => toggleFav(activeItem.id)}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.14] text-[#EEF2F5]"
                aria-label="מועדף"
              >
                <Heart className={`h-4 w-4 ${activeItem.favorite ? 'fill-rose-400 text-rose-400' : ''}`} />
              </button>
              <button
                onClick={() => setShowMeta((v) => !v)}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.14] text-[#EEF2F5]"
                aria-label="מידע על התמונה"
              >
                <Info className="h-4 w-4" />
              </button>
              <button
                onClick={() => removeItem(activeItem.id)}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.14] text-rose-400"
                aria-label="מחק תמונה"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <button
                onClick={() => setSelectedId(null)}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.14] text-[#EEF2F5]"
                aria-label="סגור"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="relative flex flex-1 items-center justify-center overflow-hidden">
            {urls[activeItem.id] && (
              <img src={urls[activeItem.id]} alt={activeItem.name} className="max-h-full max-w-full rounded-xl object-contain" />
            )}
            {showMeta && (
              <div className="nexus-surface-elevated absolute bottom-4 right-4 rounded-2xl p-4 text-xs text-[#C8D3DC]">
                <div>סוג: {activeItem.mimeType}</div>
                <div>גודל: {formatBytes(activeItem.sizeBytes)}</div>
                {activeItem.width ? <div>מידות: {activeItem.width} × {activeItem.height}</div> : null}
                <div>נוסף: {new Date(activeItem.createdAt).toLocaleString('he-IL')}</div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
