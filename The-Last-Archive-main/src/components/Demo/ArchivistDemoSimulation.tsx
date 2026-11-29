import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Compass,
  HelpCircle,
  Lightbulb,
  Play,
  RotateCcw,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { useGame } from '../../systems/GameStore';

interface DemoTask {
  id: string;
  title: string;
  instruction: string;
  keyHint: string;
}

const DEMO_TASKS: DemoTask[] = [
  {
    id: 'move',
    title: '1. Basic Locomotion',
    instruction: 'Use W A S D or Arrow Keys to move the Archivist across the training floor.',
    keyHint: 'W A S D',
  },
  {
    id: 'sprint',
    title: '2. High-Speed Sprint',
    instruction: 'Hold Shift while moving to activate quantum sprint mode.',
    keyHint: 'Shift',
  },
  {
    id: 'jump',
    title: '3. Vertical Jump',
    instruction: 'Press Space to jump over safe obstacle barriers.',
    keyHint: 'Space',
  },
  {
    id: 'camera',
    title: '4. Camera Orbit & Zoom',
    instruction: 'Drag Mouse to orbit 3D view; scroll wheel to zoom camera distance.',
    keyHint: 'Mouse Drag',
  },
  {
    id: 'interact',
    title: '5. Relic Inspection & Decision',
    instruction: 'Approach the sample training relic and press E to test PRESERVE vs QUARANTINE choices.',
    keyHint: 'E Key',
  },
  {
    id: 'guide',
    title: '6. Field Guide & Hints',
    instruction: 'Open the 10-chapter Field Guide or Archive Assistant 3-level hint system.',
    keyHint: 'Field Guide / Hints',
  },
];

export const ArchivistDemoSimulationModal: React.FC = () => {
  const { setScreen, openModal, closeModal, pushToast } = useGame();
  const [completedTaskIds, setCompletedTaskIds] = useState<string[]>([]);

  const handleTaskCheck = (id: string) => {
    setCompletedTaskIds((prev) =>
      prev.includes(id) ? prev : [...prev, id]
    );
    pushToast('Training Task Completed', 'Archivist proficiency metric updated.', 'emerald');
  };

  const handleStartSimulation = () => {
    pushToast('Training Simulation Active', 'Explore the training zone freely.', 'cyan');
    setScreen('playing');
    closeModal();
  };

  return (
    <div className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-[#060911]/92 p-4 md:p-8">
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-cyan-500/40 bg-[#0a101d] p-6 shadow-2xl md:p-8">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-cyan-950 p-2.5 text-cyan-400 border border-cyan-500/40">
              <Zap className="h-6 w-6" />
            </div>
            <div>
              <div className="font-mono text-xs uppercase text-cyan-400">
                Archivist Training Simulation · Demo Sandbox
              </div>
              <h3 className="font-display text-xl font-bold text-white">
                How to Play & Practice Simulator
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

        <p className="mt-3 font-mono text-xs leading-relaxed text-slate-300">
          Practice 3D locomotion, third-person camera controls, relic interactions, and hint systems
          in a safe neural simulation without overwriting campaign story progress.
        </p>

        {/* Demo Task Checklist */}
        <div className="mt-4 max-h-64 space-y-2 overflow-y-auto pr-1">
          {DEMO_TASKS.map((task) => {
            const isDone = completedTaskIds.includes(task.id);
            return (
              <div
                key={task.id}
                onClick={() => handleTaskCheck(task.id)}
                className={`flex cursor-pointer items-center justify-between rounded-xl border p-3 text-xs transition-colors ${
                  isDone
                    ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-200'
                    : 'border-slate-800 bg-[#060911] text-slate-300 hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2 font-bold">
                    <span>{task.title}</span>
                    <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-cyan-300 border border-slate-700">
                      {task.keyHint}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400">{task.instruction}</div>
                </div>

                <div className="ml-3 shrink-0">
                  {isDone ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  ) : (
                    <div className="h-5 w-5 rounded-full border border-slate-700 hover:border-cyan-400" />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Action Controls */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => openModal({ type: 'field_guide' })}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2 text-xs font-bold text-slate-200 hover:bg-slate-700"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Field Guide
            </button>
            <button
              onClick={() => openModal({ type: 'hints' })}
              className="flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-950/30 px-4 py-2 text-xs font-bold text-amber-300 hover:bg-amber-900/40"
            >
              <Lightbulb className="h-3.5 w-3.5" />
              Hints
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCompletedTaskIds([])}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-300 hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Tasks
            </button>
            <button
              onClick={handleStartSimulation}
              className="flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-300 shadow-lg shadow-cyan-500/20"
            >
              <Play className="h-3.5 w-3.5" />
              Enter Simulation
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
