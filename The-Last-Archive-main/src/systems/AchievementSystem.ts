import { SaveGameState } from './SaveSystem';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  points: number;
}

export const ALL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_memory',
    title: 'FIRST MEMORY',
    description: 'Recover your first historical relic artifact from the ruins.',
    icon: 'Sparkles',
    points: 25,
  },
  {
    id: 'archive_explorer',
    title: 'ARCHIVE EXPLORER',
    description: 'Physically travel and discover all five connected sectors of Forum Kingdom.',
    icon: 'Compass',
    points: 50,
  },
  {
    id: 'truth_seeker',
    title: 'TRUTH SEEKER',
    description: 'Complete a forensic investigation terminal record chain.',
    icon: 'Search',
    points: 35,
  },
  {
    id: 'memory_keeper',
    title: 'MEMORY KEEPER',
    description: 'Commit a PRESERVE decision in the Memory Domino Protocol.',
    icon: 'ShieldCheck',
    points: 30,
  },
  {
    id: 'containment_protocol',
    title: 'CONTAINMENT PROTOCOL',
    description: 'Commit a QUARANTINE decision in the Memory Domino Protocol.',
    icon: 'Lock',
    points: 30,
  },
  {
    id: 'history_reconstructed',
    title: 'HISTORY RECONSTRUCTED',
    description: 'Successfully reconstruct the four-phase Holographic Timeline.',
    icon: 'Layers',
    points: 50,
  },
  {
    id: 'the_last_archivist',
    title: 'THE LAST ARCHIVIST',
    description: 'Re-activate the Central Core and restore Forum Kingdom.',
    icon: 'Award',
    points: 100,
  },
];

export function checkUnlockedAchievements(
  state: SaveGameState,
  currentlyUnlocked: string[] = []
): Achievement[] {
  const newUnlocked: Achievement[] = [];

  // FIRST MEMORY
  if (!currentlyUnlocked.includes('first_memory') && state.collectedRelics.length >= 1) {
    const ach = ALL_ACHIEVEMENTS.find((a) => a.id === 'first_memory');
    if (ach) newUnlocked.push(ach);
  }

  // ARCHIVE EXPLORER
  if (!currentlyUnlocked.includes('archive_explorer') && state.visitedLocations.length >= 5) {
    const ach = ALL_ACHIEVEMENTS.find((a) => a.id === 'archive_explorer');
    if (ach) newUnlocked.push(ach);
  }

  // TRUTH SEEKER
  if (!currentlyUnlocked.includes('truth_seeker') && state.completedInvestigations.length >= 1) {
    const ach = ALL_ACHIEVEMENTS.find((a) => a.id === 'truth_seeker');
    if (ach) newUnlocked.push(ach);
  }

  // MEMORY KEEPER
  if (
    !currentlyUnlocked.includes('memory_keeper') &&
    Object.values(state.dominoState.memoryDecisions).includes('preserve')
  ) {
    const ach = ALL_ACHIEVEMENTS.find((a) => a.id === 'memory_keeper');
    if (ach) newUnlocked.push(ach);
  }

  // CONTAINMENT PROTOCOL
  if (
    !currentlyUnlocked.includes('containment_protocol') &&
    Object.values(state.dominoState.memoryDecisions).includes('quarantine')
  ) {
    const ach = ALL_ACHIEVEMENTS.find((a) => a.id === 'containment_protocol');
    if (ach) newUnlocked.push(ach);
  }

  // HISTORY RECONSTRUCTED
  if (!currentlyUnlocked.includes('history_reconstructed') && state.timelineCompleted) {
    const ach = ALL_ACHIEVEMENTS.find((a) => a.id === 'history_reconstructed');
    if (ach) newUnlocked.push(ach);
  }

  // THE LAST ARCHIVIST
  if (!currentlyUnlocked.includes('the_last_archivist') && state.forumRestored) {
    const ach = ALL_ACHIEVEMENTS.find((a) => a.id === 'the_last_archivist');
    if (ach) newUnlocked.push(ach);
  }

  return newUnlocked;
}
