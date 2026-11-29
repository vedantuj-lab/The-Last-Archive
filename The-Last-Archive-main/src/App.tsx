import React from 'react';
import { GameProvider, useGame } from './systems/GameStore';
import { ArchiveWorld } from './game/Scene/ArchiveWorld';
import {
  ArchiveMapScreen,
  EndingSummaryScreen,
  IntroSequenceScreen,
  MainMenuScreen,
} from './components/MainMenu/MainMenu';
import { GameHUD } from './components/GameHUD/GameHUD';
import {
  RelicInspectionModal,
  RelicJournalModal,
} from './components/RelicJournal/RelicJournalModal';
import { MissionTrackerModal } from './components/MissionTracker/MissionTrackerModal';
import {
  InvestigationModal,
  PuzzleModal,
  TimelineModal,
  TruthEngineModal,
} from './components/GameplayModals/InvestigationPuzzleModals';
import {
  CreditsModal,
  PauseModal,
  SettingsModal,
} from './components/PauseMenu/PauseSettingsModal';
import { ArchivistsFieldGuideModal } from './components/Tutorial/ArchivistFieldGuideModal';
import { ArchiveAssistantModal } from './components/Hints/ArchiveAssistantModal';
import { AuthModal, PlayerProfileModal } from './components/Auth/AuthProfileModals';
import { specialMechanismRegistry } from './systems/SpecialMechanism';

const ArchiveExperience: React.FC = () => {
  const { state, activeModal, closeModal, updateSpecialMechanism } = useGame();
  const activePlugin = specialMechanismRegistry.getActive();

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#060911]">
      {/* Persistent 3D World Canvas */}
      <ArchiveWorld />

      {/* Screen Overlays */}
      {state.screen === 'menu' && <MainMenuScreen />}
      {state.screen === 'intro' && <IntroSequenceScreen />}
      {state.screen === 'map' && <ArchiveMapScreen />}
      {state.screen === 'playing' && <GameHUD />}
      {state.screen === 'ending' && <EndingSummaryScreen />}

      {/* Interactive Modals */}
      {activeModal?.type === 'relic' && (
        <RelicInspectionModal relicId={activeModal.relicId} />
      )}
      {activeModal?.type === 'journal' && <RelicJournalModal />}
      {activeModal?.type === 'missions' && <MissionTrackerModal />}
      {activeModal?.type === 'field_guide' && <ArchivistsFieldGuideModal />}
      {activeModal?.type === 'hints' && <ArchiveAssistantModal />}
      {activeModal?.type === 'auth' && <AuthModal />}
      {activeModal?.type === 'profile' && <PlayerProfileModal />}
      {activeModal?.type === 'investigation' && (
        <InvestigationModal investigationId={activeModal.investigationId} />
      )}
      {activeModal?.type === 'puzzle' && <PuzzleModal puzzleId={activeModal.puzzleId} />}
      {activeModal?.type === 'timeline' && <TimelineModal />}
      {activeModal?.type === 'truth_engine' && <TruthEngineModal />}
      {activeModal?.type === 'pause' && <PauseModal />}
      {activeModal?.type === 'settings' && <SettingsModal />}
      {activeModal?.type === 'credits' && <CreditsModal />}
      {activeModal?.type === 'special_mechanism' &&
        activePlugin?.renderInteractiveModal?.(
          state.specialMechanism,
          updateSpecialMechanism,
          closeModal
        )}
    </div>
  );
};

export default function App() {
  return (
    <GameProvider>
      <ArchiveExperience />
    </GameProvider>
  );
}
