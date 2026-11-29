import React from 'react';
import {
  CheckCircle2,
  Lock,
  Shield,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { FORUM_LOCATIONS, RELICS, RelicId } from '../../data/forumKingdomData';
import { useGame } from '../../systems/GameStore';
import { evaluateDominoChain } from '../../systems/MemoryDominoSystem';

export const RelicInspectionModal: React.FC<{ relicId: RelicId }> = ({ relicId }) => {
  const { state, commitMemoryDomino, closeModal } = useGame();
  const relic = RELICS.find((r) => r.id === relicId);
  if (!relic) return null;

  const decision = state.dominoState.memoryDecisions[relic.id];
  const isCommitted = Boolean(decision);
  const sector = FORUM_LOCATIONS.find((l) => l.id === relic.locationId);

  // Preview domino cascade outcomes for current stability
  const preservePreview = evaluateDominoChain(relic.id, 'preserve', state.dominoState);
  const quarantinePreview = evaluateDominoChain(relic.id, 'quarantine', state.dominoState);

  return (
    <div className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-[#060911]/88 p-4 md:p-6">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-amber-500/45 bg-[#0a101d] p-6 md:p-8 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-3">
          <div>
            <div className="font-mono-tabular text-xs text-amber-400 uppercase">
              {relic.eraTag} · Memory Domino Protocol
            </div>
            <h3 className="font-display mt-1 text-2xl font-bold text-white">
              {relic.name}
            </h3>
            <div className="mt-0.5 text-xs text-slate-400">{sector?.name}</div>
          </div>
          <button
            onClick={closeModal}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-slate-300">{relic.shortDesc}</p>

        <div className="mt-3 rounded-xl border border-slate-800 bg-[#060911] p-3.5">
          <div className="text-xs font-semibold text-cyan-400">Recovered Historical Fragment</div>
          <p className="mt-1.5 font-mono text-xs leading-relaxed text-slate-200">
            {relic.historicalRecord}
          </p>
        </div>

        {/* Strategic Memory Domino Decision Selection */}
        {!isCommitted ? (
          <div className="mt-5 space-y-3">
            <div className="flex items-center gap-1.5 font-mono text-xs text-amber-300 uppercase">
              <Zap className="h-3.5 w-3.5 text-amber-400" />
              <span>Commit Decision — Trigger Domino Chain Reaction</span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                onClick={() => {
                  commitMemoryDomino(relic.id, 'preserve');
                  closeModal();
                }}
                className="flex flex-col justify-between rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-3.5 text-left transition-all hover:border-emerald-400 hover:bg-emerald-900/40"
              >
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    PRESERVE MEMORY
                  </div>
                  <p className="mt-1 text-[11px] text-slate-300">
                    Re-integrate into public network index.
                  </p>
                </div>
                <div className="mt-2.5 font-mono text-[10px] text-emerald-400">
                  Stability {preservePreview.deltaStability >= 0 ? '+' : ''}{preservePreview.deltaStability}% · Corruption {preservePreview.deltaCorruption >= 0 ? '+' : ''}{preservePreview.deltaCorruption}%
                </div>
              </button>

              <button
                onClick={() => {
                  commitMemoryDomino(relic.id, 'quarantine');
                  closeModal();
                }}
                className="flex flex-col justify-between rounded-xl border border-amber-500/40 bg-amber-950/30 p-3.5 text-left transition-all hover:border-amber-400 hover:bg-amber-900/40"
              >
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                    <Shield className="h-3.5 w-3.5" />
                    QUARANTINE MEMORY
                  </div>
                  <p className="mt-1 text-[11px] text-slate-300">
                    Isolate memory block inside security vault.
                  </p>
                </div>
                <div className="mt-2.5 font-mono text-[10px] text-amber-400">
                  Stability {quarantinePreview.deltaStability >= 0 ? '+' : ''}{quarantinePreview.deltaStability}% · Corruption {quarantinePreview.deltaCorruption >= 0 ? '+' : ''}{quarantinePreview.deltaCorruption}%
                </div>
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-emerald-500/40 bg-emerald-950/25 p-3.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Memory {decision === 'preserve' ? 'Preserved in Index' : 'Quarantined in Vault'}
              </span>
              <span className="font-mono text-xs text-amber-300">+{relic.points} Points</span>
            </div>
            <p className="mt-1.5 text-xs text-slate-300">
              {decision === 'preserve'
                ? 'Fragment is publicly accessible. Domino cascade has been logged.'
                : 'Fragment is locked in security containment. Audit log registered.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export const RelicJournalModal: React.FC = () => {
  const { state, closeModal } = useGame();

  return (
    <div className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-[#060911]/85 p-4 md:p-8">
      <div className="flex max-h-[88vh] w-full max-w-3xl flex-col rounded-2xl border border-slate-700 bg-[#0a101d] p-6 md:p-8">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <p className="font-mono-tabular text-xs text-amber-400 uppercase">
              Recovered Artifacts · {state.collectedRelics.length}/5
            </p>
            <h2 className="font-display mt-1 text-2xl font-bold text-white">
              Relic Journal
            </h2>
          </div>
          <button
            onClick={closeModal}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-3 overflow-y-auto pr-1">
          {RELICS.map((relic) => {
            const found = state.collectedRelics.includes(relic.id);
            const sector = FORUM_LOCATIONS.find((l) => l.id === relic.locationId);

            return (
              <div
                key={relic.id}
                className={`rounded-xl border p-4 ${
                  found
                    ? 'border-amber-500/35 bg-slate-900/80'
                    : 'border-slate-800 bg-slate-900/40'
                }`}
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    {found ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <Lock className="h-4 w-4 shrink-0 text-slate-500" />
                    )}
                    <h3 className="font-display text-base font-semibold text-white">
                      {found ? relic.name : 'Undiscovered Relic'}
                    </h3>
                  </div>
                  <span className="font-mono-tabular text-xs text-slate-400">
                    {sector?.name}
                  </span>
                </div>

                {found ? (
                  <>
                    <p className="mt-2 text-sm text-slate-300">{relic.shortDesc}</p>
                    <p className="mt-2 rounded-lg bg-[#060911] p-3 font-mono text-xs text-slate-300">
                      {relic.historicalRecord}
                    </p>
                  </>
                ) : (
                  <p className="mt-2 text-xs text-slate-500">
                    Explore {sector?.name} and inspect glowing artifact pedestals to recover
                    this relic.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
