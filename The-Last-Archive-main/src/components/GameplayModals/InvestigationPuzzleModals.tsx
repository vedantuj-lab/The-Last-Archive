import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Scale,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  INVESTIGATIONS,
  InvestigationId,
  PUZZLES,
  PuzzleId,
  TIMELINE_EVENTS,
} from '../../data/forumKingdomData';
import { useGame } from '../../systems/GameStore';
import { evaluateTruthEngine, getConclusionFeedback } from '../../systems/TruthEngine';
import { audioManager } from '../../audio/AudioManager';

export const InvestigationModal: React.FC<{ investigationId: InvestigationId }> = ({
  investigationId,
}) => {
  const { state, inspectEvidence, closeModal } = useGame();
  const inv = INVESTIGATIONS.find((i) => i.id === investigationId);
  if (!inv) return null;

  const isCompleted = state.completedInvestigations.includes(inv.id);
  const inspectedCount = inv.evidence.filter((ev) =>
    state.inspectedEvidence.includes(ev.id)
  ).length;

  return (
    <div className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-[#060911]/85 p-4">
      <div className="w-full max-w-2xl rounded-2xl border border-sky-500/40 bg-[#0a101d] p-6 md:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <div className="font-mono-tabular text-xs text-sky-400 uppercase">
              Forensic Investigation · {inspectedCount}/{inv.evidence.length} Evidence Examined
            </div>
            <h2 className="font-display mt-1 text-2xl font-bold text-white">{inv.title}</h2>
          </div>
          <button
            onClick={closeModal}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-4 text-sm text-slate-300">{inv.summary}</p>

        <div className="mt-5 space-y-3">
          {inv.evidence.map((ev) => {
            const examined = state.inspectedEvidence.includes(ev.id);
            return (
              <div
                key={ev.id}
                className={`rounded-xl border p-4 ${
                  examined
                    ? 'border-emerald-500/40 bg-emerald-950/15'
                    : 'border-slate-700 bg-slate-900/75'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h4 className="font-display text-base font-semibold text-white">
                      {ev.title}
                    </h4>
                    <div className="text-xs text-slate-400">{ev.source}</div>
                  </div>
                  {examined ? (
                    <span className="flex items-center gap-1 text-xs font-medium text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" />
                      Verified
                    </span>
                  ) : (
                    <button
                      onClick={() => inspectEvidence(ev.id, inv.id)}
                      className="flex items-center gap-1.5 rounded-lg bg-sky-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400"
                    >
                      <Search className="h-3.5 w-3.5" />
                      Inspect Evidence
                    </button>
                  )}
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-200">{ev.excerpt}</p>
              </div>
            );
          })}
        </div>

        {isCompleted ? (
          <div className="mt-5 rounded-xl border border-emerald-500/40 bg-emerald-950/25 p-4">
            <div className="text-xs font-semibold text-emerald-400 uppercase">
              Investigation Conclusion (+{inv.points} Archive Points)
            </div>
            <p className="mt-1.5 text-sm text-slate-100">{inv.conclusion}</p>
          </div>
        ) : (
          <div className="mt-5 text-xs text-slate-400">
            Inspect every evidence record above to finalize this investigation.
          </div>
        )}
      </div>
    </div>
  );
};

export const PuzzleModal: React.FC<{ puzzleId: PuzzleId }> = ({ puzzleId }) => {
  const { state, solvePuzzle, closeModal } = useGame();
  const puzzle = PUZZLES.find((p) => p.id === puzzleId);
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [cipherInput, setCipherInput] = useState<string>('');
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  if (!puzzle) return null;
  const isSolved = state.solvedPuzzles.includes(puzzle.id);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSolved) return;

    if (puzzle.id === 'missing_knowledge') {
      if (selectedOption === 'B') {
        setFeedback({ ok: true, msg: 'Correct! Founding charter restored (+40 Points).' });
        solvePuzzle('missing_knowledge');
      } else {
        audioManager.playSfx('puzzle_fail');
        setFeedback({
          ok: false,
          msg: 'Incorrect. Review the Forgotten Thread charter and try again.',
        });
      }
    } else if (puzzle.id === 'conflicting_records') {
      if (selectedOption === 'CONTRADICTION') {
        setFeedback({
          ok: true,
          msg: 'Correct! Deliberate deletion contradicts the abandonment narrative (+40 Points).',
        });
        solvePuzzle('conflicting_records');
      } else {
        audioManager.playSfx('puzzle_fail');
        setFeedback({
          ok: false,
          msg: 'Not quite. Compare the two records carefully to spot the logical contradiction.',
        });
      }
    } else if (puzzle.id === 'encrypted_message') {
      const normalized = cipherInput.trim().toUpperCase().replace(/\s+/g, ' ');
      if (normalized === 'ENCODE THE ARCHIVE') {
        setFeedback({
          ok: true,
          msg: 'Decryption succeeded: ENCODE THE ARCHIVE (+40 Points).',
        });
        solvePuzzle('encrypted_message');
      } else {
        audioManager.playSfx('puzzle_fail');
        setFeedback({
          ok: false,
          msg: 'Decryption failed. Shift each letter in "FODIPEF UIF BSDIJWF" one letter backward (F -> E).',
        });
      }
    }
  };

  return (
    <div className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-[#060911]/85 p-4">
      <div className="w-full max-w-xl rounded-2xl border border-cyan-500/40 bg-[#0a101d] p-6 md:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <div className="font-mono-tabular text-xs text-cyan-400 uppercase">
              Archive Decryption · {puzzle.points} Points
            </div>
            <h2 className="font-display mt-1 text-2xl font-bold text-white">{puzzle.title}</h2>
          </div>
          <button
            onClick={closeModal}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {puzzle.id === 'missing_knowledge' && (
            <>
              <p className="rounded-xl border border-slate-800 bg-[#060911] p-4 text-base font-medium text-white">
                &ldquo;The community was originally created to preserve ______.&rdquo;
              </p>
              <div className="space-y-2">
                {[
                  { id: 'A', label: 'A. Wealth' },
                  { id: 'B', label: 'B. Shared knowledge' },
                  { id: 'C', label: 'C. Personal information' },
                  { id: 'D', label: 'D. Entertainment' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isSolved}
                    onClick={() => setSelectedOption(opt.id)}
                    className={`w-full rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors ${
                      (isSolved && opt.id === 'B') || selectedOption === opt.id
                        ? 'border-cyan-400 bg-cyan-500/15 text-white'
                        : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </>
          )}

          {puzzle.id === 'conflicting_records' && (
            <>
              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-xl border border-slate-800 bg-[#060911] p-4">
                  <div className="text-xs font-semibold text-sky-400">Record A</div>
                  <p className="mt-1.5 text-sm text-slate-200">
                    &ldquo;The community members voluntarily abandoned the platform.&rdquo;
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-[#060911] p-4">
                  <div className="text-xs font-semibold text-rose-400">Record B</div>
                  <p className="mt-1.5 text-sm text-slate-200">
                    &ldquo;Important historical records were mysteriously deleted.&rdquo;
                  </p>
                </div>
              </div>
              <div className="space-y-2">
                {[
                  {
                    id: 'HARMONY',
                    label: 'Both records confirm members deleted their own posts peacefully.',
                  },
                  {
                    id: 'CONTRADICTION',
                    label:
                      'Contradiction: Mysterious record deletion undermines the claim of purely voluntary abandonment.',
                  },
                  {
                    id: 'UNRELATED',
                    label: 'The records refer to two completely different centuries.',
                  },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isSolved}
                    onClick={() => setSelectedOption(opt.id)}
                    className={`w-full rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors ${
                      (isSolved && opt.id === 'CONTRADICTION') || selectedOption === opt.id
                        ? 'border-cyan-400 bg-cyan-500/15 text-white'
                        : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </>
          )}

          {puzzle.id === 'encrypted_message' && (
            <>
              <div className="rounded-xl border border-rose-500/35 bg-[#060911] p-5 text-center">
                <div className="text-xs text-slate-400">Intercepted Ciphertext</div>
                <div className="font-mono-tabular mt-2 text-2xl font-bold tracking-widest text-rose-400">
                  FODIPEF UIF BSDIJWF
                </div>
              </div>
              <p className="text-xs text-slate-300">
                Clue: Every letter has been shifted forward by one alphabet position. Shift
                each letter backward by one to decode the message.
              </p>
              <input
                type="text"
                disabled={isSolved}
                value={isSolved ? 'ENCODE THE ARCHIVE' : cipherInput}
                onChange={(e) => setCipherInput(e.target.value)}
                placeholder="Enter decoded phrase..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 font-mono text-sm text-white uppercase focus:border-cyan-400 focus:outline-none"
              />
            </>
          )}

          {feedback && (
            <div
              className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
                feedback.ok
                  ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-300'
                  : 'border-rose-500/40 bg-rose-950/30 text-rose-300'
              }`}
            >
              {feedback.ok ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{feedback.msg}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            {isSolved ? (
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                Puzzle Solved
              </div>
            ) : (
              <button
                type="submit"
                className="rounded-lg bg-cyan-500 px-6 py-2.5 font-display text-sm font-semibold text-slate-950 hover:bg-cyan-400"
              >
                Submit Solution
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export const TimelineModal: React.FC = () => {
  const { state, completeTimeline, closeModal } = useGame();
  const [items, setItems] = useState(() => {
    if (state.timelineCompleted) return [...TIMELINE_EVENTS];
    // Deterministic scrambled initial sequence
    return [
      TIMELINE_EVENTS[2],
      TIMELINE_EVENTS[0],
      TIMELINE_EVENTS[3],
      TIMELINE_EVENTS[1],
    ];
  });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const moveItem = (idx: number, dir: -1 | 1) => {
    if (state.timelineCompleted) return;
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= items.length) return;
    const copy = [...items];
    const [picked] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, picked);
    setItems(copy);
    setErrorMsg(null);
  };

  const handleSubmit = () => {
    const isCorrect = items.every((ev, idx) => ev.order === idx + 1);
    if (isCorrect) {
      setErrorMsg(null);
      completeTimeline();
    } else {
      audioManager.playSfx('puzzle_fail');
      setErrorMsg(
        'Chronology mismatch. Arrange from founding -> internal disagreement -> record disappearance -> collapse.'
      );
    }
  };

  return (
    <div className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-[#060911]/85 p-4">
      <div className="w-full max-w-2xl rounded-2xl border border-purple-500/45 bg-[#0a101d] p-6 md:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <div className="font-mono-tabular text-xs text-purple-400 uppercase">
              Final Archive Console · 50 Archive Points
            </div>
            <h2 className="font-display mt-1 text-2xl font-bold text-white">
              Holographic Timeline Reconstruction
            </h2>
          </div>
          <button
            onClick={closeModal}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-4 text-sm text-slate-300">
          Arrange the four historical phases of Forum Kingdom into true chronological order
          (1 through 4).
        </p>

        <div className="mt-5 space-y-2.5">
          {items.map((ev, idx) => (
            <div
              key={ev.id}
              className={`flex items-center justify-between gap-4 rounded-xl border p-4 transition-colors ${
                state.timelineCompleted
                  ? 'border-emerald-500/45 bg-emerald-950/20'
                  : 'border-slate-700 bg-slate-900/80'
              }`}
            >
              <div className="flex items-center gap-4">
                <span className="font-mono-tabular flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-sm font-bold text-cyan-300">
                  {idx + 1}
                </span>
                <div>
                  <div className="font-display text-base font-semibold text-white">
                    {ev.title}
                  </div>
                  <div className="text-xs text-slate-400">{ev.detail}</div>
                </div>
              </div>

              {!state.timelineCompleted && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, -1)}
                    className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-200 hover:border-cyan-400 disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === items.length - 1}
                    onClick={() => moveItem(idx, 1)}
                    className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-200 hover:border-cyan-400 disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {errorMsg && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/30 px-4 py-3 text-sm text-rose-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          {state.timelineCompleted ? (
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              Timeline Reconstructed &amp; Illuminated
            </div>
          ) : (
            <button
              onClick={handleSubmit}
              className="rounded-lg bg-purple-500 px-6 py-2.5 font-display text-sm font-semibold text-white hover:bg-purple-400"
            >
              Submit Timeline
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export const TruthEngineModal: React.FC = () => {
  const { state, submitTruthEngine, startRestorationCinematic, closeModal } = useGame();
  const evaluation = useMemo(
    () => evaluateTruthEngine(state.collectedRelics),
    [state.collectedRelics]
  );

  const [pendingChoice, setPendingChoice] = useState<'A' | 'B'>(
    state.truthEngineChoice ?? 'B'
  );

  const feedback = state.truthEngineChoice
    ? getConclusionFeedback(state.truthEngineChoice, evaluation)
    : null;

  return (
    <div className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-[#060911]/88 p-4">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-y-auto rounded-2xl border border-amber-500/45 bg-[#0a101d] p-6 md:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <div className="font-mono-tabular text-xs text-amber-400 uppercase">
              Deterministic Archive Forensics · {evaluation.evidenceStrengthLabel}
            </div>
            <h2 className="font-display mt-1 text-2xl font-bold text-white">
              The Truth Engine
            </h2>
          </div>
          <button
            onClick={closeModal}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Deterministic Scores */}
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <button
            type="button"
            onClick={() => setPendingChoice('A')}
            className={`rounded-xl border p-4 text-left transition-colors ${
              pendingChoice === 'A'
                ? 'border-sky-400 bg-sky-950/30'
                : 'border-slate-800 bg-slate-900/70 hover:border-slate-600'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-sm font-bold text-sky-300">
                THEORY A: VOLUNTARY ABANDONMENT
              </span>
              <span className="font-mono-tabular text-lg font-bold text-white">
                {evaluation.scoreA} / {evaluation.maxPossibleA}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Community members gradually lost interest and voluntarily abandoned the boards.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setPendingChoice('B')}
            className={`rounded-xl border p-4 text-left transition-colors ${
              pendingChoice === 'B'
                ? 'border-amber-400 bg-amber-950/30'
                : 'border-slate-800 bg-slate-900/70 hover:border-slate-600'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-sm font-bold text-amber-300">
                THEORY B: DELIBERATE ERASURE
              </span>
              <span className="font-mono-tabular text-lg font-bold text-white">
                {evaluation.scoreB} / {evaluation.maxPossibleB}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Someone deliberately purged historical records via override key, triggering
              the collapse.
            </p>
          </button>
        </div>

        {/* Evidence Breakdown */}
        <div className="mt-5">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase">
            <Scale className="h-3.5 w-3.5" />
            Collected Relic Evidence Matrix ({evaluation.collectedEvidence.length}/5)
          </div>
          {evaluation.collectedEvidence.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 text-sm text-slate-400">
              No relics collected yet. Recover relics across Forum Kingdom to weigh both
              theories.
            </div>
          ) : (
            <div className="space-y-2">
              {evaluation.collectedEvidence.map((r) => (
                <div
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/65 px-4 py-2.5 text-xs"
                >
                  <div>
                    <span className="font-semibold text-white">{r.name}</span>
                    <span className="ml-2 text-slate-400">{r.evidenceSummary}</span>
                  </div>
                  <div className="font-mono-tabular flex gap-3 whitespace-nowrap">
                    <span className="text-sky-300">A +{r.theoryWeights.A}</span>
                    <span className="text-amber-300">B +{r.theoryWeights.B}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {feedback && (
          <div
            className={`mt-5 rounded-xl border p-4 ${
              feedback.supported
                ? 'border-emerald-500/45 bg-emerald-950/25'
                : 'border-amber-500/45 bg-amber-950/20'
            }`}
          >
            <div className="font-display text-sm font-bold text-white">
              {feedback.headline}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-200">
              {feedback.explanation}
            </p>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
          <button
            onClick={() => submitTruthEngine(pendingChoice)}
            className="rounded-lg bg-amber-400 px-5 py-2.5 font-display text-sm font-semibold text-slate-950 hover:bg-amber-300"
          >
            {state.truthEngineChoice
              ? `Update Conclusion (Theory ${pendingChoice})`
              : `Confirm Conclusion (Theory ${pendingChoice})`}
          </button>

          {state.truthEngineChoice && state.timelineCompleted && !state.forumRestored && (
            <button
              onClick={startRestorationCinematic}
              className="flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-2.5 font-display text-sm font-semibold text-slate-950 hover:bg-cyan-400"
            >
              <Sparkles className="h-4 w-4" />
              Activate Central Archive Restoration
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
