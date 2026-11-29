import React from 'react';
import { CheckCircle2, Circle, Compass, X } from 'lucide-react';
import { FORUM_LOCATIONS } from '../../data/forumKingdomData';
import { useGame } from '../../systems/GameStore';

export const MissionTrackerModal: React.FC = () => {
  const { state, missions, teleportToLocation, closeModal } = useGame();
  const completedCount = missions.filter((m) => m.completed).length;

  return (
    <div className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-[#060911]/85 p-4 md:p-8">
      <div className="flex max-h-[88vh] w-full max-w-3xl flex-col rounded-2xl border border-slate-700 bg-[#0a101d] p-6 md:p-8">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <p className="font-mono-tabular text-xs text-cyan-400 uppercase">
              Forum Kingdom Expedition · {completedCount}/8 Completed
            </p>
            <h2 className="font-display mt-1 text-2xl font-bold text-white">
              Mission Tracker
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-xs text-slate-400">Archive Points</div>
              <div className="font-mono-tabular text-lg font-bold text-amber-400">
                {state.archivePoints}
              </div>
            </div>
            <button
              onClick={closeModal}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="mt-5 grid gap-3 overflow-y-auto pr-1">
          {missions.map((m) => (
            <div
              key={m.id}
              className={`flex items-start justify-between gap-4 rounded-xl border p-4 ${
                m.completed
                  ? 'border-emerald-500/35 bg-emerald-950/20'
                  : 'border-slate-800 bg-slate-900/70'
              }`}
            >
              <div className="flex items-start gap-3">
                {m.completed ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                ) : (
                  <Circle className="mt-0.5 h-5 w-5 shrink-0 text-cyan-400" />
                )}
                <div>
                  <h3 className="font-display text-base font-semibold text-white">
                    Mission {m.number}: {m.title}
                  </h3>
                  <p className="mt-0.5 text-sm text-slate-300">{m.objective}</p>
                </div>
              </div>
              <span
                className={`font-mono-tabular text-xs font-medium whitespace-nowrap ${
                  m.completed ? 'text-emerald-400' : 'text-cyan-300'
                }`}
              >
                {m.progressText}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-6 border-t border-slate-800 pt-4">
          <div className="mb-2 text-xs font-medium text-slate-400">
            Quick Navigation · Visited Sectors ({state.visitedLocations.length}/5)
          </div>
          <div className="flex flex-wrap gap-2">
            {FORUM_LOCATIONS.map((loc) => (
              <button
                key={loc.id}
                onClick={() => {
                  teleportToLocation(loc.id);
                  closeModal();
                }}
                className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400 hover:text-cyan-300"
              >
                <Compass className="h-3.5 w-3.5" />
                {loc.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
