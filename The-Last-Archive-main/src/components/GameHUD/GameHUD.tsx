import React from 'react';
import {
  BookOpen,
  Compass,
  Crosshair,
  Lightbulb,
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

const WorldNavigationMap: React.FC<{
  playerPos: { x: number; z: number; yaw: number };
  currentLocId: string;
}> = ({ playerPos, currentLocId }) => {
  // Map world coords (x: -36..36, z: -80..35) to 2D SVG canvas (120x150)
  const mapX = Math.max(8, Math.min(112, ((playerPos.x + 38) / 76) * 110 + 5));
  const mapY = Math.max(8, Math.min(142, ((playerPos.z + 82) / 120) * 140 + 5));
  const rotDeg = (playerPos.yaw * 180) / Math.PI;

  return (
    <div className="pointer-events-auto relative hidden md:block h-36 w-32 rounded-xl border border-cyan-500/35 bg-[#090e1a]/92 p-2 shadow-xl backdrop-blur-md">
      <div className="flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] font-mono text-cyan-400">
        <span>RADAR MAP</span>
        <span>2098</span>
      </div>
      <svg className="h-28 w-28 mx-auto mt-1" viewBox="0 0 120 150">
        {/* Background Grid Lines */}
        <line x1="10" y1="10" x2="110" y2="10" stroke="#1e293b" strokeWidth="1" />
        <line x1="10" y1="75" x2="110" y2="75" stroke="#1e293b" strokeWidth="1" />
        <line x1="60" y1="10" x2="60" y2="140" stroke="#1e293b" strokeWidth="1" />

        {/* 3D Road Network Paths */}
        <line x1="60" y1="140" x2="60" y2="75" stroke="#0e7490" strokeWidth="3" />
        <line x1="20" y1="75" x2="100" y2="75" stroke="#0e7490" strokeWidth="3" />
        <line x1="60" y1="75" x2="35" y2="40" stroke="#0e7490" strokeWidth="2" />
        <line x1="60" y1="15" x2="60" y2="75" stroke="#0e7490" strokeWidth="3" />

        {/* 5 Sector Nodes */}
        <rect x="48" y="125" width="24" height="20" rx="3" fill="#0f172a" stroke={currentLocId === 'forgotten_forum' ? '#22d3ee' : '#334155'} strokeWidth="1.5" />
        <rect x="10" y="65" width="22" height="20" rx="3" fill="#0f172a" stroke={currentLocId === 'member_gallery' ? '#a855f7' : '#334155'} strokeWidth="1.5" />
        <rect x="88" y="65" width="22" height="20" rx="3" fill="#0f172a" stroke={currentLocId === 'discussion_hall' ? '#38bdf8' : '#334155'} strokeWidth="1.5" />
        <rect x="25" y="30" width="20" height="18" rx="3" fill="#0f172a" stroke={currentLocId === 'moderator_room' ? '#ef4444' : '#334155'} strokeWidth="1.5" />
        <rect x="46" y="5" width="28" height="22" rx="3" fill="#0f172a" stroke={currentLocId === 'final_archive' ? '#f59e0b' : '#334155'} strokeWidth="1.5" />

        {/* Real-Time Rotatable Player Direction Arrow Marker */}
        <g transform={`translate(${mapX}, ${mapY}) rotate(${rotDeg})`}>
          <polygon points="0,-6 5,6 0,3 -5,6" fill="#fde047" stroke="#f59e0b" strokeWidth="1" />
        </g>
      </svg>
    </div>
  );
};

export const GameHUD: React.FC = () => {
  const {
    state,
    activeMission,
    nearestInteractable,
    restorationCinematicActive,
    restorationStage,
    toasts,
    playerTransformRef,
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
        {/* Top-Left: Sector & Active Mission + Radar Minimap */}
        <div className="flex items-start gap-3">
          <WorldNavigationMap
            playerPos={playerTransformRef.current}
            currentLocId={state.currentLocation}
          />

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
            onClick={() => openModal({ type: 'command_hub' })}
            title="Archive Command Hub"
            className="flex items-center gap-2 rounded-xl border border-cyan-500/50 bg-cyan-950/80 px-4 py-2.5 text-xs font-bold text-cyan-300 shadow-lg hover:bg-cyan-900 whitespace-nowrap"
          >
            <Compass className="h-4 w-4 text-cyan-400" />
            <span>COMMAND HUB</span>
          </button>

          <button
            onClick={recenterCamera}
            title="Recenter Camera (R)"
            className="flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#090e1a]/90 px-3 py-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-400 hover:text-cyan-300 whitespace-nowrap"
          >
            <Crosshair className="h-3.5 w-3.5" />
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

export const ArchiveCommandHubModal: React.FC = () => {
  const { openModal, closeModal, setScreen } = useGame();

  return (
    <div className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-[#060911]/88 p-4 md:p-8">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-cyan-500/40 bg-[#0a101d] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2 text-cyan-400 font-bold">
            <Compass className="h-5 w-5" />
            <h3 className="font-display text-lg text-white">ARCHIVE COMMAND HUB</h3>
          </div>
          <button onClick={closeModal} className="rounded-lg p-1.5 text-slate-400 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            onClick={() => openModal({ type: 'field_guide' })}
            className="flex flex-col items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-950/30 p-4 text-center hover:border-cyan-400 hover:bg-cyan-900/40"
          >
            <BookOpen className="h-6 w-6 text-cyan-400 mb-2" />
            <span className="font-bold text-xs text-white">18-CHAPTER FIELD GUIDE</span>
            <span className="text-[10px] text-slate-400 mt-1">Tutorials & Story Lore</span>
          </button>

          <button
            onClick={() => setScreen('map')}
            className="flex flex-col items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-950/30 p-4 text-center hover:border-cyan-400 hover:bg-cyan-900/40"
          >
            <MapIcon className="h-6 w-6 text-cyan-400 mb-2" />
            <span className="font-bold text-xs text-white">FULL WORLD MAP</span>
            <span className="text-[10px] text-slate-400 mt-1">2D Radar Navigation</span>
          </button>

          <button
            onClick={() => openModal({ type: 'missions' })}
            className="flex flex-col items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-950/30 p-4 text-center hover:border-cyan-400 hover:bg-cyan-900/40"
          >
            <ListChecks className="h-6 w-6 text-cyan-400 mb-2" />
            <span className="font-bold text-xs text-white">MISSIONS & TASKS</span>
            <span className="text-[10px] text-slate-400 mt-1">8 Campaign Objectives</span>
          </button>

          <button
            onClick={() => openModal({ type: 'journal' })}
            className="flex flex-col items-center justify-center rounded-xl border border-amber-500/30 bg-amber-950/30 p-4 text-center hover:border-amber-400 hover:bg-amber-900/40"
          >
            <BookOpen className="h-6 w-6 text-amber-400 mb-2" />
            <span className="font-bold text-xs text-white">RELIC JOURNAL</span>
            <span className="text-[10px] text-slate-400 mt-1">Domino Decision History</span>
          </button>

          <button
            onClick={() => openModal({ type: 'hints' })}
            className="flex flex-col items-center justify-center rounded-xl border border-amber-500/30 bg-amber-950/30 p-4 text-center hover:border-amber-400 hover:bg-amber-900/40"
          >
            <Lightbulb className="h-6 w-6 text-amber-400 mb-2" />
            <span className="font-bold text-xs text-white">ARCHIVE ASSISTANT</span>
            <span className="text-[10px] text-slate-400 mt-1">3-Level Context Hints</span>
          </button>

          <button
            onClick={() => openModal({ type: 'settings' })}
            className="flex flex-col items-center justify-center rounded-xl border border-slate-700 bg-slate-800/40 p-4 text-center hover:border-slate-500 hover:bg-slate-800"
          >
            <Pause className="h-6 w-6 text-slate-300 mb-2" />
            <span className="font-bold text-xs text-white">SETTINGS & AUTH</span>
            <span className="text-[10px] text-slate-400 mt-1">System Configuration</span>
          </button>
        </div>
      </div>
    </div>
  );
};
