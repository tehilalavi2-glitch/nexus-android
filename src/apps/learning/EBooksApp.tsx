import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bookmark, BookOpen, ChevronLeft, ChevronRight, Search, Trash2, Upload } from 'lucide-react';
import { INITIAL_EBOOKS } from '../../data/appCatalog';
import { useNexus } from '../../hooks/useNexusStore';
import { EBookMeta } from '../../types/nexus';
import { deleteMediaBlob, getMediaBlob, loadLocal, makeId, putMediaBlob, saveLocal } from '../../utils/storage';

export const EBooksApp: React.FC = () => {
  const { notify } = useNexus();
  const [books, setBooks] = useState<EBookMeta[]>(() => loadLocal('nexus_ebooks', INITIAL_EBOOKS));
  const [activeId, setActiveId] = useState<string | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [searchText, setSearchText] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    saveLocal('nexus_ebooks', books);
  }, [books]);

  const activeBook = books.find((b) => b.id === activeId) || null;

  useEffect(() => {
    let url: string | null = null;
    if (activeBook?.format === 'pdf') {
      getMediaBlob(`book_${activeBook.id}`).then((blob) => {
        if (blob) {
          url = URL.createObjectURL(blob);
          setPdfUrl(url);
        }
      });
    } else {
      setPdfUrl(null);
    }
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [activeBook]);

  const pages = useMemo(() => {
    if (!activeBook || activeBook.format !== 'txt') return [];
    const text = activeBook.contentText || '';
    if (text.includes('---עמוד---')) {
      return text.split('---עמוד---').map((p) => p.trim());
    }
    const chunkSize = 1100;
    const chunks: string[] = [];
    for (let i = 0; i < text.length; i += chunkSize) {
      chunks.push(text.slice(i, i + chunkSize));
    }
    return chunks.length ? chunks : [''];
  }, [activeBook]);

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const id = makeId('bk');
    const title = file.name.replace(/\.[^.]+$/, '');
    if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) {
      await putMediaBlob(`book_${id}`, file);
      setBooks((prev) => [
        {
          id,
          title,
          author: 'קובץ PDF מקומי',
          format: 'pdf',
          totalPages: 1,
          currentPage: 1,
          bookmarks: [],
          addedAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      notify('ספר PDF נוסף לספרייה.', 'success');
    } else {
      const contentText = await file.text();
      const totalPages = contentText.includes('---עמוד---')
        ? contentText.split('---עמוד---').length
        : Math.max(1, Math.ceil(contentText.length / 1100));
      setBooks((prev) => [
        {
          id,
          title,
          author: 'קובץ טקסט מקומי',
          format: 'txt',
          contentText,
          totalPages,
          currentPage: 1,
          bookmarks: [],
          addedAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      notify('הספר נוסף לספרייה הדיגיטלית.', 'success');
    }
    e.target.value = '';
  };

  const setPage = (bookId: string, page: number) => {
    setBooks((prev) =>
      prev.map((b) => (b.id === bookId ? { ...b, currentPage: Math.max(1, Math.min(b.totalPages, page)) } : b))
    );
  };

  const toggleBookmark = (bookId: string, page: number) => {
    setBooks((prev) =>
      prev.map((b) => {
        if (b.id !== bookId) return b;
        const exists = b.bookmarks.includes(page);
        return {
          ...b,
          bookmarks: exists ? b.bookmarks.filter((p) => p !== page) : [...b.bookmarks, page].sort((a, b2) => a - b2),
        };
      })
    );
  };

  const removeBook = async (b: EBookMeta) => {
    if (b.format === 'pdf') await deleteMediaBlob(`book_${b.id}`);
    setBooks((prev) => prev.filter((item) => item.id !== b.id));
    if (activeId === b.id) setActiveId(null);
    notify('הספר הוסר.', 'info');
  };

  const matchPage = useMemo(() => {
    if (!searchText.trim() || !pages.length) return -1;
    const q = searchText.trim().toLowerCase();
    return pages.findIndex((p) => p.toLowerCase().includes(q));
  }, [searchText, pages]);

  if (activeBook) {
    const isBookmarked = activeBook.bookmarks.includes(activeBook.currentPage);
    return (
      <div className="nexus-view-enter mx-auto max-w-4xl space-y-4 px-4 py-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => setActiveId(null)}
            className="flex h-10 items-center gap-1.5 rounded-xl border border-white/[0.12] px-4 text-xs text-[#EEF2F5] hover:bg-white/[0.06]"
          >
            <ChevronRight className="h-4 w-4" />
            <span>חזרה לספרייה</span>
          </button>

          <div className="flex items-center gap-2">
            {activeBook.format === 'txt' && (
              <div className="relative">
                <Search className="absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#93A4B4]" />
                <input
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && matchPage >= 0) setPage(activeBook.id, matchPage + 1);
                  }}
                  placeholder="חיפוש בספר..."
                  className="h-9 w-40 rounded-xl border border-white/[0.1] bg-[#0C1116] pr-8 pl-2 text-xs text-[#EEF2F5] outline-none"
                />
              </div>
            )}
            <button
              onClick={() => toggleBookmark(activeBook.id, activeBook.currentPage)}
              className={`flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs ${
                isBookmarked ? 'border-[var(--nexus-accent)] nexus-accent-soft nexus-accent-text' : 'border-white/[0.12] text-[#C8D3DC]'
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
              <span>סימנייה</span>
            </button>
          </div>
        </div>

        <div className="nexus-surface rounded-3xl p-6 sm:p-8">
          <h2 className="text-xl font-semibold text-[#EEF2F5]">{activeBook.title}</h2>
          <p className="mt-1 text-xs text-[#93A4B4]">
            {activeBook.author} · עמוד {activeBook.currentPage} מתוך {activeBook.totalPages}
          </p>

          {activeBook.bookmarks.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-[#93A4B4]">
              <span>סימניות:</span>
              {activeBook.bookmarks.map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(activeBook.id, p)}
                  className="rounded-lg border border-white/[0.1] px-2 py-0.5 font-mono-num hover:border-white/30"
                >
                  עמ׳ {p}
                </button>
              ))}
            </div>
          )}

          {activeBook.format === 'pdf' ? (
            <div className="mt-5 h-[65vh] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#080C10]">
              {pdfUrl ? (
                <iframe src={pdfUrl} title={activeBook.title} className="h-full w-full" />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-[#93A4B4]">טוען PDF...</div>
              )}
            </div>
          ) : (
            <>
              <div className="mt-6 min-h-[300px] whitespace-pre-wrap text-base leading-8 text-[#D8E1E8]">
                {pages[activeBook.currentPage - 1] || ''}
              </div>
              {searchText.trim() && (
                <p className="mt-4 text-xs text-[#93A4B4]">
                  {matchPage >= 0
                    ? `נמצאה התאמה בעמוד ${matchPage + 1} (לחץ Enter למעבר).`
                    : 'לא נמצאה התאמה בטקסט הספר.'}
                </p>
              )}
              <div className="mt-8 flex items-center justify-between border-t border-white/[0.08] pt-4">
                <button
                  onClick={() => setPage(activeBook.id, activeBook.currentPage - 1)}
                  disabled={activeBook.currentPage <= 1}
                  className="flex h-10 items-center gap-1 rounded-xl border border-white/[0.12] px-4 text-xs text-[#EEF2F5] disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" />
                  <span>עמוד קודם</span>
                </button>
                <span className="font-mono-num text-xs text-[#93A4B4]">
                  {activeBook.currentPage} / {activeBook.totalPages}
                </span>
                <button
                  onClick={() => setPage(activeBook.id, activeBook.currentPage + 1)}
                  disabled={activeBook.currentPage >= activeBook.totalPages}
                  className="flex h-10 items-center gap-1 rounded-xl border border-white/[0.12] px-4 text-xs text-[#EEF2F5] disabled:opacity-40"
                >
                  <span>עמוד הבא</span>
                  <ChevronLeft className="h-4 w-4" />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="nexus-view-enter mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#EEF2F5]">הספרייה הדיגיטלית</h2>
          <p className="text-xs text-[#93A4B4]">תמיכה מקומית מלאה בקובצי PDF ו-TXT עם שמירת עמוד אחרון וסימניות.</p>
        </div>
        <input ref={inputRef} type="file" accept=".pdf,.txt,.md" className="hidden" onChange={handleImport} />
        <button
          onClick={() => inputRef.current?.click()}
          className="nexus-accent-bg flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold"
        >
          <Upload className="h-4 w-4" />
          <span>הוסף ספר מקומי</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {books.map((b) => (
          <div key={b.id} className="nexus-surface flex flex-col justify-between rounded-2xl p-5">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="nexus-accent-soft nexus-accent-text flex h-11 w-11 items-center justify-center rounded-xl">
                  <BookOpen className="h-5 w-5" />
                </div>
                <span className="font-mono-num text-xs text-[#93A4B4] uppercase">{b.format}</span>
              </div>
              <h3 className="mt-4 text-base font-semibold text-[#EEF2F5]">{b.title}</h3>
              <p className="mt-1 text-xs text-[#93A4B4]">
                {b.author} · עמוד {b.currentPage} מתוך {b.totalPages}
              </p>
            </div>
            <div className="mt-5 flex items-center gap-2">
              <button
                onClick={() => setActiveId(b.id)}
                className="nexus-accent-bg h-9 flex-1 rounded-xl text-xs font-semibold"
              >
                {b.currentPage > 1 ? 'המשך קריאה' : 'פתח ספר'}
              </button>
              <button
                onClick={() => removeBook(b)}
                aria-label="מחק ספר"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.1] text-[#93A4B4] hover:text-rose-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
