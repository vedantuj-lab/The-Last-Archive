import React, { useState } from 'react';
import { HelpCircle, Lightbulb, Sparkles, X } from 'lucide-react';
import { useGame } from '../../systems/GameStore';

interface MissionHint {
  missionNumber: number;
  level1: string;
  level2: string;
  level3: string;
}

const MISSION_HINTS: MissionHint[] = [
  {
    missionNumber: 1,
    level1: 'Some memories are hidden in founding member records near the entrance.',
    level2: 'Head south in the Robot Workshop Hangar (Sector 1) toward the golden pedestal.',
    level3: 'Approach the golden ribbon artifact and press E to inspect and commit the Forgotten Thread.',
  },
  {
    missionNumber: 2,
    level1: 'Historical member profiles were preserved along the gallery exhibition walkway.',
    level2: 'Cross the west bridge from Sector 1 to Sector 2 (Member Gallery).',
    level3: 'Approach the purple crystalline octahedron bust of Historian Mira_V and press E.',
  },
  {
    missionNumber: 3,
    level1: 'Public debate transcripts were recorded inside the central discussion hall.',
    level2: 'Cross the east bridge into Sector 3 (Discussion Hall) near the main stage.',
    level3: 'Inspect the blue crystalline conversation diamond and commit Debate Transcript #884.',
  },
  {
    missionNumber: 4,
    level1: 'System audit logs require moderator clearance near the security core.',
    level2: 'Travel north-west along the main road to the Moderator Room (Sector 4).',
    level3: 'Examine the dark armored server drive terminal to uncover the 19-second database purge trace.',
  },
  {
    missionNumber: 5,
    level1: 'The final community broadcast was sealed inside the Central Core Sanctum.',
    level2: 'Cross the central north bridge to Sector 5 (Final Archive Sanctum).',
    level3: 'Inspect the radiant golden memory cube to decode Broadcast #FINAL.',
  },
  {
    missionNumber: 6,
    level1: 'Historical records must be arranged in chronological order.',
    level2: 'Open the Holographic Timeline terminal in Sector 5.',
    level3: 'Order the four phases: Founding Charter → Expansion Era → The Great Erasure → Revival Project.',
  },
  {
    missionNumber: 7,
    level1: 'The Truth Engine evaluates evidence for Theory A vs Theory B.',
    level2: 'Examine your collected relic evidence and investigation logs.',
    level3: 'Select Theory B (Deliberate External Erasure) supported by the 19-second database wipe trace.',
  },
  {
    missionNumber: 8,
    level1: 'Re-activating the Central Archive Core requires full historical verification.',
    level2: 'Ensure Timeline reconstruction and Truth Engine verdict are completed.',
    level3: 'Approach the Central Archive Core terminal in Sector 5 and press E to initiate Restoration.',
  },
];

export const ArchiveAssistantModal: React.FC = () => {
  const { activeMission, closeModal } = useGame();
  const [unlockedLevel, setUnlockedLevel] = useState<number>(1);

  const currentHint =
    MISSION_HINTS.find((h) => h.missionNumber === activeMission.number) || MISSION_HINTS[0];

  return (
    <div className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-[#060911]/88 p-4 md:p-8">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-amber-500/40 bg-[#0a101d] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="rounded-lg bg-amber-950/80 p-2 text-amber-400 border border-amber-500/30">
              <Lightbulb className="h-5 w-5" />
            </div>
            <div>
              <div className="font-mono text-xs uppercase text-amber-400">
                Archive Assistant · Contextual Guidance
              </div>
              <h3 className="font-display text-lg font-bold text-white">
                Mission {activeMission.number}: {activeMission.title}
              </h3>
            </div>
          </div>
          <button
            onClick={closeModal}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-xs text-slate-300">{activeMission.objective}</p>

        {/* 3-Level Contextual Hint Tier Selection */}
        <div className="mt-4 space-y-3">
          {/* Level 1: Subtle Hint */}
          <div className="rounded-xl border border-slate-800 bg-[#060911] p-3.5">
            <div className="flex items-center justify-between text-xs font-semibold text-amber-300">
              <span className="flex items-center gap-1.5">
                <HelpCircle className="h-3.5 w-3.5" />
                Level 1 — Subtle Hint
              </span>
              <span className="font-mono text-[10px] text-slate-400">General Direction</span>
            </div>
            <p className="mt-2 font-mono text-xs leading-relaxed text-slate-200">
              {currentHint.level1}
            </p>
          </div>

          {/* Level 2: Directional Hint */}
          <div className="rounded-xl border border-slate-800 bg-[#060911] p-3.5">
            <div className="flex items-center justify-between text-xs font-semibold text-cyan-300">
              <span className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                Level 2 — Directional Hint
              </span>
              {unlockedLevel < 2 ? (
                <button
                  onClick={() => setUnlockedLevel(2)}
                  className="rounded-lg bg-cyan-950 px-2.5 py-1 font-mono text-[10px] font-bold text-cyan-300 border border-cyan-500/40 hover:bg-cyan-900"
                >
                  Reveal Hint 2
                </button>
              ) : (
                <span className="font-mono text-[10px] text-emerald-400">Unlocked</span>
              )}
            </div>
            {unlockedLevel >= 2 ? (
              <p className="mt-2 font-mono text-xs leading-relaxed text-slate-200">
                {currentHint.level2}
              </p>
            ) : (
              <p className="mt-2 font-mono text-xs italic text-slate-500">
                Click "Reveal Hint 2" for specific location details.
              </p>
            )}
          </div>

          {/* Level 3: Strong Hint */}
          <div className="rounded-xl border border-slate-800 bg-[#060911] p-3.5">
            <div className="flex items-center justify-between text-xs font-semibold text-emerald-300">
              <span className="flex items-center gap-1.5">
                <Lightbulb className="h-3.5 w-3.5" />
                Level 3 — Strong Hint
              </span>
              {unlockedLevel < 3 ? (
                <button
                  onClick={() => setUnlockedLevel(3)}
                  className="rounded-lg bg-emerald-950 px-2.5 py-1 font-mono text-[10px] font-bold text-emerald-300 border border-emerald-500/40 hover:bg-emerald-900"
                >
                  Reveal Hint 3
                </button>
              ) : (
                <span className="font-mono text-[10px] text-emerald-400">Unlocked</span>
              )}
            </div>
            {unlockedLevel >= 3 ? (
              <p className="mt-2 font-mono text-xs leading-relaxed text-slate-200">
                {currentHint.level3}
              </p>
            ) : (
              <p className="mt-2 font-mono text-xs italic text-slate-500">
                Click "Reveal Hint 3" for exact action instructions.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
