import React from 'react';
import {
  ArrowRight,
  Compass,
  Lock,
  Play,
  RotateCcw,
  Settings,
  Sparkles,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import { CIVILIZATIONS } from '../../data/forumKingdomData';
import { useGame } from '../../systems/GameStore';

export const MainMenuScreen: React.FC = () => {
  const { hasSaveFile, startNewGame, continueGame, openModal } = useGame();

  return (
    <div className="pointer-events-auto absolute inset-0 z-30 flex flex-col justify-between bg-gradient-to-r from-[#060911]/95 via-[#060911]/70 to-transparent p-8 md:p-14">
      <div className="flex items-center justify-between">
        <span className="font-mono-tabular text-xs tracking-widest text-cyan-400 uppercase">
          Year 2098 · Preservation Node Active
        </span>
        <button
          onClick={() => openModal({ type: 'credits' })}
          className="text-sm font-medium text-slate-300 transition-colors hover:text-cyan-300"
        >
          Credits
        </button>
      </div>

      <div className="max-w-xl">
        <p className="font-mono-tabular text-xs tracking-[0.22em] text-amber-400 uppercase">
          Cyber-Archaeology Third-Person Adventure
        </p>
        <h1 className="font-display mt-3 text-5xl font-bold tracking-tight text-white md:text-6xl">
          THE LAST ARCHIVE
        </h1>
        <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-300">
          Every forgotten world has a story. Every lost memory deserves to be found. Enter
          the silent ruins of the Great Erasure and recover humanity&apos;s vanished digital
          history.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          {hasSaveFile && (
            <button
              onClick={continueGame}
              className="flex items-center gap-2.5 rounded-lg bg-cyan-500 px-6 py-3 font-display text-sm font-semibold tracking-wide text-slate-950 transition-colors hover:bg-cyan-400 whitespace-nowrap"
            >
              <Play className="h-4 w-4" />
              Continue Archive
            </button>
          )}
          <button
            onClick={startNewGame}
            className={`flex items-center gap-2.5 rounded-lg px-6 py-3 font-display text-sm font-semibold tracking-wide transition-colors whitespace-nowrap ${
              hasSaveFile
                ? 'border border-slate-600 bg-slate-900/90 text-slate-100 hover:border-cyan-400 hover:text-cyan-300'
                : 'bg-cyan-500 text-slate-950 hover:bg-cyan-400'
            }`}
          >
            <RotateCcw className="h-4 w-4" />
            New Game
          </button>
          <button
            onClick={() => openModal({ type: 'settings' })}
            className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/85 px-5 py-3 text-sm font-medium text-slate-200 transition-colors hover:border-slate-500 hover:text-white whitespace-nowrap"
          >
            <Settings className="h-4 w-4" />
            Settings
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-6 text-xs text-slate-400">
        <span>WASD Move</span>
        <span aria-hidden="true">·</span>
        <span>Shift Run</span>
        <span aria-hidden="true">·</span>
        <span>Drag Mouse Orbit Camera</span>
        <span aria-hidden="true">·</span>
        <span>E Inspect &amp; Interact</span>
      </div>
    </div>
  );
};

export const IntroSequenceScreen: React.FC = () => {
  const { setScreen } = useGame();

  return (
    <div className="pointer-events-auto absolute inset-0 z-30 flex items-center justify-center bg-[#060911]/94 p-6 backdrop-blur-sm">
      <div className="relative max-w-2xl overflow-hidden rounded-2xl border border-cyan-500/35 bg-[#0b111e]/95 p-8 shadow-2xl shadow-cyan-950/40 md:p-10">
        {/* Animated Cyber Grid Accent Line */}
        <div className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-cyan-500 via-sky-400 to-purple-500 animate-pulse" />

        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
          <p className="font-mono-tabular text-xs tracking-widest text-cyan-400 uppercase">
            Historical Briefing · Year 2098
          </p>
          <span className="flex items-center gap-1.5 rounded-full bg-cyan-950/80 px-2.5 py-0.5 font-mono text-[10px] text-cyan-300 border border-cyan-500/30">
            <span className="h-1.5 w-1.5 animate-ping rounded-full bg-cyan-400" />
            NEURAL LINK ACTIVE
          </span>
        </div>

        <h2 className="font-display mt-4 text-3xl font-bold text-white md:text-4xl">
          After The Great Erasure
        </h2>

        <div className="mt-5 space-y-4 text-sm leading-relaxed text-slate-300 md:text-base">
          <p>
            Fifty-six years ago, a cascading deletion event wiped nearly every public record
            from the global network. Forums vanished overnight. Search engines lost their
            indexes. Digital libraries crumbled into unreadable noise.
          </p>
          <p>
            Only one preservation vault survived: <strong className="text-cyan-300">The Last Archive</strong>.
            As the Last Archivist, you are descending into the first shattered civilization—
            <strong className="text-white"> Forum Kingdom</strong>—to recover lost relics,
            interrogate conflicting logs, and uncover whether humanity abandoned its past or
            had it stolen.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/80 pt-6">
          <div className="flex items-center gap-2 font-mono text-xs text-slate-400">
            <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
            <span>Explore · Discover · Investigate · Solve · Reconstruct · Decide · Restore</span>
          </div>
          <button
            onClick={() => setScreen('map')}
            className="flex items-center gap-2 rounded-xl bg-cyan-500 px-6 py-3 font-display text-sm font-semibold text-slate-950 transition-all hover:bg-cyan-400 hover:shadow-lg hover:shadow-cyan-500/25 whitespace-nowrap"
          >
            Open Archive Map
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export const ArchiveMapScreen: React.FC = () => {
  const { state, enterForumKingdom, setScreen } = useGame();

  return (
    <div className="pointer-events-auto absolute inset-0 z-30 flex flex-col justify-between overflow-y-auto bg-[#060911]/94 p-6 md:p-12">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
        <div>
          <p className="font-mono-tabular text-xs tracking-widest text-cyan-400 uppercase">
            Archive Navigation Network
          </p>
          <h2 className="font-display mt-1 text-3xl font-bold text-white">
            Five Lost Digital Civilizations
          </h2>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-xs text-slate-400">Archive Points</div>
            <div className="font-mono-tabular text-lg font-semibold text-amber-400">
              {state.archivePoints}
            </div>
          </div>
          <button
            onClick={() => setScreen('menu')}
            className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-slate-300 hover:border-slate-500 hover:text-white"
          >
            Main Menu
          </button>
        </div>
      </div>

      <div className="mx-auto my-8 grid w-full max-w-6xl grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {CIVILIZATIONS.map((civ, idx) => {
          const isUnlocked = state.unlockedCivilizations.includes(civ.id);
          const isRestored = civ.id === 'forum_kingdom' && state.forumRestored;

          return (
            <div
              key={civ.id}
              className={`flex flex-col justify-between rounded-xl border p-6 transition-colors ${
                civ.playable
                  ? 'border-cyan-500/45 bg-[#0c1424]'
                  : isUnlocked
                    ? 'border-sky-500/35 bg-[#0b1220]'
                    : 'border-slate-800 bg-[#090d16]/85 opacity-80'
              }`}
            >
              <div>
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-mono-tabular">
                    0{idx + 1}. {civ.era}
                  </span>
                  {isRestored ? (
                    <span className="flex items-center gap-1 font-medium text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Restored
                    </span>
                  ) : isUnlocked ? (
                    <span className="font-medium text-cyan-400">Unlocked</span>
                  ) : (
                    <span className="flex items-center gap-1 text-slate-500">
                      <Lock className="h-3.5 w-3.5" />
                      Locked
                    </span>
                  )}
                </div>

                <h3 className="font-display mt-3 text-xl font-bold text-white">
                  {civ.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {civ.description}
                </p>
              </div>

              <div className="mt-6 border-t border-slate-800/80 pt-4">
                {civ.playable ? (
                  <button
                    onClick={enterForumKingdom}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-500 px-4 py-2.5 font-display text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-400"
                  >
                    <Compass className="h-4 w-4" />
                    {state.forumRestored ? 'Re-Enter Forum Kingdom' : 'Enter Forum Kingdom'}
                  </button>
                ) : isUnlocked ? (
                  <div className="rounded-lg border border-sky-500/30 bg-sky-950/30 px-3 py-2 text-center text-xs text-sky-300">
                    Chapter Unlocked — Search Empire gateway ready for future expedition.
                  </div>
                ) : (
                  <div className="text-xs text-slate-500">{civ.unlockCondition}</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mx-auto w-full max-w-6xl text-xs text-slate-500">
        Forum Kingdom is fully playable. Restoring its Central Archive unlocks Search Empire.
      </div>
    </div>
  );
};

export const EndingSummaryScreen: React.FC = () => {
  const { state, setScreen, enterForumKingdom } = useGame();

  return (
    <div className="pointer-events-auto absolute inset-0 z-30 flex items-center justify-center overflow-y-auto bg-[#060911]/92 p-6">
      <div className="w-full max-w-2xl rounded-2xl border border-emerald-500/40 bg-[#0b1322] p-8 md:p-10">
        <div className="flex items-center gap-2 text-emerald-400">
          <Sparkles className="h-5 w-5" />
          <span className="font-mono-tabular text-xs tracking-widest uppercase">
            Civilization Restored
          </span>
        </div>

        <h2 className="font-display mt-3 text-3xl font-bold text-white md:text-4xl">
          FORUM KINGDOM RESTORED
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-300">
          The Central Archive Core has re-indexed the lost threads, member profiles, and
          moderator records. A beacon now shines across the network, unlocking the path to{' '}
          <strong className="text-cyan-300">Search Empire</strong>.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-4">
            <div className="text-xs text-slate-400">Archive Points</div>
            <div className="font-mono-tabular mt-1 text-2xl font-bold text-amber-400">
              {state.archivePoints}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-4">
            <div className="text-xs text-slate-400">Relics</div>
            <div className="font-mono-tabular mt-1 text-2xl font-bold text-cyan-300">
              {state.collectedRelics.length}/5
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-4">
            <div className="text-xs text-slate-400">Investigations</div>
            <div className="font-mono-tabular mt-1 text-2xl font-bold text-emerald-400">
              {state.completedInvestigations.length}/3
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-4">
            <div className="text-xs text-slate-400">Puzzles</div>
            <div className="font-mono-tabular mt-1 text-2xl font-bold text-sky-300">
              {state.solvedPuzzles.length}/3
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <div className="text-xs font-medium text-slate-400">Final Conclusion Logged</div>
          <div className="mt-1 text-sm font-semibold text-white">
            {state.truthEngineChoice === 'B'
              ? 'Theory B: Deliberate Erasure — Verified by Archive Forensics'
              : state.truthEngineChoice === 'A'
                ? 'Theory A: Voluntary Abandonment'
                : 'Completed'}
          </div>
          <div className="mt-2 flex items-center gap-2 text-xs text-cyan-300">
            <BookOpen className="h-3.5 w-3.5" />
            <span>Search Empire is now unlocked on the Archive Map.</span>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-end gap-3">
          <button
            onClick={enterForumKingdom}
            className="rounded-lg border border-slate-700 bg-slate-900 px-5 py-2.5 text-sm font-medium text-slate-200 hover:border-slate-500 hover:text-white"
          >
            Continue Exploring
          </button>
          <button
            onClick={() => setScreen('map')}
            className="flex items-center gap-2 rounded-lg bg-emerald-500 px-6 py-2.5 font-display text-sm font-semibold text-slate-950 hover:bg-emerald-400"
          >
            Return to Archive Map
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
