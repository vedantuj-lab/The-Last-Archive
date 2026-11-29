import React from 'react';
import {
  BookOpen,
  Compass,
  Crosshair,
  ListChecks,
  Map as MapIcon,
  Pause,
  X,
} from 'lucide-react';
import { FORUM_LOCATIONS } from '../../data/forumKingdomData';
import { useGame } from '../../systems/GameStore';
import { calculateResonanceStatus } from '../../systems/MemoryDominoSystem';

const RESTORATION_CAPTIONS = [
  'Initializing Central Archive Core...',
  'Purging external override corruption...',
  'Reconstructing broken forum architecture...',
  'Reactivating historical memory shards...',
  'FORUM KINGDOM RESTORED — Search Empire Unlocked',
];

const simulateKey = (code: string, pressed: boolean) => {
  const type = pressed ? 'keydown' : 'keyup';
  window.dispatchEvent(new KeyboardEvent(type, { code, bubbles: true }));
};

export const GameHUD: React.FC = () => {
  const {
    state,
    activeMission,
    nearestInteractable,
    restorationCinematicActive,
    restorationStage,
    toasts,
    openModal,
    setScreen,
    triggerInteractable,
    teleportToLocation,
    dismissTutorial,
    recenterCamera,
  } = useGame();

  const currentLoc =
    FORUM_LOCATIONS.find((l) => l.id === state.currentLocation) ?? FORUM_LOCATIONS[0];

  if (restorationCinematicActive) {
    const caption =
      RESTORATION_CAPTIONS[Math.min(restorationStage - 1, RESTORATION_CAPTIONS.length - 1)] ||
      RESTORATION_CAPTIONS[0];

    return (
      <div className="pointer-events-none absolute inset-0 z-30 flex flex-col justify-between p-8">
        <div className="mx-auto rounded-lg border border-cyan-400/30 bg-[#060911]/85 px-5 py-2 text-center">
          <span className="font-mono-tabular text-xs tracking-widest text-cyan-300 uppercase">
            Archive Restoration Sequence
          </span>
        </div>
        <div className="mx-auto max-w-xl rounded-xl border border-cyan-500/35 bg-[#060911]/90 px-8 py-4 text-center">
          <p className="font-display text-xl font-semibold tracking-wide text-white">
            {caption}
          </p>
        </div>
      </div>
    );
  }

  const resonanceStatus = calculateResonanceStatus(
    state.dominoState.archiveStability,
    state.dominoState.corruptionLevel
  );

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-4 md:p-6">
      {/* Top Bar: Minimal HUD */}
      <div className="flex items-start justify-between gap-4">
        {/* Top-Left: Sector & Active Mission */}
        <div className="flex flex-col gap-2">
          <div className="pointer-events-auto max-w-sm rounded-xl border border-slate-700/80 bg-[#090e1a]/90 px-4 py-3">
            <div className="flex items-center gap-2 text-xs text-cyan-400">
              <Compass className="h-3.5 w-3.5 shrink-0" />
              <span className="font-medium truncate">{currentLoc.name}</span>
              <span className="text-slate-500">·</span>
              <span className="text-slate-400 truncate">{currentLoc.subtitle}</span>
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-3">
              <span className="font-display text-sm font-semibold text-white truncate">
                {activeMission.number}. {activeMission.title}
              </span>
              <span className="font-mono-tabular text-xs text-cyan-300 whitespace-nowrap">
                {activeMission.progressText}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400 line-clamp-1">
              {activeMission.objective}
            </p>
          </div>

          {/* Memory Domino Protocol Status Pill */}
          <div className="pointer-events-auto flex items-center gap-3.5 rounded-xl border border-amber-500/35 bg-[#090e1a]/90 px-3.5 py-2 text-xs">
            <div>
              <span className="text-slate-400">Stability </span>
              <span className="font-mono-tabular font-bold text-cyan-300">
                {state.dominoState.archiveStability}%
              </span>
            </div>
            <span className="text-slate-700">|</span>
            <div>
              <span className="text-slate-400">Corruption </span>
              <span className="font-mono-tabular font-bold text-rose-400">
                {state.dominoState.corruptionLevel}%
              </span>
            </div>
            <span className="text-slate-700">|</span>
            <div className="flex items-center gap-1 font-mono text-[11px]">
              <span className="text-slate-400">Resonance </span>
              <span
                className={`font-semibold ${
                  resonanceStatus === 'Stable'
                    ? 'text-emerald-400'
                    : resonanceStatus === 'Unstable'
                      ? 'text-amber-400'
                      : 'text-rose-400 animate-pulse'
                }`}
              >
                {resonanceStatus}
              </span>
            </div>
          </div>
        </div>

        {/* Top-Right: Points, Relics & Menu Buttons */}
        <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-2">
          <div className="flex items-center gap-4 rounded-xl border border-slate-700/80 bg-[#090e1a]/90 px-4 py-2.5 text-xs">
            <div>
              <span className="text-slate-400">Relics </span>
              <span className="font-mono-tabular font-semibold text-amber-400">
                {state.collectedRelics.length}/5
              </span>
            </div>
            <span className="text-slate-700">|</span>
            <div>
              <span className="text-slate-400">Points </span>
              <span className="font-mono-tabular font-semibold text-cyan-300">
                {state.archivePoints}
              </span>
            </div>
          </div>

          <button
            onClick={() => openModal({ type: 'journal' })}
            title="Relic Journal (J)"
            className="flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#090e1a]/90 px-3 py-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-400 hover:text-cyan-300 whitespace-nowrap"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Journal</span>
          </button>

          <button
            onClick={() => openModal({ type: 'missions' })}
            title="Mission Tracker (M)"
            className="flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#090e1a]/90 px-3 py-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-400 hover:text-cyan-300 whitespace-nowrap"
          >
            <ListChecks className="h-3.5 w-3.5" />
            <span>Missions</span>
          </button>

          <button
            onClick={recenterCamera}
            title="Recenter Camera (R)"
            className="flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#090e1a]/90 px-3 py-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-400 hover:text-cyan-300 whitespace-nowrap"
          >
            <Crosshair className="h-3.5 w-3.5" />
          </button>

          <button
            onClick={() => setScreen('map')}
            title="Archive Map"
            className="flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#090e1a]/90 px-3 py-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-400 hover:text-cyan-300 whitespace-nowrap"
          >
            <MapIcon className="h-3.5 w-3.5" />
          </button>

          <button
            onClick={() => openModal({ type: 'pause' })}
            title="Pause (Esc)"
            className="flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#090e1a]/90 px-3 py-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-400 hover:text-cyan-300 whitespace-nowrap"
          >
            <Pause className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Toast Notifications */}
      <div className="pointer-events-none flex flex-col items-end gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`max-w-xs rounded-xl border px-4 py-2.5 bg-[#090e1a]/95 ${
              t.tone === 'gold'
                ? 'border-amber-500/50 text-amber-200'
                : t.tone === 'emerald'
                  ? 'border-emerald-500/50 text-emerald-200'
                  : t.tone === 'rose'
                    ? 'border-rose-500/50 text-rose-200'
                    : 'border-cyan-500/50 text-cyan-200'
            }`}
          >
            <div className="font-display text-sm font-semibold">{t.title}</div>
            {t.detail && <div className="text-xs text-slate-300">{t.detail}</div>}
          </div>
        ))}
      </div>

      {/* Mobile Web Touch Controls Overlay */}
      <div className="pointer-events-auto flex w-full items-end justify-between px-2 pb-2 md:hidden">
        {/* Touch D-Pad */}
        <div className="relative h-32 w-32 rounded-full border border-cyan-500/30 bg-[#090e1a]/85 p-2 backdrop-blur-md shadow-lg">
          <button
            onPointerDown={() => simulateKey('KeyW', true)}
            onPointerUp={() => simulateKey('KeyW', false)}
            onPointerLeave={() => simulateKey('KeyW', false)}
            aria-label="Move Forward"
            className="absolute top-1 left-1/2 -translate-x-1/2 rounded-lg bg-cyan-950/80 px-3 py-1 font-mono text-xs font-bold text-cyan-300 border border-cyan-500/40 active:bg-cyan-500 active:text-slate-950"
          >
            ▲
          </button>
          <button
            onPointerDown={() => simulateKey('KeyS', true)}
            onPointerUp={() => simulateKey('KeyS', false)}
            onPointerLeave={() => simulateKey('KeyS', false)}
            aria-label="Move Backward"
            className="absolute bottom-1 left-1/2 -translate-x-1/2 rounded-lg bg-cyan-950/80 px-3 py-1 font-mono text-xs font-bold text-cyan-300 border border-cyan-500/40 active:bg-cyan-500 active:text-slate-950"
          >
            ▼
          </button>
          <button
            onPointerDown={() => simulateKey('KeyA', true)}
            onPointerUp={() => simulateKey('KeyA', false)}
            onPointerLeave={() => simulateKey('KeyA', false)}
            aria-label="Move Left"
            className="absolute top-1/2 left-1 -translate-y-1/2 rounded-lg bg-cyan-950/80 px-2.5 py-1.5 font-mono text-xs font-bold text-cyan-300 border border-cyan-500/40 active:bg-cyan-500 active:text-slate-950"
          >
            ◀
          </button>
          <button
            onPointerDown={() => simulateKey('KeyD', true)}
            onPointerUp={() => simulateKey('KeyD', false)}
            onPointerLeave={() => simulateKey('KeyD', false)}
            aria-label="Move Right"
            className="absolute top-1/2 right-1 -translate-y-1/2 rounded-lg bg-cyan-950/80 px-2.5 py-1.5 font-mono text-xs font-bold text-cyan-300 border border-cyan-500/40 active:bg-cyan-500 active:text-slate-950"
          >
            ▶
          </button>
        </div>

        {/* Touch Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onPointerDown={() => simulateKey('ShiftLeft', true)}
            onPointerUp={() => simulateKey('ShiftLeft', false)}
            onPointerLeave={() => simulateKey('ShiftLeft', false)}
            className="rounded-xl border border-amber-500/40 bg-[#090e1a]/90 px-3.5 py-2.5 font-display text-xs font-bold text-amber-300 active:bg-amber-400 active:text-slate-950"
          >
            RUN
          </button>
          <button
            onPointerDown={() => simulateKey('Space', true)}
            onPointerUp={() => simulateKey('Space', false)}
            onPointerLeave={() => simulateKey('Space', false)}
            className="rounded-xl border border-cyan-500/40 bg-[#090e1a]/90 px-3.5 py-2.5 font-display text-xs font-bold text-cyan-300 active:bg-cyan-400 active:text-slate-950"
          >
            JUMP
          </button>
          {nearestInteractable && (
            <button
              onClick={() => triggerInteractable(nearestInteractable)}
              className="rounded-xl border border-amber-400 bg-amber-400 px-4 py-2.5 font-display text-xs font-bold text-slate-950 shadow-lg active:bg-amber-300"
            >
              INTERACT (E)
            </button>
          )}
        </div>
      </div>

      {/* Bottom Area: Controls Tutorial + Interaction Prompt + Quick Sector Bar */}
      <div className="flex flex-col items-center gap-3">
        {nearestInteractable && (
          <button
            onClick={() => triggerInteractable(nearestInteractable)}
            className="pointer-events-auto hidden md:flex items-center gap-3 rounded-xl border border-amber-400/60 bg-[#090e1a]/95 px-5 py-2.5 text-sm font-medium text-white transition-transform hover:scale-[1.02]"
          >
            <span className="rounded bg-amber-400 px-2 py-0.5 font-mono-tabular text-xs font-bold text-slate-950">
              E
            </span>
            <span>{nearestInteractable.label}</span>
          </button>
        )}

        {!state.tutorialDismissed && (
          <div className="pointer-events-auto flex items-center gap-4 rounded-xl border border-cyan-500/35 bg-[#090e1a]/92 px-4 py-2 text-xs text-slate-300">
            <span>
              <strong className="text-white">WASD</strong> Move ·{' '}
              <strong className="text-white">Shift</strong> Run ·{' '}
              <strong className="text-white">Space</strong> Jump ·{' '}
              <strong className="text-white">Drag</strong> Camera ·{' '}
              <strong className="text-white">E</strong> Interact
            </span>
            <button
              onClick={dismissTutorial}
              aria-label="Dismiss controls tutorial"
              className="text-slate-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Compact Sector Navigation Strip */}
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1 rounded-xl border border-slate-800 bg-[#090e1a]/90 p-1">
          {FORUM_LOCATIONS.map((loc) => {
            const active = state.currentLocation === loc.id;
            return (
              <button
                key={loc.id}
                onClick={() => teleportToLocation(loc.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-cyan-500 text-slate-950'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                }`}
              >
                {loc.name}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
