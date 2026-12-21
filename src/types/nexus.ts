export type AppId =
  | 'home'
  // Category A - Daily Tools
  | 'clock'
  | 'calculator'
  | 'notes'
  | 'calendar'
  // Category B - Media Studio
  | 'music'
  | 'recorder'
  | 'gallery'
  | 'files'
  // Category C - Learning Center
  | 'ebooks'
  | 'words'
  | 'brain'
  | 'quiz'
  // Category D - Entertainment & Creation
  | 'arcade'
  | 'drawing'
  | 'habits'
  | 'wallpapers'
  // Category E - System
  | 'device'
  | 'settings'
  // Integrated System Tools
  | 'vault'
  | 'space'
  | 'voice'
  | 'achievements';

export type AppCategory = 'daily' | 'media' | 'learning' | 'creative' | 'system' | 'tools';

export interface NexusAppDefinition {
  id: AppId;
  number: string;
  titleEn: string;
  titleHe: string;
  subtitleHe: string;
  category: AppCategory;
  iconName: string;
  keywords: string[];
}

export type AccentTheme = 'turquoise' | 'silver' | 'sapphire' | 'emerald';
export type FontScale = 'small' | 'normal' | 'large';

export interface NexusSettings {
  accent: AccentTheme;
  fontScale: FontScale;
  soundsEnabled: boolean;
  wallpaperId: string;
  wallpaperCustomUrl: string | null;
  lastUpdated: string;
}

export interface NexusProfile {
  displayName: string;
  greetingSubtitle: string;
  bio: string;
  avatarUrl: string;
  pinnedApps: AppId[];
}

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  category: string;
  favorite: boolean;
  updatedAt: string;
}

export interface CalendarEventItem {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  kind: 'event' | 'task';
  important: boolean;
  reminder: boolean;
  completed: boolean;
  notes: string;
}

export interface AlarmItem {
  id: string;
  time: string; // HH:mm
  label: string;
  enabled: boolean;
  lastTriggeredDate?: string;
}

export interface CalcHistoryItem {
  id: string;
  expression: string;
  result: string;
  createdAt: string;
}

export interface AudioTrackMeta {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationSec: number;
  source: 'synth' | 'local';
  synthPreset?: 'obsidian' | 'horizon' | 'midnight' | 'pulse';
  mimeType?: string;
  favorite: boolean;
  addedAt: string;
}

export interface PlaylistItem {
  id: string;
  name: string;
  trackIds: string[];
}

export interface VoiceRecordingMeta {
  id: string;
  name: string;
  durationSec: number;
  sizeBytes: number;
  mimeType: string;
  createdAt: string;
}

export interface GalleryItemMeta {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  favorite: boolean;
  createdAt: string;
}

export interface VirtualFileEntry {
  id: string;
  name: string;
  type: 'folder' | 'file';
  parentId: string | null;
  mimeType?: string;
  sizeBytes: number;
  contentText?: string;
  hasBlob?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EBookMeta {
  id: string;
  title: string;
  author: string;
  format: 'txt' | 'pdf';
  contentText?: string;
  totalPages: number;
  currentPage: number;
  bookmarks: number[];
  addedAt: string;
}

export interface WordEntry {
  id: string;
  english: string;
  hebrew: string;
  example: string;
  category: string;
  difficult: boolean;
  mastery: number; // 0..5
  lastReviewedAt?: string;
}

export interface QuizQuestion {
  id: string;
  type: 'mcq' | 'tf' | 'open';
  prompt: string;
  options?: string[];
  correctIndex?: number;
  correctBool?: boolean;
  sampleAnswer?: string;
}

export interface QuizItem {
  id: string;
  title: string;
  category: string;
  questions: QuizQuestion[];
  bestScore?: number;
  createdAt: string;
}

export interface HabitItem {
  id: string;
  name: string;
  goalPerWeek: number;
  completedDates: string[]; // YYYY-MM-DD
  createdAt: string;
}

export interface CustomWallpaper {
  id: string;
  name: string;
  type: 'preset' | 'generated';
  imageUrl: string;
  createdAt: string;
}

export interface VaultEntry {
  id: string;
  title: string;
  kind: 'note' | 'doc';
  body: string;
  updatedAt: string;
}

export interface UsageStats {
  appOpens: Record<string, number>;
  totalNotesCreated: number;
  totalWordsReviewed: number;
  totalHabitsChecked: number;
  totalDrawingsSaved: number;
  totalQuizzesCompleted: number;
  totalRecordingsSaved: number;
  totalGamesPlayed: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  points: number;
  category: string;
  check: (stats: UsageStats, ctx: AchievementContext) => { unlocked: boolean; progress: number; target: number };
}

export interface AchievementContext {
  uniqueAppsOpened: number;
  bestSnake: number;
  bestBrain: number;
  bestReflex: number;
  hasVaultPin: boolean;
}

export interface HighScores {
  snake: number;
  memoryMatrix: number;
  reflexBestMs: number;
  brainMemory: number;
  brainSequence: number;
  brainMath: number;
}

export interface ToastMessage {
  id: string;
  message: string;
  tone: 'success' | 'error' | 'info';
}
