import { CivilizationId, LocationId } from '../data/forumKingdomData';
import {
  MemoryDominoState,
  createInitialDominoState,
} from './MemoryDominoSystem';

export type ScreenState = 'menu' | 'intro' | 'map' | 'playing' | 'ending';

export interface AudioSettings {
  masterMuted: boolean;
  musicVolume: number;
  sfxVolume: number;
}

export interface GraphicsSettings {
  quality: 'high' | 'low';
  shadows: boolean;
  particles: boolean;
}

export interface SpecialMechanismState {
  enabled: boolean;
  mechanismId: string | null;
  payload: Record<string, unknown>;
}

export interface SaveGameState {
  version: number;
  savedAt: string;
  screen: ScreenState;
  currentLocation: LocationId;
  playerPosition: [number, number, number];
  visitedLocations: LocationId[];
  collectedRelics: string[];
  inspectedEvidence: string[];
  completedInvestigations: string[];
  solvedPuzzles: string[];
  timelineCompleted: boolean;
  truthEngineChoice: 'A' | 'B' | null;
  forumRestored: boolean;
  unlockedCivilizations: CivilizationId[];
  archivePoints: number;
  tutorialDismissed: boolean;
  audioSettings: AudioSettings;
  graphicsSettings: GraphicsSettings;
  specialMechanism: SpecialMechanismState;
  dominoState: MemoryDominoState;
}

const SAVE_KEY = 'the_last_archive_save_v1';

export function createInitialSaveState(): SaveGameState {
  return {
    version: 1,
    savedAt: new Date().toISOString(),
    screen: 'menu',
    currentLocation: 'forgotten_forum',
    playerPosition: [0, 0, 3.5],
    visitedLocations: ['forgotten_forum'],
    collectedRelics: [],
    inspectedEvidence: [],
    completedInvestigations: [],
    solvedPuzzles: [],
    timelineCompleted: false,
    truthEngineChoice: null,
    forumRestored: false,
    unlockedCivilizations: ['forum_kingdom'],
    archivePoints: 0,
    tutorialDismissed: false,
    audioSettings: {
      masterMuted: false,
      musicVolume: 0.45,
      sfxVolume: 0.65,
    },
    graphicsSettings: {
      quality: 'high',
      shadows: true,
      particles: true,
    },
    specialMechanism: {
      enabled: false,
      mechanismId: null,
      payload: {},
    },
    dominoState: createInitialDominoState(),
  };
}

export function loadSavedGame(): SaveGameState | null {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SaveGameState>;
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) {
      return null;
    }
    const base = createInitialSaveState();
    return {
      ...base,
      ...parsed,
      playerPosition:
        Array.isArray(parsed.playerPosition) && parsed.playerPosition.length === 3
          ? [
              Number(parsed.playerPosition[0]) || 0,
              Number(parsed.playerPosition[1]) || 0,
              Number(parsed.playerPosition[2]) || 3.5,
            ]
          : base.playerPosition,
      visitedLocations: Array.isArray(parsed.visitedLocations)
        ? parsed.visitedLocations
        : base.visitedLocations,
      collectedRelics: Array.isArray(parsed.collectedRelics)
        ? parsed.collectedRelics
        : [],
      inspectedEvidence: Array.isArray(parsed.inspectedEvidence)
        ? parsed.inspectedEvidence
        : [],
      completedInvestigations: Array.isArray(parsed.completedInvestigations)
        ? parsed.completedInvestigations
        : [],
      solvedPuzzles: Array.isArray(parsed.solvedPuzzles) ? parsed.solvedPuzzles : [],
      unlockedCivilizations: Array.isArray(parsed.unlockedCivilizations)
        ? parsed.unlockedCivilizations
        : ['forum_kingdom'],
      audioSettings: {
        ...base.audioSettings,
        ...(parsed.audioSettings || {}),
      },
      graphicsSettings: {
        ...base.graphicsSettings,
        ...(parsed.graphicsSettings || {}),
      },
      specialMechanism: {
        ...base.specialMechanism,
        ...(parsed.specialMechanism || {}),
      },
      dominoState: {
        ...base.dominoState,
        ...(parsed.dominoState || {}),
        memoryDecisions: {
          ...(base.dominoState.memoryDecisions || {}),
          ...((parsed.dominoState && parsed.dominoState.memoryDecisions) || {}),
        },
        dominoHistory: Array.isArray(parsed.dominoState?.dominoHistory)
          ? parsed.dominoState.dominoHistory
          : base.dominoState.dominoHistory,
        unlockedPassages: Array.isArray(parsed.dominoState?.unlockedPassages)
          ? parsed.dominoState.unlockedPassages
          : base.dominoState.unlockedPassages,
        unlockedClues: Array.isArray(parsed.dominoState?.unlockedClues)
          ? parsed.dominoState.unlockedClues
          : base.dominoState.unlockedClues,
      },
    };
  } catch {
    return null;
  }
}

export function persistSaveGame(state: SaveGameState): boolean {
  try {
    const payload: SaveGameState = {
      ...state,
      savedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function clearSavedGame(): void {
  try {
    window.localStorage.removeItem(SAVE_KEY);
  } catch {
    // Ignore storage errors
  }
}
