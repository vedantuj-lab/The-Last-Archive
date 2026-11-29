import React, { useState } from 'react';
import {
  CheckCircle2,
  Map as MapIcon,
  Play,
  Save,
  Settings,
  Trash2,
  Volume2,
  VolumeX,
  X,
  AlertTriangle,
  Info,
} from 'lucide-react';
import { useGame } from '../../systems/GameStore';
import { useAssetDiagnostics } from '../../game/Assets/AssetLoader';

export const PauseModal: React.FC = () => {
  const { closeModal, saveNow, openModal, setScreen, resetProgress } = useGame();
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-[#060911]/85 p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#0a101d] p-6 md:p-8">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <h2 className="font-display text-2xl font-bold text-white">Archive Paused</h2>
          <button
            onClick={closeModal}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 space-y-2.5">
          <button
            onClick={closeModal}
            className="flex w-full items-center gap-3 rounded-xl bg-cyan-500 px-4 py-3 font-display text-sm font-semibold text-slate-950 hover:bg-cyan-400"
          >
            <Play className="h-4 w-4" />
            Resume Expedition
          </button>

          <button
            onClick={saveNow}
            className="flex w-full items-center gap-3 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-medium text-slate-200 hover:border-cyan-400 hover:text-white"
          >
            <Save className="h-4 w-4" />
            Save Game
          </button>

          <button
            onClick={() => openModal({ type: 'settings' })}
            className="flex w-full items-center gap-3 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-medium text-slate-200 hover:border-cyan-400 hover:text-white"
          >
            <Settings className="h-4 w-4" />
            Settings &amp; Asset Diagnostics
          </button>

          <button
            onClick={() => {
              closeModal();
              setScreen('map');
            }}
            className="flex w-full items-center gap-3 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-medium text-slate-200 hover:border-cyan-400 hover:text-white"
          >
            <MapIcon className="h-4 w-4" />
            Archive Map
          </button>

          <button
            onClick={() => {
              closeModal();
              setScreen('menu');
            }}
            className="flex w-full items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm font-medium text-slate-300 hover:border-slate-600 hover:text-white"
          >
            Return to Main Menu
          </button>
        </div>

        <div className="mt-6 border-t border-slate-800 pt-4">
          {!confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              className="flex items-center gap-2 text-xs font-medium text-rose-400 hover:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Reset Progress
            </button>
          ) : (
            <div className="rounded-xl border border-rose-500/40 bg-rose-950/25 p-3">
              <p className="text-xs text-rose-200">
                Permanently erase all relics, puzzles, and saved Archive Points?
              </p>
              <div className="mt-2.5 flex gap-2">
                <button
                  onClick={resetProgress}
                  className="rounded-lg bg-rose-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-400"
                >
                  Confirm Reset
                </button>
                <button
                  onClick={() => setConfirmReset(false)}
                  className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const SettingsModal: React.FC = () => {
  const { state, updateAudioSettings, updateGraphicsSettings, closeModal } = useGame();
  const reports = useAssetDiagnostics();

  return (
    <div className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-[#060911]/88 p-4">
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-y-auto rounded-2xl border border-slate-700 bg-[#0a101d] p-6 md:p-8">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <h2 className="font-display text-2xl font-bold text-white">
            Settings &amp; Asset Diagnostics
          </h2>
          <button
            onClick={closeModal}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Audio Section */}
        <div className="mt-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-cyan-300">
              Audio Controls
            </h3>
            <button
              onClick={() =>
                updateAudioSettings({ masterMuted: !state.audioSettings.masterMuted })
              }
              className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400"
            >
              {state.audioSettings.masterMuted ? (
                <>
                  <VolumeX className="h-3.5 w-3.5 text-rose-400" />
                  Muted
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
                  Audio Active
                </>
              )}
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
              <div className="flex justify-between text-xs text-slate-300">
                <span>Music &amp; Ambience</span>
                <span className="font-mono-tabular">
                  {Math.round(state.audioSettings.musicVolume * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={state.audioSettings.musicVolume}
                onChange={(e) =>
                  updateAudioSettings({ musicVolume: Number(e.target.value) })
                }
                className="mt-2 w-full accent-cyan-400"
              />
            </label>

            <label className="block rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
              <div className="flex justify-between text-xs text-slate-300">
                <span>Effects &amp; Footsteps</span>
                <span className="font-mono-tabular">
                  {Math.round(state.audioSettings.sfxVolume * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={state.audioSettings.sfxVolume}
                onChange={(e) =>
                  updateAudioSettings({ sfxVolume: Number(e.target.value) })
                }
                className="mt-2 w-full accent-cyan-400"
              />
            </label>
          </div>
        </div>

        {/* Graphics Section */}
        <div className="mt-6 border-t border-slate-800 pt-5">
          <h3 className="font-display text-base font-semibold text-cyan-300">
            Graphics Quality
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {(['high', 'low'] as const).map((q) => (
              <button
                key={q}
                onClick={() => updateGraphicsSettings({ quality: q })}
                className={`rounded-lg px-4 py-2 text-xs font-semibold capitalize ${
                  state.graphicsSettings.quality === q
                    ? 'bg-cyan-500 text-slate-950'
                    : 'border border-slate-700 bg-slate-900 text-slate-300'
                }`}
              >
                {q} Quality
              </button>
            ))}

            <button
              onClick={() =>
                updateGraphicsSettings({ shadows: !state.graphicsSettings.shadows })
              }
              className={`rounded-lg px-4 py-2 text-xs font-medium ${
                state.graphicsSettings.shadows
                  ? 'border border-emerald-500/40 bg-emerald-950/30 text-emerald-300'
                  : 'border border-slate-700 bg-slate-900 text-slate-400'
              }`}
            >
              Shadows: {state.graphicsSettings.shadows ? 'On' : 'Off'}
            </button>

            <button
              onClick={() =>
                updateGraphicsSettings({ particles: !state.graphicsSettings.particles })
              }
              className={`rounded-lg px-4 py-2 text-xs font-medium ${
                state.graphicsSettings.particles
                  ? 'border border-emerald-500/40 bg-emerald-950/30 text-emerald-300'
                  : 'border border-slate-700 bg-slate-900 text-slate-400'
              }`}
            >
              Particles: {state.graphicsSettings.particles ? 'On' : 'Off'}
            </button>
          </div>
        </div>

        {/* 3D Asset Inspection Report */}
        <div className="mt-6 border-t border-slate-800 pt-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-cyan-300">
              3D GLB Asset Pipeline Diagnostics
            </h3>
            <span className="font-mono text-xs text-slate-400">Live Status</span>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Real-time inspection of glTF/GLB models, skeleton verification, bounding boxes, and procedural fallbacks.
          </p>
          <div className="mt-3 space-y-2.5">
            {reports.map((rep) => (
              <div
                key={rep.key}
                className="rounded-xl border border-slate-800 bg-slate-900/70 p-3.5 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
                  <span className="font-mono font-medium text-slate-200">{rep.path}</span>
                  {rep.status === 'loaded' ? (
                    <span className="flex items-center gap-1 rounded bg-emerald-950/60 px-2 py-0.5 text-emerald-400 font-semibold border border-emerald-500/30">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      GLB Loaded
                    </span>
                  ) : rep.status === 'missing_fallback' ? (
                    <span className="flex items-center gap-1 rounded bg-amber-950/60 px-2 py-0.5 text-amber-400 font-semibold border border-amber-500/30">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Fallback Active (Missing)
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 rounded bg-rose-950/60 px-2 py-0.5 text-rose-400 font-semibold border border-rose-500/30">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Fallback Active (Error)
                    </span>
                  )}
                </div>
                <div className="mt-2 text-slate-300 leading-relaxed">{rep.message}</div>

                {rep.status === 'loaded' && (
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-400 font-mono">
                    <span>Meshes: {rep.meshCount}</span>
                    <span>Vertices: {rep.vertexCount.toLocaleString()}</span>
                    {rep.dimensions && (
                      <span>Size: {rep.dimensions.join('×')}m</span>
                    )}
                    {rep.boneNames.length > 0 && (
                      <span>Bones: {rep.boneNames.length}</span>
                    )}
                    {rep.skeletonCompatible !== undefined && (
                      <span className={rep.skeletonCompatible ? 'text-emerald-400' : 'text-amber-400'}>
                        Skeleton Match: {rep.compatibilityPercent}%
                      </span>
                    )}
                  </div>
                )}

                {rep.key === 'character' && rep.status !== 'loaded' && (
                  <div className="mt-2 rounded-lg border border-amber-500/20 bg-amber-950/20 p-2 text-[11px] text-amber-200/90 flex items-start gap-1.5">
                    <Info className="h-3.5 w-3.5 shrink-0 text-amber-400 mt-0.5" />
                    <span>
                      Source file <strong>Assets/Characters/character.fbx</strong> exists in FBX format. Convert to GLB format and place at <code>public/assets/characters/character.glb</code> when ready.
                    </span>
                  </div>
                )}

                {rep.key === 'animations' && rep.status !== 'loaded' && (
                  <div className="mt-2 rounded-lg border border-amber-500/20 bg-amber-950/20 p-2 text-[11px] text-amber-200/90 flex items-start gap-1.5">
                    <Info className="h-3.5 w-3.5 shrink-0 text-amber-400 mt-0.5" />
                    <span>
                      Source files <strong>Assets/Animations/*.fbx</strong> exist in FBX format. Convert and merge into <code>public/assets/animations/character-animations.glb</code> when ready.
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const CreditsModal: React.FC = () => {
  const { closeModal } = useGame();

  return (
    <div className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-[#060911]/88 p-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-[#0a101d] p-6 md:p-8">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <h2 className="font-display text-2xl font-bold text-white">Credits</h2>
          <button
            onClick={closeModal}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4 text-sm text-slate-300">
          <div>
            <div className="font-display font-semibold text-white">The Last Archive</div>
            <p className="mt-1 text-xs text-slate-400">
              Interactive 3D browser-based cyber-archaeology adventure built with React,
              TypeScript, Three.js, React Three Fiber, Drei, and Tailwind CSS.
            </p>
          </div>
          <div>
            <div className="font-semibold text-cyan-300">Audio &amp; Visual Synthesis</div>
            <p className="mt-1 text-xs text-slate-400">
              All ambient soundscapes, footsteps, harmonic UI foley, holographic canvas
              textures, and procedural architecture are synthesized deterministically in the
              browser alongside GLB asset integration slots.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
