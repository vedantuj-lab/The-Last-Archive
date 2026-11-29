import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  FORUM_LOCATIONS,
  INVESTIGATIONS,
  InvestigationId,
  LocationId,
  PUZZLES,
  PuzzleId,
  RELICS,
  RelicId,
  detectLocationFromPosition,
} from '../data/forumKingdomData';
import {
  AudioSettings,
  GraphicsSettings,
  SaveGameState,
  ScreenState,
  SpecialMechanismState,
  clearSavedGame,
  createInitialSaveState,
  loadSavedGame,
  persistSaveGame,
} from './SaveSystem';
import { MissionDef, computeMissions, getActiveMission } from './MissionSystem';
import { audioManager } from '../audio/AudioManager';
import {
  DominoDecision,
  evaluateDominoChain,
} from './MemoryDominoSystem';

export type ActiveModal =
  | null
  | { type: 'relic'; relicId: RelicId }
  | { type: 'investigation'; investigationId: InvestigationId }
  | { type: 'puzzle'; puzzleId: PuzzleId }
  | { type: 'timeline' }
  | { type: 'truth_engine' }
  | { type: 'journal' }
  | { type: 'missions' }
  | { type: 'field_guide' }
  | { type: 'hints' }
  | { type: 'auth' }
  | { type: 'profile' }
  | { type: 'demo_sim' }
  | { type: 'command_hub' }
  | { type: 'pause' }
  | { type: 'settings' }
  | { type: 'credits' }
  | { type: 'special_mechanism' };

export type CharacterActionAnim =
  | 'none'
  | 'interact'
  | 'discover'
  | 'investigate'
  | 'restore';

export interface InteractableTarget {
  id: string;
  kind: 'relic' | 'investigation' | 'puzzle' | 'timeline' | 'truth_engine' | 'restore_core' | 'portal';
  label: string;
  position: [number, number, number];
  payload?: string;
}

export interface ToastNotice {
  id: number;
  title: string;
  detail?: string;
  tone: 'cyan' | 'gold' | 'emerald' | 'rose';
}

interface GameContextValue {
  state: SaveGameState;
  hasSaveFile: boolean;
  missions: MissionDef[];
  activeMission: MissionDef;
  activeModal: ActiveModal;
  restorationCinematicActive: boolean;
  restorationStage: number;
  nearestInteractable: InteractableTarget | null;
  actionAnim: CharacterActionAnim;
  cameraRecenterCounter: number;
  toasts: ToastNotice[];
  playerTransformRef: React.MutableRefObject<{
    x: number;
    y: number;
    z: number;
    yaw: number;
    speed: number;
    isRunning: boolean;
  }>;

  // Actions
  setScreen: (screen: ScreenState) => void;
  startNewGame: () => void;
  continueGame: () => void;
  enterForumKingdom: () => void;
  saveNow: () => void;
  resetProgress: () => void;
  openModal: (modal: ActiveModal) => void;
  closeModal: () => void;
  setNearestInteractable: (target: InteractableTarget | null) => void;
  triggerInteractable: (target: InteractableTarget) => void;
  teleportToLocation: (locId: LocationId) => void;
  collectRelic: (relicId: RelicId) => void;
  commitMemoryDomino: (relicId: RelicId, decision: DominoDecision) => void;
  inspectEvidence: (evidenceId: string, investigationId: InvestigationId) => void;
  solvePuzzle: (puzzleId: PuzzleId) => void;
  completeTimeline: () => void;
  submitTruthEngine: (choice: 'A' | 'B') => void;
  startRestorationCinematic: () => void;
  dismissTutorial: () => void;
  recenterCamera: () => void;
  updateAudioSettings: (patch: Partial<AudioSettings>) => void;
  updateGraphicsSettings: (patch: Partial<GraphicsSettings>) => void;
  updateSpecialMechanism: (patch: Partial<SpecialMechanismState>) => void;
  syncPlayerLocation: (x: number, z: number) => void;
  pushToast: (title: string, detail?: string, tone?: ToastNotice['tone']) => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialSave = useMemo(() => loadSavedGame(), []);
  const [hasSaveFile, setHasSaveFile] = useState<boolean>(Boolean(initialSave));
  const [state, setState] = useState<SaveGameState>(
    () => initialSave ?? createInitialSaveState()
  );
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [restorationCinematicActive, setRestorationCinematicActive] = useState(false);
  const [restorationStage, setRestorationStage] = useState(0);
  const [nearestInteractable, setNearestInteractable] = useState<InteractableTarget | null>(null);
  const [actionAnim, setActionAnim] = useState<CharacterActionAnim>('none');
  const [cameraRecenterCounter, setCameraRecenterCounter] = useState(0);
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  const playerTransformRef = useRef({
    x: state.playerPosition[0],
    y: state.playerPosition[1],
    z: state.playerPosition[2],
    yaw: Math.PI, // Facing -Z into the Forgotten Forum
    speed: 0,
    isRunning: false,
  });

  const actionTimerRef = useRef<number | null>(null);
  const toastIdRef = useRef(1);

  const pushToast = useCallback(
    (title: string, detail?: string, tone: ToastNotice['tone'] = 'cyan') => {
      const id = toastIdRef.current++;
      setToasts((prev) => [...prev.slice(-2), { id, title, detail, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const triggerActionAnim = useCallback((anim: CharacterActionAnim, durationMs = 800) => {
    if (actionTimerRef.current) window.clearTimeout(actionTimerRef.current);
    setActionAnim(anim);
    actionTimerRef.current = window.setTimeout(() => {
      setActionAnim('none');
    }, durationMs);
  }, []);

  // Keep audio manager synced with settings & screen
  useEffect(() => {
    audioManager.applySettings(state.audioSettings);
  }, [state.audioSettings]);

  useEffect(() => {
    if (restorationCinematicActive) {
      audioManager.setMusicMode('restoration');
    } else if (state.screen === 'menu' || state.screen === 'map') {
      audioManager.setMusicMode('menu');
    } else if (state.screen === 'intro') {
      audioManager.setMusicMode('intro');
    } else if (state.screen === 'playing') {
      audioManager.setMusicMode('explore');
    } else if (state.screen === 'ending') {
      audioManager.setMusicMode('restoration');
    }
  }, [state.screen, restorationCinematicActive]);

  // Unlock Web Audio on first user interaction
  useEffect(() => {
    const handleUnlock = () => audioManager.unlock();
    window.addEventListener('pointerdown', handleUnlock, { once: true });
    window.addEventListener('keydown', handleUnlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', handleUnlock);
      window.removeEventListener('keydown', handleUnlock);
    };
  }, []);

  // Auto-save whenever core progression changes while playing
  useEffect(() => {
    if (state.screen === 'playing' || state.screen === 'ending' || state.forumRestored) {
      const snapshot: SaveGameState = {
        ...state,
        playerPosition: [
          Number(playerTransformRef.current.x.toFixed(2)),
          0,
          Number(playerTransformRef.current.z.toFixed(2)),
        ],
      };
      if (persistSaveGame(snapshot)) {
        setHasSaveFile(true);
      }
    }
  }, [
    state.screen,
    state.currentLocation,
    state.visitedLocations,
    state.collectedRelics,
    state.inspectedEvidence,
    state.completedInvestigations,
    state.solvedPuzzles,
    state.timelineCompleted,
    state.truthEngineChoice,
    state.forumRestored,
    state.archivePoints,
    state.audioSettings,
    state.graphicsSettings,
  ]);

  const setScreen = useCallback((screen: ScreenState) => {
    audioManager.playSfx('interact');
    setState((prev) => ({ ...prev, screen }));
  }, []);

  const startNewGame = useCallback(() => {
    audioManager.unlock();
    audioManager.playSfx('terminal');
    const fresh = createInitialSaveState();
    fresh.screen = 'intro';
    playerTransformRef.current = {
      x: fresh.playerPosition[0],
      y: fresh.playerPosition[1],
      z: fresh.playerPosition[2],
      yaw: Math.PI,
      speed: 0,
      isRunning: false,
    };
    setState((prev) => ({
      ...fresh,
      audioSettings: prev.audioSettings,
      graphicsSettings: prev.graphicsSettings,
    }));
    setActiveModal(null);
    setRestorationCinematicActive(false);
    setRestorationStage(0);
  }, []);

  const continueGame = useCallback(() => {
    audioManager.unlock();
    audioManager.playSfx('terminal');
    const saved = loadSavedGame();
    if (saved) {
      playerTransformRef.current = {
        x: saved.playerPosition[0],
        y: 0,
        z: saved.playerPosition[2],
        yaw: Math.PI,
        speed: 0,
        isRunning: false,
      };
      setState({
        ...saved,
        screen: saved.forumRestored ? 'map' : 'playing',
      });
    } else {
      setState((prev) => ({ ...prev, screen: 'playing' }));
    }
    setActiveModal(null);
  }, []);

  const enterForumKingdom = useCallback(() => {
    audioManager.unlock();
    audioManager.playSfx('door');
    setState((prev) => ({
      ...prev,
      screen: 'playing',
      visitedLocations: prev.visitedLocations.includes('forgotten_forum')
        ? prev.visitedLocations
        : [...prev.visitedLocations, 'forgotten_forum'],
    }));
  }, []);

  const saveNow = useCallback(() => {
    const snapshot: SaveGameState = {
      ...state,
      playerPosition: [
        Number(playerTransformRef.current.x.toFixed(2)),
        0,
        Number(playerTransformRef.current.z.toFixed(2)),
      ],
    };
    persistSaveGame(snapshot);
    setHasSaveFile(true);
    audioManager.playSfx('terminal');
    pushToast('Archive State Saved', 'Progress written to local storage.', 'emerald');
  }, [state, pushToast]);

  const resetProgress = useCallback(() => {
    clearSavedGame();
    const fresh = createInitialSaveState();
    playerTransformRef.current = {
      x: fresh.playerPosition[0],
      y: 0,
      z: fresh.playerPosition[2],
      yaw: Math.PI,
      speed: 0,
      isRunning: false,
    };
    setState(fresh);
    setHasSaveFile(false);
    setActiveModal(null);
    setRestorationCinematicActive(false);
    setRestorationStage(0);
    audioManager.playSfx('glitch');
    pushToast('Progress Reset', 'All saved archive data cleared.', 'rose');
  }, [pushToast]);

  const openModal = useCallback((modal: ActiveModal) => {
    audioManager.playSfx('terminal');
    setActiveModal(modal);
  }, []);

  const closeModal = useCallback(() => {
    setActiveModal(null);
  }, []);

  const teleportToLocation = useCallback(
    (locId: LocationId) => {
      const def = FORUM_LOCATIONS.find((l) => l.id === locId);
      if (!def) return;
      audioManager.playSfx('door');
      playerTransformRef.current.x = def.spawnPoint[0];
      playerTransformRef.current.y = 0;
      playerTransformRef.current.z = def.spawnPoint[2];
      setCameraRecenterCounter((c) => c + 1);
      setState((prev) => ({
        ...prev,
        currentLocation: locId,
        playerPosition: def.spawnPoint,
        visitedLocations: prev.visitedLocations.includes(locId)
          ? prev.visitedLocations
          : [...prev.visitedLocations, locId],
      }));
      pushToast(`Entered ${def.name}`, def.subtitle, 'cyan');
    },
    [pushToast]
  );

  const syncPlayerLocation = useCallback(
    (x: number, z: number) => {
      const detected = detectLocationFromPosition(x, z);
      setState((prev) => {
        if (prev.currentLocation === detected && prev.visitedLocations.includes(detected)) {
          return prev;
        }
        const locDef = FORUM_LOCATIONS.find((l) => l.id === detected);
        if (locDef && prev.currentLocation !== detected) {
          pushToast(locDef.name, locDef.subtitle, 'cyan');
        }
        return {
          ...prev,
          currentLocation: detected,
          visitedLocations: prev.visitedLocations.includes(detected)
            ? prev.visitedLocations
            : [...prev.visitedLocations, detected],
        };
      });
    },
    [pushToast]
  );

  const collectRelic = useCallback(
    (relicId: RelicId) => {
      const def = RELICS.find((r) => r.id === relicId);
      if (!def) return;
      setState((prev) => {
        if (prev.collectedRelics.includes(relicId)) return prev;
        audioManager.playSfx('relic');
        triggerActionAnim('discover', 1800);
        pushToast(`Relic Recovered: ${def.name}`, `+${def.points} Archive Points`, 'gold');
        return {
          ...prev,
          collectedRelics: [...prev.collectedRelics, relicId],
          archivePoints: prev.archivePoints + def.points,
        };
      });
    },
    [pushToast, triggerActionAnim]
  );

  const commitMemoryDomino = useCallback(
    (relicId: RelicId, decision: DominoDecision) => {
      const def = RELICS.find((r) => r.id === relicId);
      if (!def) return;

      setState((prev) => {
        if (prev.dominoState.memoryDecisions[relicId]) return prev;

        const chain = evaluateDominoChain(relicId, decision, prev.dominoState);
        const isFirstCollect = !prev.collectedRelics.includes(relicId);

        audioManager.playSfx(decision === 'preserve' ? 'relic' : 'glitch');
        triggerActionAnim(decision === 'preserve' ? 'discover' : 'investigate', 2200);

        const actionText = decision === 'preserve' ? 'Preserved' : 'Quarantined';
        pushToast(
          `Memory ${actionText}: ${def.name}`,
          `Stability: ${chain.newStability}% (${chain.deltaStability >= 0 ? '+' : ''}${chain.deltaStability}%) · ${chain.newStatus}`,
          decision === 'preserve' ? 'emerald' : 'gold'
        );

        const nextDecisions = {
          ...prev.dominoState.memoryDecisions,
          [relicId]: decision,
        };

        const nextPassages =
          chain.unlockedPassage && !prev.dominoState.unlockedPassages.includes(chain.unlockedPassage)
            ? [...prev.dominoState.unlockedPassages, chain.unlockedPassage]
            : prev.dominoState.unlockedPassages;

        const nextClues =
          chain.unlockedPuzzleClue && !prev.dominoState.unlockedClues.includes(chain.unlockedPuzzleClue)
            ? [...prev.dominoState.unlockedClues, chain.unlockedPuzzleClue]
            : prev.dominoState.unlockedClues;

        const newHistoryItem = {
          relicId,
          decision,
          timestamp: new Date().toLocaleTimeString(),
          summary: chain.cascadeSummary[0] || `${def.name} ${actionText}`,
        };

        return {
          ...prev,
          collectedRelics: isFirstCollect ? [...prev.collectedRelics, relicId] : prev.collectedRelics,
          archivePoints: isFirstCollect ? prev.archivePoints + def.points : prev.archivePoints,
          dominoState: {
            ...prev.dominoState,
            archiveStability: chain.newStability,
            corruptionLevel: chain.newCorruption,
            memoryDecisions: nextDecisions,
            dominoHistory: [...prev.dominoState.dominoHistory, newHistoryItem],
            unlockedPassages: nextPassages,
            unlockedClues: nextClues,
          },
        };
      });
    },
    [pushToast, triggerActionAnim]
  );

  const inspectEvidence = useCallback(
    (evidenceId: string, investigationId: InvestigationId) => {
      const inv = INVESTIGATIONS.find((i) => i.id === investigationId);
      if (!inv) return;

      setState((prev) => {
        const nextInspected = prev.inspectedEvidence.includes(evidenceId)
          ? prev.inspectedEvidence
          : [...prev.inspectedEvidence, evidenceId];

        const allDone = inv.evidence.every((ev) => nextInspected.includes(ev.id));
        const alreadyCompleted = prev.completedInvestigations.includes(investigationId);

        if (allDone && !alreadyCompleted) {
          audioManager.playSfx('investigation');
          triggerActionAnim('investigate', 1400);
          pushToast(
            `Investigation Complete`,
            `${inv.title} (+${inv.points} Archive Points)`,
            'emerald'
          );
          return {
            ...prev,
            inspectedEvidence: nextInspected,
            completedInvestigations: [...prev.completedInvestigations, investigationId],
            archivePoints: prev.archivePoints + inv.points,
          };
        }

        audioManager.playSfx('interact');
        return {
          ...prev,
          inspectedEvidence: nextInspected,
        };
      });
    },
    [pushToast, triggerActionAnim]
  );

  const solvePuzzle = useCallback(
    (puzzleId: PuzzleId) => {
      const puzzle = PUZZLES.find((p) => p.id === puzzleId);
      if (!puzzle) return;
      setState((prev) => {
        if (prev.solvedPuzzles.includes(puzzleId)) return prev;
        audioManager.playSfx('puzzle_success');
        triggerActionAnim('interact', 1200);
        pushToast(`Puzzle Solved: ${puzzle.title}`, `+${puzzle.points} Archive Points`, 'emerald');
        return {
          ...prev,
          solvedPuzzles: [...prev.solvedPuzzles, puzzleId],
          archivePoints: prev.archivePoints + puzzle.points,
        };
      });
    },
    [pushToast, triggerActionAnim]
  );

  const completeTimeline = useCallback(() => {
    setState((prev) => {
      if (prev.timelineCompleted) return prev;
      audioManager.playSfx('timeline');
      triggerActionAnim('investigate', 1600);
      pushToast('Timeline Reconstructed', '+50 Archive Points', 'emerald');
      return {
        ...prev,
        timelineCompleted: true,
        archivePoints: prev.archivePoints + 50,
      };
    });
  }, [pushToast, triggerActionAnim]);

  const submitTruthEngine = useCallback(
    (choice: 'A' | 'B') => {
      setState((prev) => {
        const isFirst = prev.truthEngineChoice === null;
        audioManager.playSfx('truth_engine');
        triggerActionAnim('investigate', 1600);
        if (isFirst) {
          pushToast('Truth Engine Verdict Logged', '+60 Archive Points', 'gold');
        }
        return {
          ...prev,
          truthEngineChoice: choice,
          archivePoints: isFirst ? prev.archivePoints + 60 : prev.archivePoints,
        };
      });
    },
    [pushToast, triggerActionAnim]
  );

  const startRestorationCinematic = useCallback(() => {
    if (restorationCinematicActive) return;
    setActiveModal(null);
    setRestorationCinematicActive(true);
    setRestorationStage(1);
    audioManager.playSfx('restore');
    triggerActionAnim('restore', 9500);

    // Move player to sanctum overlook facing the Central Archive Core
    playerTransformRef.current.x = 0;
    playerTransformRef.current.y = 0;
    playerTransformRef.current.z = -37;
    playerTransformRef.current.yaw = Math.PI;

    const steps = [
      { delay: 1400, stage: 2 },
      { delay: 3000, stage: 3 },
      { delay: 4800, stage: 4 },
      { delay: 6800, stage: 5 },
    ];

    steps.forEach(({ delay, stage }) => {
      window.setTimeout(() => setRestorationStage(stage), delay);
    });

    window.setTimeout(() => {
      setState((prev) => {
        const bonus = prev.forumRestored ? 0 : 100;
        const unlocked = prev.unlockedCivilizations.includes('search_empire')
          ? prev.unlockedCivilizations
          : [...prev.unlockedCivilizations, 'search_empire' as const];
        return {
          ...prev,
          forumRestored: true,
          unlockedCivilizations: unlocked,
          archivePoints: prev.archivePoints + bonus,
          screen: 'ending',
        };
      });
      setRestorationCinematicActive(false);
      setRestorationStage(0);
    }, 9500);
  }, [restorationCinematicActive, triggerActionAnim]);

  const triggerInteractable = useCallback(
    (target: InteractableTarget) => {
      audioManager.unlock();
      switch (target.kind) {
        case 'relic':
          triggerActionAnim('interact', 1000);
          openModal({ type: 'relic', relicId: target.payload as RelicId });
          break;
        case 'investigation':
          triggerActionAnim('investigate', 1000);
          openModal({
            type: 'investigation',
            investigationId: target.payload as InvestigationId,
          });
          break;
        case 'puzzle':
          triggerActionAnim('interact', 1000);
          openModal({ type: 'puzzle', puzzleId: target.payload as PuzzleId });
          break;
        case 'timeline':
          triggerActionAnim('investigate', 1000);
          openModal({ type: 'timeline' });
          break;
        case 'truth_engine':
          triggerActionAnim('investigate', 1000);
          openModal({ type: 'truth_engine' });
          break;
        case 'restore_core':
          if (!state.timelineCompleted || !state.truthEngineChoice) {
            audioManager.playSfx('puzzle_fail');
            pushToast(
              'Archive Core Sealed',
              'Complete the Holographic Timeline and Truth Engine in the Final Archive first.',
              'rose'
            );
            return;
          }
          startRestorationCinematic();
          break;
        case 'portal':
          if (target.payload) {
            teleportToLocation(target.payload as LocationId);
          }
          break;
      }
    },
    [
      openModal,
      pushToast,
      startRestorationCinematic,
      state.timelineCompleted,
      state.truthEngineChoice,
      teleportToLocation,
      triggerActionAnim,
    ]
  );

  const dismissTutorial = useCallback(() => {
    setState((prev) => ({ ...prev, tutorialDismissed: true }));
  }, []);

  const recenterCamera = useCallback(() => {
    setCameraRecenterCounter((c) => c + 1);
  }, []);

  const updateAudioSettings = useCallback((patch: Partial<AudioSettings>) => {
    setState((prev) => ({
      ...prev,
      audioSettings: { ...prev.audioSettings, ...patch },
    }));
  }, []);

  const updateGraphicsSettings = useCallback((patch: Partial<GraphicsSettings>) => {
    setState((prev) => ({
      ...prev,
      graphicsSettings: { ...prev.graphicsSettings, ...patch },
    }));
  }, []);

  const updateSpecialMechanism = useCallback((patch: Partial<SpecialMechanismState>) => {
    setState((prev) => ({
      ...prev,
      specialMechanism: { ...prev.specialMechanism, ...patch },
    }));
  }, []);

  const missions = useMemo(() => computeMissions(state), [state]);
  const activeMission = useMemo(() => getActiveMission(missions), [missions]);

  const value: GameContextValue = {
    state,
    hasSaveFile,
    missions,
    activeMission,
    activeModal,
    restorationCinematicActive,
    restorationStage,
    nearestInteractable,
    actionAnim,
    cameraRecenterCounter,
    toasts,
    playerTransformRef,
    setScreen,
    startNewGame,
    continueGame,
    enterForumKingdom,
    saveNow,
    resetProgress,
    openModal,
    closeModal,
    setNearestInteractable,
    triggerInteractable,
    teleportToLocation,
    collectRelic,
    commitMemoryDomino,
    inspectEvidence,
    solvePuzzle,
    completeTimeline,
    submitTruthEngine,
    startRestorationCinematic,
    dismissTutorial,
    recenterCamera,
    updateAudioSettings,
    updateGraphicsSettings,
    updateSpecialMechanism,
    syncPlayerLocation,
    pushToast,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}
