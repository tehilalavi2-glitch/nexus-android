import React, { useEffect, useRef, useState } from 'react';
import { Download, Eraser, Save, Trash2, Undo2 } from 'lucide-react';
import { useNexus } from '../../hooks/useNexusStore';
import { GalleryItemMeta } from '../../types/nexus';
import { loadLocal, makeId, putMediaBlob, saveLocal } from '../../utils/storage';

const COLORS = ['#00D4C8', '#EEF2F5', '#93A4B4', '#38BDF8', '#10B981', '#F59E0B', '#F43F5E', '#A78BFA'];

export const DrawingPadApp: React.FC = () => {
  const { notify, bumpStat, sfx } = useNexus();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [color, setColor] = useState('#00D4C8');
  const [size, setSize] = useState(5);
  const [eraser, setEraser] = useState(false);
  const [undoStack, setUndoStack] = useState<string[]>([]);
  const drawingRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#080C10';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const pushSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setUndoStack((prev) => [...prev.slice(-14), canvas.toDataURL('image/png')]);
  };

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    pushSnapshot();
    drawingRef.current = true;
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = eraser ? size * 2.4 : size;
    ctx.strokeStyle = eraser ? '#080C10' : color;
    ctx.lineTo(x + 0.1, y + 0.1);
    ctx.stroke();
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const onUp = () => {
    drawingRef.current = false;
  };

  const undo = () => {
    const last = undoStack[undoStack.length - 1];
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!last || !canvas || !ctx) return;
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
    };
    img.src = last;
    setUndoStack((prev) => prev.slice(0, -1));
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    pushSnapshot();
    ctx.fillStyle = '#080C10';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    notify('הלוח נוקה.', 'info');
  };

  const saveToGallery = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      const id = makeId('drw');
      await putMediaBlob(`img_${id}`, blob);
      const current = loadLocal<GalleryItemMeta[]>('nexus_gallery', []);
      saveLocal('nexus_gallery', [
        {
          id,
          name: `ציור_${new Date().toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })}.png`,
          mimeType: 'image/png',
          sizeBytes: blob.size,
          width: canvas.width,
          height: canvas.height,
          favorite: false,
          createdAt: new Date().toISOString(),
        },
        ...current,
      ]);
      bumpStat('totalDrawingsSaved', 1);
      sfx('success');
      notify('הציור נשמר בגלריית NEXUS!', 'success');
    }, 'image/png');
  };

  const downloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `nexus-drawing-${Date.now()}.png`;
    a.click();
    bumpStat('totalDrawingsSaved', 1);
    notify('הציור הורד כקובץ PNG.', 'success');
  };

  return (
    <div className="nexus-view-enter mx-auto max-w-5xl space-y-4 px-4 py-6 sm:px-6">
      <div className="nexus-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3">
        <div className="flex flex-wrap items-center gap-2">
          {COLORS.map((c) => (
            <button
              key={c}
              onClick={() => {
                setColor(c);
                setEraser(false);
              }}
              aria-label={`צבע ${c}`}
              className={`h-8 w-8 rounded-full border-2 transition-transform ${
                !eraser && color === c ? 'scale-110 border-white' : 'border-white/20'
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
          <button
            onClick={() => setEraser((v) => !v)}
            className={`flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs ${
              eraser ? 'border-[var(--nexus-accent)] nexus-accent-soft nexus-accent-text' : 'border-white/[0.12] text-[#C8D3DC]'
            }`}
          >
            <Eraser className="h-4 w-4" />
            <span>מחק</span>
          </button>
          <div className="flex items-center gap-2 px-2">
            <span className="text-xs text-[#93A4B4]">עובי</span>
            <input type="range" min={2} max={24} value={size} onChange={(e) => setSize(Number(e.target.value))} className="w-20 accent-[var(--nexus-accent)]" />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button onClick={undo} disabled={undoStack.length === 0} className="flex h-9 items-center gap-1 rounded-xl border border-white/[0.12] px-3 text-xs text-[#EEF2F5] disabled:opacity-40">
            <Undo2 className="h-4 w-4" />
            <span>ביטול</span>
          </button>
          <button onClick={clearCanvas} className="flex h-9 items-center gap-1 rounded-xl border border-white/[0.12] px-3 text-xs text-[#C8D3DC] hover:text-rose-400">
            <Trash2 className="h-4 w-4" />
            <span>נקה</span>
          </button>
          <button onClick={saveToGallery} className="nexus-accent-bg flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold">
            <Save className="h-4 w-4" />
            <span>שמור לגלריה</span>
          </button>
          <button onClick={downloadPng} className="flex h-9 items-center gap-1 rounded-xl border border-white/[0.12] px-3 text-xs text-[#EEF2F5]">
            <Download className="h-4 w-4" />
            <span>PNG</span>
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-white/[0.12] bg-[#080C10]">
        <canvas
          ref={canvasRef}
          width={1100}
          height={640}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerLeave={onUp}
          className="aspect-[11/6.4] w-full cursor-crosshair touch-none"
        />
      </div>
    </div>
  );
};
