import React, { useState } from 'react';
import { GameProvider, useGame } from './systems/GameStore';
import { ArchiveWorld } from './game/Scene/ArchiveWorld';
import {
  ArchiveMapScreen,
  AuthChoiceScreen,
  EndingSummaryScreen,
  IntroSequenceScreen,
  MainMenuScreen,
  StudioLogoSequence,
} from './components/MainMenu/MainMenu';
import { ArchiveCommandHubModal, GameHUD } from './components/GameHUD/GameHUD';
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
import { ArchivistDemoSimulationModal } from './components/Demo/ArchivistDemoSimulation';
import { specialMechanismRegistry } from './systems/SpecialMechanism';

const ArchiveExperience: React.FC = () => {
  const { state, activeModal, openModal, closeModal, updateSpecialMechanism } = useGame();
  const [showLogo, setShowLogo] = useState(true);
  const [showAuthChoice, setShowAuthChoice] = useState(false);
  const activePlugin = specialMechanismRegistry.getActive();

  const handleLogoComplete = () => {
    setShowLogo(false);
    setShowAuthChoice(true);
  };

  const handleSelectAccount = () => {
    setShowAuthChoice(false);
    openModal({ type: 'auth' });
  };

  const handleSelectGuest = () => {
    setShowAuthChoice(false);
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#060911]">
      {/* 1. Pure Logo Screen (When website opens, ONLY logo is visible) */}
      {showLogo ? (
        <StudioLogoSequence onComplete={handleLogoComplete} />
      ) : showAuthChoice ? (
        <AuthChoiceScreen
          onSelectAccount={handleSelectAccount}
          onSelectGuest={handleSelectGuest}
        />
      ) : (
        <>
          {/* Persistent 3D World Canvas */}
          <ArchiveWorld />

          {/* Screen Overlays */}
          {state.screen === 'menu' && <MainMenuScreen />}
          {state.screen === 'intro' && <IntroSequenceScreen />}
          {state.screen === 'map' && <ArchiveMapScreen />}
          {state.screen === 'playing' && <GameHUD />}
          {state.screen === 'ending' && <EndingSummaryScreen />}

          {/* Interactive Modals */}
          {activeModal?.type === 'command_hub' && <ArchiveCommandHubModal />}
          {activeModal?.type === 'relic' && (
            <RelicInspectionModal relicId={activeModal.relicId} />
          )}
          {activeModal?.type === 'journal' && <RelicJournalModal />}
          {activeModal?.type === 'missions' && <MissionTrackerModal />}
          {activeModal?.type === 'field_guide' && <ArchivistsFieldGuideModal />}
          {activeModal?.type === 'hints' && <ArchiveAssistantModal />}
          {activeModal?.type === 'auth' && <AuthModal />}
          {activeModal?.type === 'profile' && <PlayerProfileModal />}
          {activeModal?.type === 'demo_sim' && <ArchivistDemoSimulationModal />}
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
        </>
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
