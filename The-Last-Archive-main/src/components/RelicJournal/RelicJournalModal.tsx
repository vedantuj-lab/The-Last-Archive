import React from 'react';
import { CheckCircle2, Lock, Sparkles, X } from 'lucide-react';
import { FORUM_LOCATIONS, RELICS, RelicId } from '../../data/forumKingdomData';
import { useGame } from '../../systems/GameStore';

export const RelicInspectionModal: React.FC<{ relicId: RelicId }> = ({ relicId }) => {
  const { state, collectRelic, closeModal } = useGame();
  const relic = RELICS.find((r) => r.id === relicId);
  if (!relic) return null;

  const isCollected = state.collectedRelics.includes(relic.id);
  const sector = FORUM_LOCATIONS.find((l) => l.id === relic.locationId);

  return (
    <div className="pointer-events-auto absolute inset-0 z-40 flex items-end justify-center p-6 md:items-center md:justify-end md:p-12">
      <div className="w-full max-w-md rounded-2xl border border-amber-500/45 bg-[#0a101d]/95 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="font-mono-tabular text-xs text-amber-400 uppercase">
              {relic.eraTag}
            </div>
            <h3 className="font-display mt-1 text-2xl font-bold text-white">
              {relic.name}
            </h3>
            <div className="mt-1 text-xs text-slate-400">{sector?.name}</div>
          </div>
          <button
            onClick={closeModal}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-4 text-sm text-slate-300">{relic.shortDesc}</p>

        <div className="mt-4 rounded-xl border border-slate-800 bg-[#060911] p-4">
          <div className="text-xs font-medium text-cyan-400">Recovered Data Fragment</div>
          <p className="mt-2 font-mono text-xs leading-relaxed text-slate-200">
            {relic.historicalRecord}
          </p>
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <span className="font-mono-tabular text-xs text-amber-300">
            +{relic.points} Archive Points
          </span>
          {isCollected ? (
            <div className="flex items-center gap-1.5 text-sm font-medium text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              Logged in Journal
            </div>
          ) : (
            <button
              onClick={() => {
                collectRelic(relic.id);
                closeModal();
              }}
              className="flex items-center gap-2 rounded-lg bg-amber-400 px-5 py-2.5 font-display text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-300"
            >
              <Sparkles className="h-4 w-4" />
              Collect Relic
            </button>
          )}
        </div>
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
