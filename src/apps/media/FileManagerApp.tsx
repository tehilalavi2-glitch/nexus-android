import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  Copy,
  Edit2,
  FileText,
  Folder,
  FolderPlus,
  Move,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ConfirmModal, EmptyState } from '../../components/ui/CommonStates';
import { INITIAL_FILES } from '../../data/appCatalog';
import { useNexus } from '../../hooks/useNexusStore';
import { VirtualFileEntry } from '../../types/nexus';
import {
  deleteMediaBlob,
  formatBytes,
  getMediaBlob,
  loadLocal,
  makeId,
  putMediaBlob,
  saveLocal,
} from '../../utils/storage';

export const FileManagerApp: React.FC = () => {
  const { notify } = useNexus();
  const [entries, setEntries] = useState<VirtualFileEntry[]>(() => loadLocal('nexus_files', INITIAL_FILES));
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [newFolderName, setNewFolderName] = useState('');
  const [showFolderForm, setShowFolderForm] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<VirtualFileEntry | null>(null);
  const [previewEntry, setPreviewEntry] = useState<{ entry: VirtualFileEntry; url?: string } | null>(null);
  const [clipboard, setClipboard] = useState<{ id: string; mode: 'copy' | 'move' } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    saveLocal('nexus_files', entries);
  }, [entries]);

  const breadcrumb = useMemo(() => {
    const chain: VirtualFileEntry[] = [];
    let cursor = currentFolderId;
    while (cursor) {
      const f = entries.find((e) => e.id === cursor);
      if (!f) break;
      chain.unshift(f);
      cursor = f.parentId;
    }
    return chain;
  }, [entries, currentFolderId]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = q
      ? entries.filter((e) => e.name.toLowerCase().includes(q))
      : entries.filter((e) => e.parentId === currentFolderId);
    return [...list].sort((a, b) => {
      if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
  }, [entries, currentFolderId, search]);

  const createFolder = () => {
    if (!newFolderName.trim()) return;
    const folder: VirtualFileEntry = {
      id: makeId('fld'),
      name: newFolderName.trim(),
      type: 'folder',
      parentId: currentFolderId,
      sizeBytes: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setEntries((prev) => [...prev, folder]);
    setNewFolderName('');
    setShowFolderForm(false);
    notify('התיקייה נוצרה.', 'success');
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    for (const file of files) {
      const id = makeId('file');
      let contentText: string | undefined;
      if (file.type.startsWith('text/') || /\.(txt|md|json|csv)$/i.test(file.name)) {
        contentText = await file.text();
      } else {
        await putMediaBlob(`file_${id}`, file);
      }
      setEntries((prev) => [
        ...prev,
        {
          id,
          name: file.name,
          type: 'file',
          parentId: currentFolderId,
          mimeType: file.type || 'application/octet-stream',
          sizeBytes: file.size,
          contentText,
          hasBlob: !contentText,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ]);
    }
    if (files.length) notify(`הועלו ${files.length} קבצים לאחסון המקומי.`, 'success');
    e.target.value = '';
  };

  const openEntry = async (entry: VirtualFileEntry) => {
    if (entry.type === 'folder') {
      setCurrentFolderId(entry.id);
      setSearch('');
      return;
    }
    if (entry.contentText !== undefined) {
      setPreviewEntry({ entry });
      return;
    }
    const blob = await getMediaBlob(`file_${entry.id}`);
    if (blob) {
      const url = URL.createObjectURL(blob);
      setPreviewEntry({ entry, url });
    } else {
      notify('לא נמצא תוכן לקובץ זה.', 'info');
    }
  };

  const pasteHere = async () => {
    if (!clipboard) return;
    const src = entries.find((e) => e.id === clipboard.id);
    if (!src) {
      setClipboard(null);
      return;
    }
    if (clipboard.mode === 'move') {
      if (src.id === currentFolderId) {
        notify('לא ניתן להעביר תיקייה לתוך עצמה.', 'error');
        return;
      }
      setEntries((prev) =>
        prev.map((e) => (e.id === src.id ? { ...e, parentId: currentFolderId, updatedAt: new Date().toISOString() } : e))
      );
      notify('הפריט הועבר.', 'success');
    } else {
      const newId = makeId(src.type === 'folder' ? 'fld' : 'file');
      if (src.hasBlob) {
        const blob = await getMediaBlob(`file_${src.id}`);
        if (blob) await putMediaBlob(`file_${newId}`, blob);
      }
      setEntries((prev) => [
        ...prev,
        {
          ...src,
          id: newId,
          name: `${src.name} (עותק)`,
          parentId: currentFolderId,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ]);
      notify('הפריט הועתק.', 'success');
    }
    setClipboard(null);
  };

  const commitRename = (id: string) => {
    if (renameText.trim()) {
      setEntries((prev) =>
        prev.map((e) => (e.id === id ? { ...e, name: renameText.trim(), updatedAt: new Date().toISOString() } : e))
      );
    }
    setRenamingId(null);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const toRemove = new Set<string>([deleteTarget.id]);
    const collectChildren = (parentId: string) => {
      entries.forEach((e) => {
        if (e.parentId === parentId && !toRemove.has(e.id)) {
          toRemove.add(e.id);
          if (e.type === 'folder') collectChildren(e.id);
        }
      });
    };
    if (deleteTarget.type === 'folder') collectChildren(deleteTarget.id);
    for (const id of toRemove) {
      await deleteMediaBlob(`file_${id}`);
    }
    setEntries((prev) => prev.filter((e) => !toRemove.has(e.id)));
    setDeleteTarget(null);
    notify('נמחק מהאחסון.', 'info');
  };

  return (
    <div className="nexus-view-enter mx-auto max-w-6xl space-y-4 px-4 py-6 sm:px-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#93A4B4]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="חפש קובץ או תיקייה..."
            className="h-10 w-full rounded-xl border border-white/[0.1] bg-[#0C1116] pr-9 pl-3 text-sm text-[#EEF2F5] outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {clipboard && (
            <button
              onClick={pasteHere}
              className="h-10 rounded-xl border border-[var(--nexus-accent)] nexus-accent-soft px-3.5 text-xs font-medium nexus-accent-text"
            >
              הדבק כאן ({clipboard.mode === 'move' ? 'העברה' : 'העתקה'})
            </button>
          )}
          <button
            onClick={() => setShowFolderForm((v) => !v)}
            className="flex h-10 items-center gap-1.5 rounded-xl border border-white/[0.12] px-3.5 text-xs text-[#EEF2F5] hover:bg-white/[0.06]"
          >
            <FolderPlus className="h-4 w-4" />
            <span>תיקייה חדשה</span>
          </button>
          <input ref={fileInputRef} type="file" multiple className="hidden" onChange={handleUpload} />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="nexus-accent-bg flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold"
          >
            <Upload className="h-4 w-4" />
            <span>הוסף קובץ</span>
          </button>
        </div>
      </div>

      {/* Breadcrumbs */}
      <div className="flex flex-wrap items-center gap-1 text-xs text-[#93A4B4]">
        <button
          onClick={() => setCurrentFolderId(null)}
          className="rounded-lg px-2 py-1 hover:bg-white/[0.06] hover:text-white"
        >
          ראשי
        </button>
        {breadcrumb.map((b) => (
          <React.Fragment key={b.id}>
            <ChevronLeft className="h-3.5 w-3.5" />
            <button
              onClick={() => setCurrentFolderId(b.id)}
              className="rounded-lg px-2 py-1 hover:bg-white/[0.06] hover:text-white"
            >
              {b.name}
            </button>
          </React.Fragment>
        ))}
      </div>

      {showFolderForm && (
        <div className="nexus-surface flex items-center gap-2 rounded-2xl p-3">
          <input
            autoFocus
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && createFolder()}
            placeholder="שם התיקייה החדשה..."
            className="h-10 flex-1 rounded-xl border border-white/[0.12] bg-[#080C10] px-3 text-sm text-[#EEF2F5] outline-none"
          />
          <button onClick={createFolder} className="nexus-accent-bg h-10 rounded-xl px-4 text-xs font-semibold">
            צור
          </button>
        </div>
      )}

      {/* Entries */}
      {visible.length === 0 ? (
        <EmptyState
          icon={Folder}
          title="התיקייה ריקה"
          description="צור תיקייה חדשה או הוסף קבצים מהמכשיר."
          actionLabel="הוסף קובץ"
          onAction={() => fileInputRef.current?.click()}
        />
      ) : (
        <div className="nexus-surface divide-y divide-white/[0.06] overflow-hidden rounded-2xl">
          {visible.map((entry) => (
            <div key={entry.id} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-white/[0.02]">
              <button
                onClick={() => openEntry(entry)}
                className="flex min-w-0 flex-1 items-center gap-3 text-right"
              >
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${entry.type === 'folder' ? 'nexus-accent-soft nexus-accent-text' : 'bg-white/[0.05] text-[#C8D3DC]'}`}>
                  {entry.type === 'folder' ? <Folder className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
                </div>
                <div className="min-w-0 flex-1">
                  {renamingId === entry.id ? (
                    <input
                      autoFocus
                      value={renameText}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => setRenameText(e.target.value)}
                      onBlur={() => commitRename(entry.id)}
                      onKeyDown={(e) => e.key === 'Enter' && commitRename(entry.id)}
                      className="h-8 w-full max-w-xs rounded-lg border border-white/25 bg-[#080C10] px-2 text-sm text-[#EEF2F5]"
                    />
                  ) : (
                    <div className="truncate text-sm font-medium text-[#EEF2F5]">{entry.name}</div>
                  )}
                  <div className="text-xs text-[#93A4B4]">
                    {entry.type === 'folder' ? 'תיקייה' : formatBytes(entry.sizeBytes)} · {new Date(entry.updatedAt).toLocaleDateString('he-IL')}
                  </div>
                </div>
              </button>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  onClick={() => setClipboard({ id: entry.id, mode: 'copy' })}
                  aria-label="העתק"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#93A4B4] hover:bg-white/[0.06] hover:text-white"
                >
                  <Copy className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setClipboard({ id: entry.id, mode: 'move' })}
                  aria-label="העבר"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#93A4B4] hover:bg-white/[0.06] hover:text-white"
                >
                  <Move className="h-4 w-4" />
                </button>
                <button
                  onClick={() => {
                    setRenamingId(entry.id);
                    setRenameText(entry.name);
                  }}
                  aria-label="שנה שם"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#93A4B4] hover:bg-white/[0.06] hover:text-white"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setDeleteTarget(entry)}
                  aria-label="מחק"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#93A4B4] hover:bg-rose-500/15 hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* File Preview */}
      {previewEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm" onClick={() => {
          if (previewEntry.url) URL.revokeObjectURL(previewEntry.url);
          setPreviewEntry(null);
        }}>
          <div className="nexus-surface-elevated flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3">
              <span className="truncate text-sm font-semibold text-[#EEF2F5]">{previewEntry.entry.name}</span>
              <button
                onClick={() => {
                  if (previewEntry.url) URL.revokeObjectURL(previewEntry.url);
                  setPreviewEntry(null);
                }}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#93A4B4] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-5">
              {previewEntry.entry.contentText !== undefined ? (
                <pre className="whitespace-pre-wrap font-mono-num text-xs leading-relaxed text-[#C8D3DC]">
                  {previewEntry.entry.contentText}
                </pre>
              ) : previewEntry.url && previewEntry.entry.mimeType?.startsWith('image/') ? (
                <img src={previewEntry.url} alt={previewEntry.entry.name} className="mx-auto max-h-[65vh] rounded-xl" />
              ) : previewEntry.url ? (
                <div className="py-8 text-center">
                  <p className="mb-4 text-sm text-[#93A4B4]">סוג קובץ: {previewEntry.entry.mimeType}</p>
                  <a
                    href={previewEntry.url}
                    download={previewEntry.entry.name}
                    className="nexus-accent-bg inline-flex h-10 items-center rounded-xl px-5 text-sm font-semibold"
                  >
                    הורד / פתח במכשיר
                  </a>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title={`מחיקת ${deleteTarget?.type === 'folder' ? 'תיקייה' : 'קובץ'}`}
        description={`האם למחוק את "${deleteTarget?.name || ''}"? פעולה זו אינה ניתנת לביטול.`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
