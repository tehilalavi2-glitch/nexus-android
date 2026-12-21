import React, { useEffect, useRef, useState } from 'react';
import { Check, Download, Save, Trash2 } from 'lucide-react';
import { PRESET_WALLPAPERS } from '../../data/appCatalog';
import { useNexus } from '../../hooks/useNexusStore';
import { CustomWallpaper } from '../../types/nexus';
import { loadLocal, makeId, saveLocal } from '../../utils/storage';

export const WallpaperLabApp: React.FC = () => {
  const { settings, updateSettings, notify, sfx } = useNexus();
  const [saved, setSaved] = useState<CustomWallpaper[]>(() => loadLocal('nexus_wallpapers', []));
  const [colorA, setColorA] = useState('#05080B');
  const [colorB, setColorB] = useState('#0E2530');
  const [glowColor, setGlowColor] = useState('#00D4C8');
  const [pattern, setPattern] = useState<'horizon' | 'rings' | 'waves'>('horizon');
  const [name, setName] = useState('עיצוב אישי');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    saveLocal('nexus_wallpapers', saved);
  }, [saved]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { width: w, height: h } = canvas;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, colorA);
    grad.addColorStop(1, colorB);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    if (pattern === 'horizon') {
      const radial = ctx.createRadialGradient(w * 0.5, h * 0.72, 10, w * 0.5, h * 0.72, w * 0.7);
      radial.addColorStop(0, glowColor + '55');
      radial.addColorStop(1, 'transparent');
      ctx.fillStyle = radial;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = glowColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.72);
      ctx.quadraticCurveTo(w * 0.5, h * 0.62, w, h * 0.72);
      ctx.stroke();
    } else if (pattern === 'rings') {
      for (let i = 1; i <= 5; i += 1) {
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.5, i * 68, 0, Math.PI * 2);
        ctx.strokeStyle = i === 3 ? glowColor : 'rgba(200,211,220,0.22)';
        ctx.lineWidth = i === 3 ? 2.5 : 1;
        ctx.stroke();
      }
    } else {
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.moveTo(0, h * (0.48 + i * 0.08));
        ctx.bezierCurveTo(
          w * 0.3, h * (0.35 + i * 0.08),
          w * 0.7, h * (0.66 + i * 0.07),
          w, h * (0.5 + i * 0.08)
        );
        ctx.strokeStyle = i === 1 ? glowColor : 'rgba(200,211,220,0.2)';
        ctx.lineWidth = i === 1 ? 2.8 : 1.2;
        ctx.stroke();
      }
    }
  }, [colorA, colorB, glowColor, pattern]);

  const applyPreset = (id: string) => {
    updateSettings({ wallpaperId: id, wallpaperCustomUrl: null });
    sfx('success');
    notify('רקע המערכת עודכן.', 'success');
  };

  const applyCustomUrl = (url: string) => {
    updateSettings({ wallpaperCustomUrl: url });
    sfx('success');
    notify('העיצוב האישי הוגדר כרקע של NEXUS.', 'success');
  };

  const saveDesign = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const imageUrl = canvas.toDataURL('image/jpeg', 0.86);
    setSaved((prev) => [
      { id: makeId('wp'), name: name.trim() || 'עיצוב אישי', type: 'generated', imageUrl, createdAt: new Date().toISOString() },
      ...prev,
    ]);
    sfx('success');
    notify('הרקע נשמר במעבדה.', 'success');
  };

  const downloadDesign = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `nexus-wallpaper-${Date.now()}.png`;
    a.click();
  };

  return (
    <div className="nexus-view-enter mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6">
      {/* Presets */}
      <section>
        <h2 className="mb-3 text-base font-semibold text-[#EEF2F5]">גלריית רקעים מובנית</h2>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {PRESET_WALLPAPERS.map((wp) => {
            const active = !settings.wallpaperCustomUrl && settings.wallpaperId === wp.id;
            return (
              <button
                key={wp.id}
                onClick={() => applyPreset(wp.id)}
                className={`group relative aspect-[9/14] overflow-hidden rounded-2xl border text-right transition-all ${
                  active ? 'border-[var(--nexus-accent)] ring-2 ring-[var(--nexus-accent-glow)]' : 'border-white/[0.1] hover:border-white/30'
                }`}
              >
                <img src={wp.imageUrl} alt={wp.name} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/85 via-black/40 to-transparent p-3">
                  <span className="text-xs font-medium text-white">{wp.name}</span>
                  {active && <Check className="h-4 w-4 nexus-accent-text" />}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Procedural Generator */}
      <section className="nexus-surface grid grid-cols-1 gap-6 rounded-3xl p-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <h2 className="text-base font-semibold text-[#EEF2F5]">יוצר רקעים מקורי</h2>
          <div>
            <label className="mb-1 block text-xs text-[#93A4B4]">שם העיצוב</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="h-10 w-full rounded-xl border border-white/[0.12] bg-[#080C10] px-3 text-sm text-[#EEF2F5]" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs text-[#93A4B4]">רקע א׳</label>
              <input type="color" value={colorA} onChange={(e) => setColorA(e.target.value)} className="h-10 w-full cursor-pointer rounded-xl border border-white/[0.12] bg-transparent" />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#93A4B4]">רקע ב׳</label>
              <input type="color" value={colorB} onChange={(e) => setColorB(e.target.value)} className="h-10 w-full cursor-pointer rounded-xl border border-white/[0.12] bg-transparent" />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#93A4B4]">אור דגש</label>
              <input type="color" value={glowColor} onChange={(e) => setGlowColor(e.target.value)} className="h-10 w-full cursor-pointer rounded-xl border border-white/[0.12] bg-transparent" />
            </div>
          </div>
          <div className="flex gap-2">
            {([
              { id: 'horizon', label: 'אופק' },
              { id: 'rings', label: 'טבעות' },
              { id: 'waves', label: 'גלים' },
            ] as const).map((p) => (
              <button
                key={p.id}
                onClick={() => setPattern(p.id)}
                className={`h-9 flex-1 rounded-xl text-xs font-medium ${pattern === p.id ? 'nexus-accent-bg font-semibold' : 'border border-white/[0.12] text-[#C8D3DC]'}`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 pt-2">
            <button onClick={() => applyCustomUrl(canvasRef.current!.toDataURL('image/jpeg', 0.88))} className="nexus-accent-bg h-10 flex-1 rounded-xl text-xs font-semibold">
              הגדר כרקע NEXUS
            </button>
            <button onClick={saveDesign} className="flex h-10 items-center gap-1.5 rounded-xl border border-white/[0.14] px-4 text-xs text-[#EEF2F5]">
              <Save className="h-4 w-4" />
              <span>שמור</span>
            </button>
            <button onClick={downloadDesign} className="flex h-10 items-center gap-1.5 rounded-xl border border-white/[0.14] px-3 text-xs text-[#EEF2F5]">
              <Download className="h-4 w-4" />
            </button>
          </div>
          <p className="text-[11px] text-[#93A4B4]">
            הערה: באפליקציית ה-Android הנייטיבית נעשה שימוש ב-WallpaperManager להגדרה ישירה כרקע המכשיר.
          </p>
        </div>

        <div className="flex items-center justify-center lg:col-span-7">
          <canvas ref={canvasRef} width={960} height={540} className="w-full rounded-2xl border border-white/[0.12]" />
        </div>
      </section>

      {saved.length > 0 && (
        <section>
          <h3 className="mb-3 text-sm font-semibold text-[#C8D3DC]">עיצובים שמורים</h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {saved.map((wp) => (
              <div key={wp.id} className="nexus-surface overflow-hidden rounded-2xl">
                <img src={wp.imageUrl} alt={wp.name} className="aspect-video w-full object-cover" />
                <div className="flex items-center justify-between gap-2 p-2.5">
                  <button onClick={() => applyCustomUrl(wp.imageUrl)} className="truncate text-xs font-medium text-[#EEF2F5] hover:underline">
                    {wp.name}
                  </button>
                  <button onClick={() => setSaved((prev) => prev.filter((item) => item.id !== wp.id))} className="text-[#6E7F91] hover:text-rose-400" aria-label="מחק">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
