import { RelicId } from '../data/forumKingdomData';

export type DominoDecision = 'preserve' | 'quarantine';
export type ResonanceStatus = 'Stable' | 'Unstable' | 'Critical';

export interface DominoChainResult {
  relicId: RelicId;
  decision: DominoDecision;
  deltaStability: number;
  deltaCorruption: number;
  newStability: number;
  newCorruption: number;
  newStatus: ResonanceStatus;
  unlockedPassage: string | null;
  unlockedEvidence: { id: string; title: string; summary: string } | null;
  unlockedPuzzleClue: string | null;
  truthEngineDelta: { A: number; B: number };
  cascadeSummary: string[];
}

export interface MemoryDominoState {
  archiveStability: number; // 0 to 100
  corruptionLevel: number;  // 0 to 100
  memoryDecisions: Partial<Record<RelicId, DominoDecision>>;
  dominoHistory: Array<{
    relicId: RelicId;
    decision: DominoDecision;
    timestamp: string;
    summary: string;
  }>;
  unlockedPassages: string[];
  unlockedClues: string[];
}

export function createInitialDominoState(): MemoryDominoState {
  return {
    archiveStability: 60,
    corruptionLevel: 35,
    memoryDecisions: {},
    dominoHistory: [],
    unlockedPassages: [],
    unlockedClues: [],
  };
}

export function calculateResonanceStatus(stability: number, corruption: number): ResonanceStatus {
  if (stability >= 65 && corruption <= 40) return 'Stable';
  if (stability < 40 || corruption >= 65) return 'Critical';
  return 'Unstable';
}

export function evaluateDominoChain(
  relicId: RelicId,
  decision: DominoDecision,
  currentState: MemoryDominoState
): DominoChainResult {
  const isHighStability = currentState.archiveStability >= 50;

  let deltaStability = 0;
  let deltaCorruption = 0;
  let unlockedPassage: string | null = null;
  let unlockedEvidence: { id: string; title: string; summary: string } | null = null;
  let unlockedPuzzleClue: string | null = null;
  let truthEngineDelta = { A: 0, B: 0 };
  const cascadeSummary: string[] = [];

  switch (relicId) {
    case 'forgotten_thread':
      if (decision === 'preserve') {
        if (isHighStability) {
          deltaStability = +15;
          deltaCorruption = -10;
          unlockedPassage = 'West Wing Commons Gallery Bridge';
          unlockedEvidence = {
            id: 'ev_thread_preserved_clean',
            title: 'Founding Charter Re-Index',
            summary: 'Public manual index restored. Verified 14,200 member signatures intact.',
          };
          unlockedPuzzleClue = 'Clue: Founding charter explicitly prioritizes shared knowledge over profit.';
          truthEngineDelta = { A: 1, B: 1 };
          cascadeSummary.push('1. Relic Preserved: Forgotten Thread logged in Public Index.');
          cascadeSummary.push('2. Stability +15, Corruption -10: Commons power grid stabilized.');
          cascadeSummary.push('3. Passage Unlocked: West Wing Gallery Bridge active.');
          cascadeSummary.push('4. Evidence & Puzzle Clue: Clean founding charter record appended.');
          cascadeSummary.push('5. Truth Engine: Balanced +1 Theory A / +1 Theory B.');
        } else {
          deltaStability = -15;
          deltaCorruption = +15;
          unlockedPassage = 'Emergency Subfloor Conduit Bypass';
          unlockedEvidence = {
            id: 'ev_thread_preserved_surge',
            title: 'Power Surge Audit Log',
            summary: 'Re-indexing unverified thread triggered a voltage surge across local nodes.',
          };
          unlockedPuzzleClue = 'Clue: Emergency bypass reveals root execution timestamp.';
          truthEngineDelta = { A: 0, B: 2 };
          cascadeSummary.push('1. Relic Preserved (Low Stability): Triggered local power overload.');
          cascadeSummary.push('2. Stability -15, Corruption +15: Voltage surge in Sector 1.');
          cascadeSummary.push('3. Passage Unlocked: Subfloor Conduit Bypass accessible.');
          cascadeSummary.push('4. Evidence & Puzzle Clue: Override timestamp recovered.');
          cascadeSummary.push('5. Truth Engine: +2 Theory B (Deliberate Erasure).');
        }
      } else {
        // Quarantine
        deltaStability = +20;
        deltaCorruption = -15;
        unlockedPassage = 'Vault Containment Corridor A';
        unlockedEvidence = {
          id: 'ev_thread_quarantined',
          title: 'Quarantine Order #001',
          summary: 'Thread isolated inside containment vault to halt corruption spread.',
        };
        unlockedPuzzleClue = 'Clue: Quarantined header contains encrypted root key fragment.';
        truthEngineDelta = { A: 0, B: 3 };
        cascadeSummary.push('1. Relic Quarantined: Isolated inside Vault A.');
        cascadeSummary.push('2. Stability +20, Corruption -15: Corruption spread halted.');
        cascadeSummary.push('3. Passage Unlocked: Vault Containment Corridor A open.');
        cascadeSummary.push('4. Evidence & Puzzle Clue: Root key fragment recovered.');
        cascadeSummary.push('5. Truth Engine: +3 Theory B (Deliberate Erasure).');
      }
      break;

    case 'broken_avatar':
      if (decision === 'preserve') {
        if (isHighStability) {
          deltaStability = +15;
          deltaCorruption = -10;
          unlockedPassage = 'Founders Memorial Atrium';
          unlockedEvidence = {
            id: 'ev_avatar_preserved',
            title: 'Historian Mira_V Profile Recovery',
            summary: 'Mira_V profile restored. Verified 11,482 historical contributions.',
          };
          unlockedPuzzleClue = 'Clue: Profile suspension was issued by an unsigned system root token.';
          truthEngineDelta = { A: 1, B: 2 };
          cascadeSummary.push('1. Relic Preserved: Historian Mira_V avatar restored.');
          cascadeSummary.push('2. Stability +15, Corruption -10: Member Gallery illuminated.');
          cascadeSummary.push('3. Passage Unlocked: Founders Memorial Atrium opened.');
          cascadeSummary.push('4. Evidence & Puzzle Clue: Unsigned suspension token verified.');
          cascadeSummary.push('5. Truth Engine: +1 Theory A / +2 Theory B.');
        } else {
          deltaStability = -10;
          deltaCorruption = +20;
          unlockedPassage = 'Gallery Maintenance Trench';
          unlockedEvidence = {
            id: 'ev_avatar_glitch',
            title: 'Corrupted Profile Snapshot',
            summary: 'Avatar restoration glitched, exposing hidden suspension logs.',
          };
          unlockedPuzzleClue = 'Clue: Suspension date precedes the public shutdown notice.';
          truthEngineDelta = { A: 0, B: 2 };
          cascadeSummary.push('1. Relic Preserved (Low Stability): Profile restore glitched.');
          cascadeSummary.push('2. Stability -10, Corruption +20: Gallery light flickering.');
          cascadeSummary.push('3. Passage Unlocked: Gallery Maintenance Trench opened.');
          cascadeSummary.push('4. Evidence & Puzzle Clue: Anomalous suspension date exposed.');
          cascadeSummary.push('5. Truth Engine: +2 Theory B.');
        }
      } else {
        deltaStability = +15;
        deltaCorruption = -15;
        unlockedPassage = 'Gallery Isolation Cell';
        unlockedEvidence = {
          id: 'ev_avatar_quarantine',
          title: 'Suspended Account Audit',
          summary: 'Avatar quarantined in cell. Audit log proves account was frozen externally.',
        };
        unlockedPuzzleClue = 'Clue: Account freeze was automated via external directive.';
        truthEngineDelta = { A: 0, B: 3 };
        cascadeSummary.push('1. Relic Quarantined: Profile locked in isolation cell.');
        cascadeSummary.push('2. Stability +15, Corruption -15: Local network stabilized.');
        cascadeSummary.push('3. Passage Unlocked: Gallery Isolation Cell opened.');
        cascadeSummary.push('4. Evidence & Puzzle Clue: External directive proof logged.');
        cascadeSummary.push('5. Truth Engine: +3 Theory B.');
      }
      break;

    case 'archived_conversation':
      if (decision === 'preserve') {
        if (isHighStability) {
          deltaStability = +20;
          deltaCorruption = -10;
          unlockedPassage = 'Discussion Hall Main Stage';
          unlockedEvidence = {
            id: 'ev_conv_preserved',
            title: 'Debate Transcript #884 Complete',
            summary: 'Full transcript published. Confirms debate over board retirement.',
          };
          unlockedPuzzleClue = 'Clue: User Kestrel proposed read-only archive before purge.';
          truthEngineDelta = { A: 2, B: 1 };
          cascadeSummary.push('1. Relic Preserved: Debate Transcript #884 published.');
          cascadeSummary.push('2. Stability +20, Corruption -10: Auditorium screens online.');
          cascadeSummary.push('3. Passage Unlocked: Discussion Hall Main Stage open.');
          cascadeSummary.push('4. Evidence & Puzzle Clue: Voluntary sunset proposal logged.');
          cascadeSummary.push('5. Truth Engine: +2 Theory A / +1 Theory B.');
        } else {
          deltaStability = -15;
          deltaCorruption = +15;
          unlockedPassage = 'East Auditorium Balcony';
          unlockedEvidence = {
            id: 'ev_conv_flicker',
            title: 'Fragmented Debate Audio',
            summary: 'Audio transcript corrupt, highlighting moderator warnings.',
          };
          unlockedPuzzleClue = 'Clue: Moderator Sol warned of unauthorized thread pruning.';
          truthEngineDelta = { A: 1, B: 2 };
          cascadeSummary.push('1. Relic Preserved (Low Stability): Audio transcript fragmented.');
          cascadeSummary.push('2. Stability -15, Corruption +15: Screen feedback in Auditorium.');
          cascadeSummary.push('3. Passage Unlocked: East Auditorium Balcony accessible.');
          cascadeSummary.push('4. Evidence & Puzzle Clue: Moderator warning audio extracted.');
          cascadeSummary.push('5. Truth Engine: +1 Theory A / +2 Theory B.');
        }
      } else {
        deltaStability = +15;
        deltaCorruption = -20;
        unlockedPassage = 'Auditorium Archive Archive Vault';
        unlockedEvidence = {
          id: 'ev_conv_quarantine',
          title: 'Classified Debate Log',
          summary: 'Transcript quarantined. Security audit confirms external thread drop.',
        };
        unlockedPuzzleClue = 'Clue: Decommissioning bounties were offered by external consortium.';
        truthEngineDelta = { A: 0, B: 3 };
        cascadeSummary.push('1. Relic Quarantined: Debate Log sealed in vault.');
        cascadeSummary.push('2. Stability +15, Corruption -20: Corruption purged from East Wing.');
        cascadeSummary.push('3. Passage Unlocked: Auditorium Archive Vault opened.');
        cascadeSummary.push('4. Evidence & Puzzle Clue: External bounty proof exposed.');
        cascadeSummary.push('5. Truth Engine: +3 Theory B.');
      }
      break;

    case 'lost_moderator_log':
      if (decision === 'preserve') {
        deltaStability = +20;
        deltaCorruption = -20;
        unlockedPassage = 'Moderator Command Center';
        unlockedEvidence = {
          id: 'ev_modlog_preserved',
          title: 'Audit Trace PURGE_HISTORY_CASCADE',
          summary: 'Definitive proof: 94.6% database tables dropped via external key in 19 seconds.',
        };
        unlockedPuzzleClue = 'Clue: Override script executed at 03:14 UTC bypassing two-moderator quorum.';
        truthEngineDelta = { A: 0, B: 4 };
        cascadeSummary.push('1. Relic Preserved: Audit Trace PURGE_HISTORY_CASCADE verified.');
        cascadeSummary.push('2. Stability +20, Corruption -20: Moderator Control Vault unlocked.');
        cascadeSummary.push('3. Passage Unlocked: Moderator Command Center accessible.');
        cascadeSummary.push('4. Evidence & Puzzle Clue: 19-second database wipe proven.');
        cascadeSummary.push('5. Truth Engine: +4 Theory B (Definitive Deliberate Erasure).');
      } else {
        deltaStability = +25;
        deltaCorruption = -25;
        unlockedPassage = 'Security Core Containment Cell';
        unlockedEvidence = {
          id: 'ev_modlog_quarantine',
          title: 'Quarantined Root Certificate',
          summary: 'Unsigned root certificate quarantined. Confirms external takeover.',
        };
        unlockedPuzzleClue = 'Clue: Certificate origin traces to external directive server.';
        truthEngineDelta = { A: 0, B: 4 };
        cascadeSummary.push('1. Relic Quarantined: Unsigned Root Certificate isolated.');
        cascadeSummary.push('2. Stability +25, Corruption -25: Red alert cleared in Moderator Vault.');
        cascadeSummary.push('3. Passage Unlocked: Security Core Containment Cell open.');
        cascadeSummary.push('4. Evidence & Puzzle Clue: External server origin confirmed.');
        cascadeSummary.push('5. Truth Engine: +4 Theory B.');
      }
      break;

    case 'final_community_post':
      if (decision === 'preserve') {
        deltaStability = +25;
        deltaCorruption = -25;
        unlockedPassage = 'Central Archive Core Sanctum Overlook';
        unlockedEvidence = {
          id: 'ev_finalpost_preserved',
          title: 'Broadcast #FINAL Decoded',
          summary: '"We did not walk away. Our backups were overwritten mid-migration while we tried to seal the core."',
        };
        unlockedPuzzleClue = 'Clue: Final broadcast confirms active defense during the erasure.';
        truthEngineDelta = { A: 0, B: 4 };
        cascadeSummary.push('1. Relic Preserved: Broadcast #FINAL published across core network.');
        cascadeSummary.push('2. Stability +25, Corruption -25: Central Archive Core fully illuminated.');
        cascadeSummary.push('3. Passage Unlocked: Core Sanctum Overlook open.');
        cascadeSummary.push('4. Evidence & Puzzle Clue: Eyewitness backup defense logged.');
        cascadeSummary.push('5. Truth Engine: +4 Theory B (Conclusive Evidence).');
      } else {
        deltaStability = +20;
        deltaCorruption = -20;
        unlockedPassage = 'Sanctum Emergency Evacuation Vault';
        unlockedEvidence = {
          id: 'ev_finalpost_quarantine',
          title: 'Sealed Memory Crystal',
          summary: 'Broadcast crystal sealed in vault for perpetual preservation.',
        };
        unlockedPuzzleClue = 'Clue: Core seal code matches final archivist key.';
        truthEngineDelta = { A: 0, B: 3 };
        cascadeSummary.push('1. Relic Quarantined: Memory crystal sealed in Evacuation Vault.');
        cascadeSummary.push('2. Stability +20, Corruption -20: Sanctum corruption purged.');
        cascadeSummary.push('3. Passage Unlocked: Evacuation Vault opened.');
        cascadeSummary.push('4. Evidence & Puzzle Clue: Final Archivist key verified.');
        cascadeSummary.push('5. Truth Engine: +3 Theory B.');
      }
      break;
  }

  const newStability = Math.min(100, Math.max(0, currentState.archiveStability + deltaStability));
  const newCorruption = Math.min(100, Math.max(0, currentState.corruptionLevel + deltaCorruption));
  const newStatus = calculateResonanceStatus(newStability, newCorruption);

  return {
    relicId,
    decision,
    deltaStability,
    deltaCorruption,
    newStability,
    newCorruption,
    newStatus,
    unlockedPassage,
    unlockedEvidence,
    unlockedPuzzleClue,
    truthEngineDelta,
    cascadeSummary,
  };
}
