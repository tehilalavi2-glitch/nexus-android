import React from 'react';
import { LucideIcon } from 'lucide-react';

export const EmptyState: React.FC<{
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ icon: Icon, title, description, actionLabel, onAction }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.14] bg-white/[0.02] px-6 py-12 text-center">
    <div className="nexus-accent-soft nexus-accent-text mb-4 flex h-12 w-12 items-center justify-center rounded-2xl">
      <Icon className="h-6 w-6" />
    </div>
    <h3 className="text-base font-semibold text-[#EEF2F5]">{title}</h3>
    <p className="mt-1.5 max-w-sm text-sm text-[#93A4B4]">{description}</p>
    {actionLabel && onAction && (
      <button
        onClick={onAction}
        className="nexus-accent-bg mt-5 h-10 rounded-xl px-5 text-sm font-semibold transition-opacity hover:opacity-90"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

export const ConfirmModal: React.FC<{
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({ open, title, description, confirmLabel = 'אישור מחיקה', onConfirm, onCancel }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm" onClick={onCancel}>
      <div
        className="nexus-surface-elevated w-full max-w-sm rounded-2xl p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-base font-semibold text-[#EEF2F5]">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#93A4B4]">{description}</p>
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            onClick={onCancel}
            className="h-10 rounded-xl border border-white/[0.12] px-4 text-sm font-medium text-[#C8D3DC] hover:bg-white/[0.06]"
          >
            ביטול
          </button>
          <button
            onClick={onConfirm}
            className="h-10 rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white hover:bg-rose-500"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
