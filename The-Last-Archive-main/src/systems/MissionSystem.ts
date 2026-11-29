import { SaveGameState } from './SaveSystem';

export interface MissionDef {
  id: string;
  number: number;
  title: string;
  objective: string;
  progressText: string;
  completed: boolean;
  current: number;
  target: number;
  spawnPoint: [number, number, number];
  spawnYaw: number;
}

export function computeMissions(state: SaveGameState): MissionDef[] {
  const visitedCount = state.visitedLocations.length;
  const relicCount = state.collectedRelics.length;
  const invCount = state.completedInvestigations.length;
  const puzzleCount = state.solvedPuzzles.length;

  const raw: Omit<MissionDef, 'completed'>[] = [
    {
      id: 'm1_beginning',
      number: 1,
      title: 'The Beginning',
      objective: 'Enter Forum Kingdom and initialize the neural archive link.',
      progressText: state.screen === 'playing' || state.visitedLocations.length > 0 ? 'Entered' : 'Pending',
      current: state.visitedLocations.length > 0 ? 1 : 0,
      target: 1,
      spawnPoint: [0, 0, 18],
      spawnYaw: Math.PI,
    },
    {
      id: 'm2_lost_memories',
      number: 2,
      title: 'Lost Memories',
      objective: 'Explore all five sectors of Forum Kingdom.',
      progressText: `${visitedCount}/5 Sectors`,
      current: visitedCount,
      target: 5,
      spawnPoint: [-22, 0, -8],
      spawnYaw: Math.PI / 2,
    },
    {
      id: 'm3_forgotten_relics',
      number: 3,
      title: 'Forgotten Relics',
      objective: 'Discover and collect all five historical 3D relics.',
      progressText: `${relicCount}/5 Relics`,
      current: relicCount,
      target: 5,
      spawnPoint: [22, 0, -8],
      spawnYaw: -Math.PI / 2,
    },
    {
      id: 'm4_hidden_history',
      number: 4,
      title: 'Hidden History',
      objective: 'Complete all three forensic archive investigations.',
      progressText: `${invCount}/3 Investigations`,
      current: invCount,
      target: 3,
      spawnPoint: [-16, 0, -22],
      spawnYaw: Math.PI / 4,
    },
    {
      id: 'm5_missing_truth',
      number: 5,
      title: 'The Missing Truth',
      objective: 'Solve all three encrypted and logical archive puzzles.',
      progressText: `${puzzleCount}/3 Puzzles`,
      current: puzzleCount,
      target: 3,
      spawnPoint: [0, 0, -75],
      spawnYaw: Math.PI,
    },
    {
      id: 'm6_reconstruct_history',
      number: 6,
      title: 'Reconstruct History',
      objective: 'Align the four historical phases on the Holographic Timeline.',
      progressText: state.timelineCompleted ? 'Reconstructed' : '0/1',
      current: state.timelineCompleted ? 1 : 0,
      target: 1,
      spawnPoint: [0, 0, -75],
      spawnYaw: Math.PI,
    },
    {
      id: 'm7_truth_engine',
      number: 7,
      title: 'The Truth Engine',
      objective: 'Evaluate all evidence and submit your verdict in the Truth Engine.',
      progressText: state.truthEngineChoice ? `Theory ${state.truthEngineChoice} Logged` : 'Pending',
      current: state.truthEngineChoice ? 1 : 0,
      target: 1,
      spawnPoint: [0, 0, -75],
      spawnYaw: Math.PI,
    },
    {
      id: 'm8_restore_kingdom',
      number: 8,
      title: 'Restore the Kingdom',
      objective: 'Activate the Central Archive Core to restore Forum Kingdom.',
      progressText: state.forumRestored ? 'Restored' : 'Pending',
      current: state.forumRestored ? 1 : 0,
      target: 1,
      spawnPoint: [0, 0, -75],
      spawnYaw: Math.PI,
    },
  ];

  return raw.map((m) => ({
    ...m,
    completed: m.current >= m.target,
  }));
}

export function getActiveMission(missions: MissionDef[]): MissionDef {
  return missions.find((m) => !m.completed) ?? missions[missions.length - 1];
}
