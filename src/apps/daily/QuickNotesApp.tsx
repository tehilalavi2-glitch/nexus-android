import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Search, Star, StickyNote, Trash2 } from 'lucide-react';
import { ConfirmModal, EmptyState } from '../../components/ui/CommonStates';
import { useNexus } from '../../hooks/useNexusStore';
import { NoteItem } from '../../types/nexus';
import { loadLocal, makeId, saveLocal } from '../../utils/storage';

const NOTE_CATEGORIES = ['כללי', 'אישי', 'רעיונות', 'עבודה', 'רשימות'];

export const QuickNotesApp: React.FC = () => {
  const { notify, bumpStat, sfx } = useNexus();
  const [notes, setNotes] = useState<NoteItem[]>(() => loadLocal('nexus_notes', []));
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    const initial = loadLocal<NoteItem[]>('nexus_notes', []);
    return initial[0]?.id || null;
  });
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('הכל');
  const [onlyFav, setOnlyFav] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  useEffect(() => {
    saveLocal('nexus_notes', notes);
  }, [notes]);

  const activeNote = notes.find((n) => n.id === selectedId) || null;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notes
      .filter((n) => {
        if (onlyFav && !n.favorite) return false;
        if (filterCat !== 'הכל' && n.category !== filterCat) return false;
        if (!q) return true;
        return n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q);
      })
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [notes, search, filterCat, onlyFav]);

  const createNote = () => {
    const n: NoteItem = {
      id: makeId('note'),
      title: 'פתק חדש',
      content: '',
      category: 'כללי',
      favorite: false,
      updatedAt: new Date().toISOString(),
    };
    setNotes((prev) => [n, ...prev]);
    setSelectedId(n.id);
    bumpStat('totalNotesCreated', 1);
    sfx('success');
    notify('נוצר פתק חדש. כל שינוי נשמר אוטומטית.', 'success');
  };

  const updateNote = (id: string, patch: Partial<NoteItem>) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n))
    );
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setNotes((prev) => prev.filter((n) => n.id !== deleteTarget));
    if (selectedId === deleteTarget) setSelectedId(null);
    setDeleteTarget(null);
    notify('הפתק נמחק.', 'info');
  };

  return (
    <div className="nexus-view-enter mx-auto grid max-w-6xl grid-cols-1 gap-5 px-4 py-6 sm:px-6 lg:grid-cols-12">
      {/* Sidebar list */}
      <div className="space-y-3 lg:col-span-4">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#93A4B4]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="חיפוש בפתקים..."
              className="h-10 w-full rounded-xl border border-white/[0.1] bg-[#0C1116] pr-9 pl-3 text-sm text-[#EEF2F5] placeholder-[#6E7F91] outline-none focus:border-white/25"
            />
          </div>
          <button
            onClick={createNote}
            className="nexus-accent-bg flex h-10 shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-sm font-semibold"
          >
            <Plus className="h-4 w-4" />
            <span>חדש</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {['הכל', ...NOTE_CATEGORIES].map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCat(cat)}
              className={`h-8 rounded-lg px-2.5 text-xs ${
                filterCat === cat
                  ? 'nexus-accent-bg font-semibold'
                  : 'border border-white/[0.08] text-[#93A4B4] hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
          <button
            onClick={() => setOnlyFav((v) => !v)}
            aria-label="מועדפים בלבד"
            className={`flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs ${
              onlyFav ? 'border-amber-400/50 bg-amber-400/15 text-amber-300' : 'border-white/[0.08] text-[#93A4B4]'
            }`}
          >
            <Star className="h-3.5 w-3.5" />
            <span>מועדפים</span>
          </button>
        </div>

        <div className="space-y-2 max-h-[520px] overflow-y-auto pl-1">
          {filtered.length === 0 ? (
            <EmptyState
              icon={StickyNote}
              title="אין פתקים להצגה"
              description="צור את הפתק הראשון שלך והוא יישמר מקומית במכשיר."
              actionLabel="צור פתק ראשון"
              onAction={createNote}
            />
          ) : (
            filtered.map((n) => (
              <button
                key={n.id}
                onClick={() => setSelectedId(n.id)}
                className={`w-full rounded-2xl border p-3.5 text-right transition-colors ${
                  selectedId === n.id
                    ? 'border-[var(--nexus-accent)] bg-[#111A24]'
                    : 'border-white/[0.08] bg-[#0C1116] hover:border-white/20'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="truncate text-sm font-semibold text-[#EEF2F5]">{n.title || 'ללא כותרת'}</div>
                  {n.favorite && <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400" />}
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-[#93A4B4]">{n.content || 'ריק...'}</p>
                <div className="mt-2 text-[11px] text-[#6E7F91]">
                  {n.category} · {new Date(n.updatedAt).toLocaleDateString('he-IL')}
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Editor */}
      <div className="lg:col-span-8">
        {!activeNote ? (
          <EmptyState
            icon={StickyNote}
            title="בחר פתק לעריכה"
            description="בחר פתק מהרשימה או צור פתק חדש. שמירה אוטומטית פעילה."
            actionLabel="פתח פתק חדש"
            onAction={createNote}
          />
        ) : (
          <div className="nexus-surface flex min-h-[460px] flex-col rounded-3xl p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={activeNote.category}
                  onChange={(e) => updateNote(activeNote.id, { category: e.target.value })}
                  className="h-9 rounded-xl border border-white/[0.1] bg-[#080C10] px-3 text-xs text-[#EEF2F5] outline-none"
                >
                  {NOTE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <span className="text-xs text-[#6E7F91]">
                  נשמר אוטומטית · {new Date(activeNote.updatedAt).toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateNote(activeNote.id, { favorite: !activeNote.favorite })}
                  aria-label="סמן כמועדף"
                  className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
                    activeNote.favorite
                      ? 'border-amber-400/50 bg-amber-400/15 text-amber-300'
                      : 'border-white/[0.1] text-[#93A4B4] hover:text-white'
                  }`}
                >
                  <Star className={`h-4 w-4 ${activeNote.favorite ? 'fill-amber-400' : ''}`} />
                </button>
                <button
                  onClick={() => setDeleteTarget(activeNote.id)}
                  aria-label="מחק פתק"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.1] text-[#93A4B4] hover:border-rose-400/40 hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <input
              value={activeNote.title}
              onChange={(e) => updateNote(activeNote.id, { title: e.target.value })}
              placeholder="כותרת הפתק"
              className="mb-3 bg-transparent text-xl font-semibold text-[#EEF2F5] placeholder-[#6E7F91] outline-none"
            />
            <textarea
              value={activeNote.content}
              onChange={(e) => updateNote(activeNote.id, { content: e.target.value })}
              placeholder="כתוב כאן... הכול נשמר אוטומטית במכשיר."
              className="min-h-[340px] flex-1 resize-none bg-transparent text-sm leading-relaxed text-[#C8D3DC] placeholder-[#6E7F91] outline-none"
            />
          </div>
        )}
      </div>

      <ConfirmModal
        open={!!deleteTarget}
        title="מחיקת פתק"
        description="האם למחוק את הפתק לצמיתות מהמכשיר?"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
