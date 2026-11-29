import { RELICS, RelicDef, RelicId } from '../data/forumKingdomData';
import { DominoDecision } from './MemoryDominoSystem';

export interface TruthEngineEvaluation {
  collectedEvidence: RelicDef[];
  scoreA: number;
  scoreB: number;
  maxPossibleA: number;
  maxPossibleB: number;
  leadingTheory: 'A' | 'B' | 'TIE';
  evidenceStrengthLabel: string;
}

export function evaluateTruthEngine(
  collectedRelicIds: string[],
  dominoDecisions: Partial<Record<RelicId, DominoDecision>> = {}
): TruthEngineEvaluation {
  const collectedEvidence = RELICS.filter((r) => collectedRelicIds.includes(r.id));

  let scoreA = 0;
  let scoreB = 0;
  for (const relic of collectedEvidence) {
    scoreA += relic.theoryWeights.A;
    scoreB += relic.theoryWeights.B;

    const decision = dominoDecisions[relic.id];
    if (decision === 'quarantine') {
      scoreB += 2; // Quarantine decision logs extra audit proof of external tampering
    } else if (decision === 'preserve' && relic.id === 'forgotten_thread') {
      scoreA += 1; // Preserving founding thread highlights early community ideals
    }
  }

  const maxPossibleA = RELICS.reduce((sum, r) => sum + r.theoryWeights.A, 0); // 4
  const maxPossibleB = RELICS.reduce((sum, r) => sum + r.theoryWeights.B, 0); // 9

  const leadingTheory: 'A' | 'B' | 'TIE' =
    scoreA > scoreB ? 'A' : scoreB > scoreA ? 'B' : 'TIE';

  let evidenceStrengthLabel = 'Insufficient Evidence';
  if (collectedEvidence.length >= 5) {
    evidenceStrengthLabel = 'Complete Forensics (5/5 Relics)';
  } else if (collectedEvidence.length >= 3) {
    evidenceStrengthLabel = `Substantial Record (${collectedEvidence.length}/5 Relics)`;
  } else if (collectedEvidence.length >= 1) {
    evidenceStrengthLabel = `Fragmentary Record (${collectedEvidence.length}/5 Relics)`;
  }

  return {
    collectedEvidence,
    scoreA,
    scoreB,
    maxPossibleA,
    maxPossibleB,
    leadingTheory,
    evidenceStrengthLabel,
  };
}

export function getConclusionFeedback(
  choice: 'A' | 'B',
  evaluation: TruthEngineEvaluation
): {
  supported: boolean;
  headline: string;
  explanation: string;
} {
  if (choice === 'B') {
    if (evaluation.scoreB > evaluation.scoreA) {
      return {
        supported: true,
        headline: 'Theory B Supported by Archive Forensics',
        explanation: `Your conclusion aligns with the deterministic evidence (${evaluation.scoreB} pts for Deliberate Erasure vs. ${evaluation.scoreA} pts for Voluntary Abandonment). The Lost Moderator Log and Final Community Post confirm an external root purge erased 94.6% of records while archivists were trying to preserve backups.`,
      };
    }
    return {
      supported: false,
      headline: 'Premature Deliberate Erasure Verdict',
      explanation: `You selected Deliberate Erasure, though you have currently logged ${evaluation.scoreB} pts for Theory B against ${evaluation.scoreA} pts for Theory A. Recovering the Moderator Log and Final Community Post provides definitive proof.`,
    };
  }

  // Choice A
  if (evaluation.scoreA > evaluation.scoreB) {
    return {
      supported: true,
      headline: 'Consistent with Early Fragments Only',
      explanation: `Based on your current fragments (${evaluation.scoreA} pts vs. ${evaluation.scoreB} pts), Voluntary Abandonment appears plausible. Deeper records in the Moderator Room and Final Archive may challenge this narrative.`,
    };
  }

  return {
    supported: false,
    headline: 'Contradicted by Recovered Evidence',
    explanation: `You selected Voluntary Abandonment (${evaluation.scoreA} pts), which is outweighed by Deliberate Erasure (${evaluation.scoreB} pts). Audit traces prove historical tables were dropped via external override before members left.`,
  };
}
