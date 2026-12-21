import {
  AchievementDef,
  AudioTrackMeta,
  EBookMeta,
  NexusAppDefinition,
  QuizItem,
  VirtualFileEntry,
  WordEntry,
} from '../types/nexus';

export const HERO_BG_PATH = '/src/assets/images/nexus_hero_bg_1797868010453.jpg';
export const DEFAULT_AVATAR_PATH = '/src/assets/images/nexus_avatar_default_1797868010844.jpg';

export const PRESET_WALLPAPERS = [
  {
    id: 'wp-hero',
    name: 'אופסידיאן אופק',
    imageUrl: '/src/assets/images/nexus_hero_bg_1797868010453.jpg',
  },
  {
    id: 'wp-aurora',
    name: 'גלי טורקיז',
    imageUrl: '/src/assets/images/nexus_wallpaper_aurora_1797868009833.jpg',
  },
  {
    id: 'wp-obsidian',
    name: 'טיטניום מוברש',
    imageUrl: '/src/assets/images/nexus_wallpaper_obsidian_1797868009457.jpg',
  },
  {
    id: 'wp-eclipse',
    name: 'ליקוי כסף',
    imageUrl: '/src/assets/images/nexus_wallpaper_eclipse_1797868011524.jpg',
  },
];

export const CATEGORY_LABELS: Record<string, string> = {
  all: 'הכל',
  daily: 'כלים יומיים',
  media: 'מדיה ואחסון',
  learning: 'מרכז למידה',
  creative: 'יצירה ופנאי',
  system: 'מערכת',
  tools: 'כלים משולבים',
};

export const NEXUS_APPS: NexusAppDefinition[] = [
  // Category A - Daily Tools
  {
    id: 'clock',
    number: '01',
    titleEn: 'Clock',
    titleHe: 'שעון מתקדם',
    subtitleHe: 'שעון דיגיטלי, אנלוגי, מעורר, טיימר, סטופר ושעון עולמי',
    category: 'daily',
    iconName: 'Clock',
    keywords: ['clock', 'alarm', 'timer', 'stopwatch', 'שעון', 'טיימר', 'מעורר', 'סטופר'],
  },
  {
    id: 'calculator',
    number: '02',
    titleEn: 'Calculator',
    titleHe: 'מחשבון',
    subtitleHe: 'חישובים עם סוגריים, אחוזים והיסטוריה שמורה',
    category: 'daily',
    iconName: 'Calculator',
    keywords: ['calc', 'math', 'calculator', 'מחשבון', 'חשבון'],
  },
  {
    id: 'notes',
    number: '03',
    titleEn: 'Quick Notes',
    titleHe: 'פתקים מהירים',
    subtitleHe: 'מחברת דיגיטלית עם קטגוריות, חיפוש ומועדפים',
    category: 'daily',
    iconName: 'StickyNote',
    keywords: ['notes', 'memo', 'notebook', 'פתקים', 'מחברת', 'רשימה'],
  },
  {
    id: 'calendar',
    number: '04',
    titleEn: 'Calendar',
    titleHe: 'יומן אישי',
    subtitleHe: 'תצוגה חודשית ושבועית, אירועים, משימות ותזכורות',
    category: 'daily',
    iconName: 'CalendarDays',
    keywords: ['calendar', 'event', 'task', 'יומן', 'אירוע', 'משימה'],
  },
  // Category B - Media Studio
  {
    id: 'music',
    number: '05',
    titleEn: 'Music Player',
    titleHe: 'נגן מוזיקה',
    subtitleHe: 'ניגון קבצים מקומיים ברקע, פלייליסטים ומועדפים',
    category: 'media',
    iconName: 'Music2',
    keywords: ['music', 'audio', 'song', 'mp3', 'מוזיקה', 'שירים', 'נגן'],
  },
  {
    id: 'recorder',
    number: '06',
    titleEn: 'Voice Recorder',
    titleHe: 'מקליט קול',
    subtitleHe: 'הקלטה מקומית, השהיה, שינוי שם והשמעה',
    category: 'media',
    iconName: 'Mic',
    keywords: ['record', 'voice', 'audio', 'מקליט', 'הקלטה', 'קול'],
  },
  {
    id: 'gallery',
    number: '07',
    titleEn: 'Gallery',
    titleHe: 'גלריה',
    subtitleHe: 'תמונות מקומיות, תצוגת מסך מלא ומועדפים',
    category: 'media',
    iconName: 'Images',
    keywords: ['gallery', 'photo', 'image', 'גלריה', 'תמונות'],
  },
  {
    id: 'files',
    number: '08',
    titleEn: 'File Manager',
    titleHe: 'מנהל קבצים',
    subtitleHe: 'תיקיות מקומיות, יצירה, העברה, העתקה וחיפוש',
    category: 'media',
    iconName: 'FolderOpen',
    keywords: ['files', 'folder', 'storage', 'קבצים', 'תיקייה', 'מנהל'],
  },
  // Category C - Learning Center
  {
    id: 'ebooks',
    number: '09',
    titleEn: 'E-Books',
    titleHe: 'ספרייה דיגיטלית',
    subtitleHe: 'קריאת PDF וטקסט, סימניות ושמירת עמוד אחרון',
    category: 'learning',
    iconName: 'BookOpen',
    keywords: ['book', 'pdf', 'ebook', 'read', 'ספר', 'קריאה', 'ספרייה'],
  },
  {
    id: 'words',
    number: '10',
    titleEn: 'Word Master',
    titleHe: 'אוצר מילים',
    subtitleHe: 'לימוד אנגלית-עברית, כרטיסיות, תרגול ומבחנים',
    category: 'learning',
    iconName: 'Languages',
    keywords: ['words', 'english', 'vocab', 'מילים', 'אנגלית', 'תרגול'],
  },
  {
    id: 'brain',
    number: '11',
    titleEn: 'Brain Training',
    titleHe: 'אימון מוח',
    subtitleHe: 'אתגרי זיכרון, רצפים ומספרים עם שמירת שיאים',
    category: 'learning',
    iconName: 'Brain',
    keywords: ['brain', 'memory', 'logic', 'מוח', 'זיכרון', 'רצף'],
  },
  {
    id: 'quiz',
    number: '12',
    titleEn: 'Quiz Center',
    titleHe: 'מרכז חידונים',
    subtitleHe: 'יצירת מבחנים אישיים וניקוד אוטומטי',
    category: 'learning',
    iconName: 'ClipboardCheck',
    keywords: ['quiz', 'test', 'exam', 'חידון', 'מבחן', 'שאלות'],
  },
  // Category D - Entertainment & Creation
  {
    id: 'arcade',
    number: '13',
    titleEn: 'Arcade',
    titleHe: 'ארקייד',
    subtitleHe: '3 משחקים מקוריים: נחש הטורקיז, לוח זיכרון ותגובת בזק',
    category: 'creative',
    iconName: 'Gamepad2',
    keywords: ['game', 'arcade', 'play', 'משחק', 'משחקים', 'ארקייד'],
  },
  {
    id: 'drawing',
    number: '14',
    titleEn: 'Drawing Pad',
    titleHe: 'לוח ציור',
    subtitleHe: 'ציור חופשי עם צבעים, מכחול, מחק, ביטול ושמירה',
    category: 'creative',
    iconName: 'PenTool',
    keywords: ['draw', 'paint', 'sketch', 'ציור', 'לוח', 'שרטוט'],
  },
  {
    id: 'habits',
    number: '15',
    titleEn: 'Habit Tracker',
    titleHe: 'מעקב הרגלים',
    subtitleHe: 'סימון יומי, רצפי הצלחה, יעדים וסטטיסטיקה',
    category: 'creative',
    iconName: 'CheckSquare',
    keywords: ['habit', 'streak', 'goal', 'הרגל', 'הרגלים', 'רצף'],
  },
  {
    id: 'wallpapers',
    number: '16',
    titleEn: 'Wallpaper Lab',
    titleHe: 'מעבדת רקעים',
    subtitleHe: 'גלריית רקעים ויוצר דוגמאות מקוריות למערכת',
    category: 'creative',
    iconName: 'Palette',
    keywords: ['wallpaper', 'bg', 'theme', 'רקע', 'רקעים'],
  },
  // Category E - System
  {
    id: 'device',
    number: '17',
    titleEn: 'Device Info',
    titleHe: 'מידע מכשיר',
    subtitleHe: 'נתוני חומרה אמיתיים, סוללה, אחסון ותאימות Android 9',
    category: 'system',
    iconName: 'Cpu',
    keywords: ['device', 'battery', 'storage', 'system', 'מכשיר', 'סוללה', 'אחסון'],
  },
  {
    id: 'settings',
    number: '18',
    titleEn: 'Settings',
    titleHe: 'הגדרות NEXUS',
    subtitleHe: 'ערכות צבע, גודל טקסט, גיבוי, שחזור וייצוא Android',
    category: 'system',
    iconName: 'Settings',
    keywords: ['settings', 'backup', 'theme', 'apk', 'android', 'הגדרות', 'גיבוי'],
  },
  // Integrated System Tools
  {
    id: 'vault',
    number: 'T1',
    titleEn: 'My Vault',
    titleHe: 'הכספת שלי',
    subtitleHe: 'פתקים ומסמכים פרטיים נעולים עם PIN והצפנה מקומית',
    category: 'tools',
    iconName: 'Shield',
    keywords: ['vault', 'lock', 'pin', 'private', 'כספת', 'נעילה', 'פרטי'],
  },
  {
    id: 'space',
    number: 'T2',
    titleEn: 'My Space',
    titleHe: 'המרחב שלי',
    subtitleHe: 'פרופיל מקומי, תמונת אישית וקיצורי דרך מועדפים',
    category: 'tools',
    iconName: 'User',
    keywords: ['space', 'profile', 'user', 'מרחב', 'פרופיל', 'אישי'],
  },
  {
    id: 'voice',
    number: 'T3',
    titleEn: 'Nexus Voice',
    titleHe: 'פקודות קוליות',
    subtitleHe: 'זיהוי דיבור מקומי ופקודות טקסט לניווט מהיר',
    category: 'tools',
    iconName: 'AudioLines',
    keywords: ['voice', 'command', 'speech', 'קול', 'פקודות', 'דיבור'],
  },
  {
    id: 'achievements',
    number: 'T4',
    titleEn: 'Achievements',
    titleHe: 'הישגים',
    subtitleHe: 'נקודות, תגים והתקדמות אמיתית בשימוש במערכת',
    category: 'tools',
    iconName: 'Trophy',
    keywords: ['achievement', 'badge', 'points', 'הישג', 'הישגים', 'תגים'],
  },
];

export const INITIAL_SYNTH_TRACKS: AudioTrackMeta[] = [
  {
    id: 'synth-obsidian',
    title: 'Obsidian Horizon',
    artist: 'NEXUS Sound Lab',
    album: 'Offline Ambient',
    durationSec: 180,
    source: 'synth',
    synthPreset: 'obsidian',
    favorite: true,
    addedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'synth-midnight',
    title: 'Midnight Drift',
    artist: 'NEXUS Sound Lab',
    album: 'Offline Ambient',
    durationSec: 210,
    source: 'synth',
    synthPreset: 'midnight',
    favorite: false,
    addedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'synth-pulse',
    title: 'Quiet Focus',
    artist: 'NEXUS Sound Lab',
    album: 'Study Tones',
    durationSec: 240,
    source: 'synth',
    synthPreset: 'pulse',
    favorite: false,
    addedAt: '2026-01-01T00:00:00.000Z',
  },
];

export const INITIAL_WORDS: WordEntry[] = [
  { id: 'w1', english: 'Universe', hebrew: 'יקום', example: 'Explore your personal digital universe.', category: 'כללי', difficult: false, mastery: 2 },
  { id: 'w2', english: 'Focus', hebrew: 'ריכוז', example: 'Deep focus produces meaningful work.', category: 'פרודוקטיביות', difficult: false, mastery: 3 },
  { id: 'w3', english: 'Resilient', hebrew: 'עמיד / חסין', example: 'An offline system is resilient anywhere.', category: 'טכנולוגיה', difficult: true, mastery: 1 },
  { id: 'w4', english: 'Clarity', hebrew: 'בהירות', example: 'Good design brings clarity to complex tools.', category: 'עיצוב', difficult: false, mastery: 2 },
  { id: 'w5', english: 'Sequence', hebrew: 'רצף', example: 'Remember the sequence before it disappears.', category: 'למידה', difficult: false, mastery: 1 },
  { id: 'w6', english: 'Archive', hebrew: 'ארכיון', example: 'Keep older notes inside your local archive.', category: 'טכנולוגיה', difficult: false, mastery: 0 },
  { id: 'w7', english: 'Momentum', hebrew: 'תנופה', example: 'Small daily habits build strong momentum.', category: 'הרגלים', difficult: true, mastery: 0 },
  { id: 'w8', english: 'Serene', hebrew: 'שלו / רגוע', example: 'The room stayed serene during the storm.', category: 'תארים', difficult: true, mastery: 1 },
  { id: 'w9', english: 'Precision', hebrew: 'דיוק', example: 'Watchmakers work with great precision.', category: 'טכנולוגיה', difficult: false, mastery: 2 },
  { id: 'w10', english: 'Bookmark', hebrew: 'סימנייה', example: 'Add a bookmark to save your current page.', category: 'קריאה', difficult: false, mastery: 4 },
];

export const INITIAL_QUIZZES: QuizItem[] = [
  {
    id: 'quiz-general-1',
    title: 'ידע כללי וטכנולוגיה',
    category: 'כללי',
    createdAt: '2026-01-01T00:00:00.000Z',
    questions: [
      {
        id: 'q1',
        type: 'mcq',
        prompt: 'מהי רמת ה-API המינימלית עבור Android 9.0 (Pie)?',
        options: ['API 26', 'API 28', 'API 30', 'API 24'],
        correctIndex: 1,
      },
      {
        id: 'q2',
        type: 'tf',
        prompt: 'במערכת Offline מלאה ניתן להשתמש בפתקים ובמחשבון גם במצב טיסה.',
        correctBool: true,
      },
      {
        id: 'q3',
        type: 'mcq',
        prompt: 'איזו שפת תכנות היא הסטנדרט המרכזי לפיתוח Android מודרני?',
        options: ['Swift', 'Kotlin', 'Ruby', 'PHP'],
        correctIndex: 1,
      },
      {
        id: 'q4',
        type: 'open',
        prompt: 'ציין יתרון אחד של שמירת נתונים מקומית במכשיר ללא תלות בענן.',
        sampleAnswer: 'פרטיות מלאה, זמינות מיידית במצב טיסה ומהירות גישה גבוהה ללא תלות בחיבור רשת.',
      },
    ],
  },
];

export const INITIAL_EBOOKS: EBookMeta[] = [
  {
    id: 'book-guide',
    title: 'מדריך השימוש המלא ב-NEXUS',
    author: 'מערכת NEXUS',
    format: 'txt',
    totalPages: 3,
    currentPage: 1,
    bookmarks: [1],
    addedAt: '2026-01-01T00:00:00.000Z',
    contentText: `ברוך הבא ל-NEXUS — העולם הדיגיטלי האישי שלך.
מערכת זו פועלת במצב מקומי מלא (Offline) כך שכל הפתקים, המילים, ההרגלים, הציורים, ההקלטות והספרים שלך נשמרים ישירות במכשיר.

---עמוד---

כל 18 האפליקציות הפנימיות מסודרות בחמש קטגוריות:
1. כלים יומיים: שעון, מחשבון, פתקים מהירים ויומן.
2. מדיה ואחסון: נגן מוזיקה, מקליט קול, גלריה ומנהל קבצים.
3. מרכז למידה: ספרייה דיגיטלית, אוצר מילים, אימון מוח ומרכז חידונים.
4. יצירה ופנאי: ארקייד, לוח ציור, מעקב הרגלים ומעבדת רקעים.
5. מערכת: מידע מכשיר והגדרות.

---עמוד---

טיפ לשימוש יומי:
השתמש ב-Word Master לתרגול קצר של 5 דקות בכל יום, ושמור את הנתונים שלך מעת לעת באמצעות כפתור הגיבוי המקומי בהגדרות NEXUS.
כדי לבנות APK אמיתי ל-OIL SKY M303 Pro (Android 9), הורד את חבילת הפרויקט המלאה מתוך מסך הגדרות NEXUS ופתח אותה ב-Android Studio.`,
  },
];

export const INITIAL_FILES: VirtualFileEntry[] = [
  { id: 'folder-docs', name: 'מסמכים', type: 'folder', parentId: null, sizeBytes: 0, createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z' },
  { id: 'folder-music', name: 'מוזיקה', type: 'folder', parentId: null, sizeBytes: 0, createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z' },
  { id: 'folder-notes', name: 'גיבויים', type: 'folder', parentId: null, sizeBytes: 0, createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z' },
  {
    id: 'file-readme',
    name: 'README_NEXUS.txt',
    type: 'file',
    parentId: 'folder-docs',
    mimeType: 'text/plain',
    sizeBytes: 342,
    contentText: 'NEXUS — Personal Digital Universe\nLocal offline workspace for OIL SKY M303 Pro (Android 9.0, API 28).\nAll files added here persist locally in your browser storage.',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
];

export const PRESET_WORLD_CLOCKS = [
  { city: 'ירושלים', zone: 'Asia/Jerusalem' },
  { city: 'לונדון', zone: 'Europe/London' },
  { city: 'ניו יורק', zone: 'America/New_York' },
  { city: 'טוקיו', zone: 'Asia/Tokyo' },
  { city: 'ברלין', zone: 'Europe/Berlin' },
  { city: 'סידני', zone: 'Australia/Sydney' },
];

export const ACHIEVEMENT_DEFS: AchievementDef[] = [
  {
    id: 'explorer-5',
    title: 'מגלה עולמות',
    description: 'פתח 5 אפליקציות שונות במערכת NEXUS.',
    points: 50,
    category: 'ניווט',
    check: (_s, ctx) => ({ unlocked: ctx.uniqueAppsOpened >= 5, progress: Math.min(ctx.uniqueAppsOpened, 5), target: 5 }),
  },
  {
    id: 'explorer-18',
    title: 'שליטה מלאה',
    description: 'פתח לפחות 18 אפליקציות וכלים שונים במערכת.',
    points: 200,
    category: 'ניווט',
    check: (_s, ctx) => ({ unlocked: ctx.uniqueAppsOpened >= 18, progress: Math.min(ctx.uniqueAppsOpened, 18), target: 18 }),
  },
  {
    id: 'writer',
    title: 'כותב מתמיד',
    description: 'צור 3 פתקים חדשים ב-Quick Notes.',
    points: 60,
    category: 'פרודוקטיביות',
    check: (s) => ({ unlocked: s.totalNotesCreated >= 3, progress: Math.min(s.totalNotesCreated, 3), target: 3 }),
  },
  {
    id: 'scholar',
    title: 'חוקר מילים',
    description: 'תרגל 10 מילים ב-Word Master.',
    points: 80,
    category: 'למידה',
    check: (s) => ({ unlocked: s.totalWordsReviewed >= 10, progress: Math.min(s.totalWordsReviewed, 10), target: 10 }),
  },
  {
    id: 'habit-starter',
    title: 'בניית רצף',
    description: 'סמן 5 ביצועים יומיים במעקב ההרגלים.',
    points: 75,
    category: 'התמדה',
    check: (s) => ({ unlocked: s.totalHabitsChecked >= 5, progress: Math.min(s.totalHabitsChecked, 5), target: 5 }),
  },
  {
    id: 'artist',
    title: 'יוצר חזותי',
    description: 'שמור ציור אחד מתוך לוח הציור.',
    points: 60,
    category: 'יצירה',
    check: (s) => ({ unlocked: s.totalDrawingsSaved >= 1, progress: Math.min(s.totalDrawingsSaved, 1), target: 1 }),
  },
  {
    id: 'gamer',
    title: 'שחקן הארקייד',
    description: 'צבור 5 נקודות או יותר במשחק נחש הטורקיז.',
    points: 100,
    category: 'פנאי',
    check: (_s, ctx) => ({ unlocked: ctx.bestSnake >= 5, progress: Math.min(ctx.bestSnake, 5), target: 5 }),
  },
  {
    id: 'guardian',
    title: 'שומר הסודות',
    description: 'הגדר קוד PIN להגנה על הכספת האישית.',
    points: 90,
    category: 'פרטיות',
    check: (_s, ctx) => ({ unlocked: ctx.hasVaultPin, progress: ctx.hasVaultPin ? 1 : 0, target: 1 }),
  },
  {
    id: 'quiz-master',
    title: 'אלוף החידונים',
    description: 'השלם חידון אחד במרכז החידונים.',
    points: 70,
    category: 'למידה',
    check: (s) => ({ unlocked: s.totalQuizzesCompleted >= 1, progress: Math.min(s.totalQuizzesCompleted, 1), target: 1 }),
  },
  {
    id: 'sound-logger',
    title: 'אספן קולות',
    description: 'שמור הקלטה מקומית אחת במקליט הקול.',
    points: 70,
    category: 'מדיה',
    check: (s) => ({ unlocked: s.totalRecordingsSaved >= 1, progress: Math.min(s.totalRecordingsSaved, 1), target: 1 }),
  },
];
