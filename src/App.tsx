/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { HomeDashboard } from './components/HomeDashboard';
import { BottomNav, TopBar } from './components/ui/AppShell';
import { MiniPlayer, ToastHost } from './components/ui/GlobalOverlays';
import { SearchOverlay } from './components/ui/SearchOverlay';
import { NexusProvider, useNexus } from './hooks/useNexusStore';

// Category A - Daily Tools
import { CalculatorApp } from './apps/daily/CalculatorApp';
import { CalendarApp } from './apps/daily/CalendarApp';
import { ClockApp } from './apps/daily/ClockApp';
import { QuickNotesApp } from './apps/daily/QuickNotesApp';

// Category B - Media Studio
import { FileManagerApp } from './apps/media/FileManagerApp';
import { GalleryApp } from './apps/media/GalleryApp';
import { MusicPlayerApp } from './apps/media/MusicPlayerApp';
import { VoiceRecorderApp } from './apps/media/VoiceRecorderApp';

// Category C - Learning Center
import { BrainTrainingApp } from './apps/learning/BrainTrainingApp';
import { EBooksApp } from './apps/learning/EBooksApp';
import { QuizCenterApp } from './apps/learning/QuizCenterApp';
import { WordMasterApp } from './apps/learning/WordMasterApp';

// Category D - Entertainment & Creation
import { ArcadeApp } from './apps/creative/ArcadeApp';
import { DrawingPadApp } from './apps/creative/DrawingPadApp';
import { HabitTrackerApp } from './apps/creative/HabitTrackerApp';
import { WallpaperLabApp } from './apps/creative/WallpaperLabApp';

// Category E - System
import { DeviceInfoApp } from './apps/system/DeviceInfoApp';
import { NexusSettingsApp } from './apps/system/NexusSettingsApp';

// Integrated System Tools
import { AchievementsApp } from './apps/tools/AchievementsApp';
import { MySpaceApp } from './apps/tools/MySpaceApp';
import { MyVaultApp } from './apps/tools/MyVaultApp';
import { NexusVoiceApp } from './apps/tools/NexusVoiceApp';

const NexusWorkspace: React.FC = () => {
  const { activeApp, currentTrackId } = useNexus();

  const renderActive = () => {
    switch (activeApp) {
      case 'clock':
        return <ClockApp />;
      case 'calculator':
        return <CalculatorApp />;
      case 'notes':
        return <QuickNotesApp />;
      case 'calendar':
        return <CalendarApp />;
      case 'music':
        return <MusicPlayerApp />;
      case 'recorder':
        return <VoiceRecorderApp />;
      case 'gallery':
        return <GalleryApp />;
      case 'files':
        return <FileManagerApp />;
      case 'ebooks':
        return <EBooksApp />;
      case 'words':
        return <WordMasterApp />;
      case 'brain':
        return <BrainTrainingApp />;
      case 'quiz':
        return <QuizCenterApp />;
      case 'arcade':
        return <ArcadeApp />;
      case 'drawing':
        return <DrawingPadApp />;
      case 'habits':
        return <HabitTrackerApp />;
      case 'wallpapers':
        return <WallpaperLabApp />;
      case 'device':
        return <DeviceInfoApp />;
      case 'settings':
        return <NexusSettingsApp />;
      case 'vault':
        return <MyVaultApp />;
      case 'space':
        return <MySpaceApp />;
      case 'voice':
        return <NexusVoiceApp />;
      case 'achievements':
        return <AchievementsApp />;
      case 'home':
      default:
        return <HomeDashboard />;
    }
  };

  const hasMiniPlayer = !!currentTrackId && activeApp !== 'music';

  return (
    <div className="min-h-dvh bg-[#06090C] text-[#EEF2F5]">
      <TopBar />
      <main className={hasMiniPlayer ? 'pb-36' : 'pb-24'}>{renderActive()}</main>
      <MiniPlayer />
      <BottomNav />
      <SearchOverlay />
      <ToastHost />
    </div>
  );
};

export default function App() {
  return (
    <NexusProvider>
      <NexusWorkspace />
    </NexusProvider>
  );
}
