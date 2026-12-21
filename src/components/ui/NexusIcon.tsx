import React from 'react';
import {
  AudioLines,
  BookOpen,
  Brain,
  Calculator,
  CalendarDays,
  CheckSquare,
  ClipboardCheck,
  Clock,
  Cpu,
  FolderOpen,
  Gamepad2,
  Images,
  Languages,
  Mic,
  Music2,
  Palette,
  PenTool,
  Settings,
  Shield,
  StickyNote,
  Trophy,
  User,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Clock,
  Calculator,
  StickyNote,
  CalendarDays,
  Music2,
  Mic,
  Images,
  FolderOpen,
  BookOpen,
  Languages,
  Brain,
  ClipboardCheck,
  Gamepad2,
  PenTool,
  CheckSquare,
  Palette,
  Cpu,
  Settings,
  Shield,
  User,
  AudioLines,
  Trophy,
};

export const NexusIcon: React.FC<{ name: string; className?: string }> = ({ name, className = 'w-5 h-5' }) => {
  const Icon = ICON_MAP[name] || Clock;
  return <Icon className={className} />;
};

export const NexusEmblem: React.FC<{ size?: number }> = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <circle cx="20" cy="20" r="16.5" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1.5" />
    <circle cx="20" cy="20" r="12.5" stroke="var(--nexus-accent)" strokeWidth="1.7" strokeDasharray="18 62" strokeLinecap="round" />
    <path d="M14 26V14L26 26V14" stroke="#EEF2F5" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
