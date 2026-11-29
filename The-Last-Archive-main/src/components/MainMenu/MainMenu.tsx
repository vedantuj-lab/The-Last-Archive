import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  HelpCircle,
  Play,
  RotateCcw,
  Settings,
  Sparkles,
  User,
  Zap,
} from 'lucide-react';
import { FORUM_LOCATIONS } from '../../data/forumKingdomData';
import { useGame } from '../../systems/GameStore';
import { getSavedAccount } from '../Auth/AuthProfileModals';

export const StudioLogoSequence: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  return (
    <div
      onClick={onComplete}
      className="pointer-events-auto absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#040711] p-6 text-center cursor-pointer select-none overflow-hidden"
    >
      {/* Pure Logo Screen — Ancient Digital Archive Gateway Logo */}
      <div className="relative flex flex-col items-center max-w-lg">
        {/* SVG Ancient Gateway with Glowing Golden Memory Crystal */}
        <div className="relative flex items-center justify-center mb-6">
          <svg className="h-32 w-32 md:h-40 md:w-40 animate-pulse" viewBox="0 0 100 100">
            <defs>
              <linearGradient id="gatewayGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#22d3ee" />
                <stop offset="50%" stopColor="#a855f7" />
                <stop offset="100%" stopColor="#f59e0b" />
              </linearGradient>
            </defs>
            {/* Outer Gateway Arch */}
            <path
              d="M 20 80 L 20 40 A 30 30 0 0 1 80 40 L 80 80"
              fill="none"
              stroke="url(#gatewayGrad)"
              strokeWidth="4"
              strokeLinecap="round"
            />
            {/* Inner Gateway Arch */}
            <path
              d="M 32 80 L 32 45 A 18 18 0 0 1 68 45 L 68 80"
              fill="none"
              stroke="#06b6d4"
              strokeWidth="2.5"
              strokeDasharray="4 2"
            />
            {/* Central Glowing Golden Memory Crystal */}
            <polygon points="50,30 62,50 50,70 38,50" fill="#f59e0b" stroke="#fef08a" strokeWidth="1.5" />
          </svg>
        </div>

        {/* Title & Tagline */}
        <h1 className="font-display text-4xl md:text-5xl font-extrabold tracking-widest text-white drop-shadow-lg">
          THE LAST ARCHIVE
        </h1>
        <p className="mt-2 font-mono text-xs tracking-[0.25em] text-amber-400 uppercase">
          EVERY FORGOTTEN WORLD HAS A STORY
        </p>

        <p className="mt-8 font-mono text-[10px] text-slate-500 animate-pulse">
          [ CLICK ANYWHERE TO AUTHENTICATE ]
        </p>
      </div>
    </div>
  );
};

export const IntroSequenceScreen: React.FC = () => {
  const { enterForumKingdom } = useGame();
  const [stage, setStage] = useState(0);

  const INTRO_STORY_STEPS = [
    {
      title: 'THE GREAT ERASURE OF 2098',
      subtitle: '94.6% of Human Digital Memory Vanished in 19 Seconds',
      body: 'In 2098, an external root override dropped historical tables across public databases. Forum Kingdom—humanity’s greatest digital civilization—went silent in an instant.',
    },
    {
      title: 'THE LAST ARCHIVIST',
      subtitle: 'Equipped with Quantum Scanning Neural Gear',
      body: 'You awaken in Sector 1 (Forgotten Forum). Your mission is to explore 3D ruins, recover lost relics, investigate audit traces, and resolve the Memory Domino Protocol.',
    },
    {
      title: 'ONE MEMORY RESTORED',
      subtitle: 'A Thousand Consequences Awakened',
      body: 'Every relic decision (PRESERVE vs QUARANTINE) alters Archive Stability, Corruption %, unlocked security gates, and Truth Engine evidence weights. Restore history.',
    },
  ];

  const currentStep = INTRO_STORY_STEPS[stage] || INTRO_STORY_STEPS[0];

  return (
    <div className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-[#060911]/95 p-6 backdrop-blur-md">
      <div className="relative max-w-2xl overflow-hidden rounded-2xl border border-cyan-500/40 bg-[#0b111e] p-8 shadow-2xl shadow-cyan-950/40 md:p-10">
        <div className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-cyan-500 via-amber-400 to-purple-500 animate-pulse" />

        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <p className="font-mono text-xs tracking-widest text-cyan-400 uppercase">
            Opening Story Cinematic · {stage + 1}/3
          </p>
          <button
            onClick={enterForumKingdom}
            className="text-xs font-mono text-slate-400 hover:text-white"
          >
            Skip Intro [ESC]
          </button>
        </div>

        <div className="mt-6">
          <h2 className="font-display text-2xl font-bold tracking-tight text-white md:text-3xl">
            {currentStep.title}
          </h2>
          <p className="mt-1 font-mono text-xs text-amber-400">{currentStep.subtitle}</p>
          <p className="mt-4 font-mono text-xs leading-relaxed text-slate-300">
            {currentStep.body}
          </p>
        </div>

        <div className="mt-8 flex items-center justify-between border-t border-slate-800/80 pt-5">
          <div className="flex gap-1.5">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className={`h-1.5 w-6 rounded-full transition-colors ${
                  i === stage ? 'bg-cyan-400' : 'bg-slate-800'
                }`}
              />
            ))}
          </div>

          {stage < 2 ? (
            <button
              onClick={() => setStage((s: number) => s + 1)}
              className="flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 font-display text-xs font-bold text-slate-950 hover:bg-cyan-400"
            >
              Next Chapter
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              onClick={enterForumKingdom}
              className="flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-2.5 font-display text-xs font-bold text-slate-950 hover:bg-amber-300"
            >
              Enter Forum Kingdom
              <Sparkles className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export const MainMenuScreen: React.FC = () => {
  const { hasSaveFile, startNewGame, continueGame, openModal } = useGame();
  const account = getSavedAccount();

  return (
    <div className="pointer-events-auto absolute inset-0 z-30 flex flex-col justify-between bg-gradient-to-r from-[#060911]/98 via-[#060911]/80 to-transparent p-8 md:p-14">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase">
          <Zap className="h-4 w-4 text-cyan-400" />
          <span>Year 2098 · Open World Cyber-Archaeology</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => openModal({ type: 'auth' })}
            className="flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-[#090e1a]/90 px-3.5 py-2 text-xs font-medium text-cyan-300 hover:bg-cyan-950"
          >
            <User className="h-3.5 w-3.5" />
            <span>{account ? account.name : 'Sign In / Account'}</span>
          </button>

          <button
            onClick={() => openModal({ type: 'credits' })}
            className="text-xs font-medium text-slate-300 hover:text-cyan-300"
          >
            Credits
          </button>
        </div>
      </div>

      {/* Title & Actions */}
      <div className="max-w-xl">
        <p className="font-mono text-xs tracking-[0.22em] text-amber-400 uppercase">
          Browser-Based 3D Open-World Adventure
        </p>
        <h1 className="font-display mt-2 text-5xl font-extrabold tracking-tight text-white md:text-6xl">
          THE LAST ARCHIVE
        </h1>
        <p className="mt-3 max-w-lg font-mono text-xs leading-relaxed text-slate-300">
          Every forgotten world has a story. Every lost memory deserves to be found.
          Explore the connected 3D sectors of Forum Kingdom and resolve the Memory Domino Protocol.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {hasSaveFile && (
            <button
              onClick={continueGame}
              className="flex items-center gap-2.5 rounded-xl bg-cyan-400 px-6 py-3 font-display text-xs font-bold text-slate-950 hover:bg-cyan-300 whitespace-nowrap shadow-lg shadow-cyan-500/20"
            >
              <Play className="h-4 w-4" />
              Continue Archive
            </button>
          )}
          <button
            onClick={startNewGame}
            className={`flex items-center gap-2.5 rounded-xl px-6 py-3 font-display text-xs font-bold transition-colors whitespace-nowrap ${
              hasSaveFile
                ? 'border border-slate-700 bg-slate-900/90 text-slate-100 hover:border-cyan-400 hover:text-cyan-300'
                : 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
            }`}
          >
            <RotateCcw className="h-4 w-4" />
            New Adventure
          </button>
          <button
            onClick={() => openModal({ type: 'demo_sim' })}
            className="flex items-center gap-2 rounded-xl border border-amber-500/50 bg-amber-950/40 px-5 py-3 text-xs font-bold text-amber-300 hover:bg-amber-900/60 whitespace-nowrap"
          >
            <HelpCircle className="h-4 w-4" />
            How to Play (Demo)
          </button>
          <button
            onClick={() => openModal({ type: 'field_guide' })}
            className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/85 px-5 py-3 text-xs font-bold text-slate-200 hover:border-slate-500 hover:text-white whitespace-nowrap"
          >
            <BookOpen className="h-4 w-4" />
            Field Guide
          </button>
          <button
            onClick={() => openModal({ type: 'settings' })}
            className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/85 px-4 py-3 text-xs font-bold text-slate-200 hover:border-slate-500 hover:text-white whitespace-nowrap"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Controls Info Strip */}
      <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-400">
        <span>WASD Move</span>
        <span>·</span>
        <span>Shift Run</span>
        <span>·</span>
        <span>Space Jump</span>
        <span>·</span>
        <span>Drag Mouse Orbit Camera</span>
        <span>·</span>
        <span>E Inspect</span>
      </div>
    </div>
  );
};

export const ArchiveMapScreen: React.FC = () => {
  const { state, setScreen, teleportToLocation } = useGame();

  return (
    <div className="pointer-events-auto absolute inset-0 z-30 flex flex-col justify-between bg-[#060911]/92 p-8 md:p-12">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <span className="font-mono text-xs uppercase text-cyan-400">
            Archive Map · Forum Kingdom Complex
          </span>
          <h2 className="font-display text-2xl font-bold text-white">5 Connected Sectors</h2>
        </div>
        <button
          onClick={() => setScreen('playing')}
          className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-bold text-slate-200 hover:bg-slate-700"
        >
          Return to Game [ESC]
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {FORUM_LOCATIONS.map((loc) => {
          const isVisited = state.visitedLocations.includes(loc.id);
          return (
            <div
              key={loc.id}
              className={`rounded-2xl border p-5 transition-all ${
                isVisited
                  ? 'border-cyan-500/40 bg-[#090e1a]/95'
                  : 'border-slate-800 bg-[#060911]/60 opacity-60'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase text-cyan-400">
                  {loc.subtitle}
                </span>
                {isVisited && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
              </div>
              <h3 className="font-display text-lg font-bold text-white mt-1">{loc.name}</h3>
              <p className="mt-2 font-mono text-xs text-slate-300">{loc.description}</p>
              {isVisited && (
                <button
                  onClick={() => {
                    teleportToLocation(loc.id);
                    setScreen('playing');
                  }}
                  className="mt-4 w-full rounded-xl bg-cyan-950 border border-cyan-500/40 py-2 text-xs font-bold text-cyan-300 hover:bg-cyan-900"
                >
                  Travel to Sector
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="text-xs font-mono text-slate-500 text-center">
        Select a discovered sector to fast-travel via inter-sector cyber corridors.
      </div>
    </div>
  );
};

export const EndingSummaryScreen: React.FC = () => {
  const { state, setScreen } = useGame();

  return (
    <div className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-[#060911]/96 p-6 backdrop-blur-md">
      <div className="max-w-xl rounded-2xl border border-emerald-500/50 bg-[#0b111e] p-8 text-center shadow-2xl">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-950 text-emerald-400 border border-emerald-500/50">
          <Sparkles className="h-8 w-8" />
        </div>
        <div className="font-mono text-xs uppercase text-emerald-400">
          FORUM KINGDOM FULLY RESTORED
        </div>
        <h2 className="font-display mt-2 text-3xl font-extrabold text-white">
          THE LAST ARCHIVE RESTORED
        </h2>
        <p className="mt-3 font-mono text-xs leading-relaxed text-slate-300">
          Congratulations, Senior Archivist! You have recovered all 5 relics, resolved the Memory
          Domino Protocol, and re-activated the Central Core.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3 text-left">
          <div className="rounded-xl border border-slate-800 bg-[#060911] p-3">
            <div className="text-[10px] font-mono text-slate-400 uppercase">Archive Points</div>
            <div className="font-display text-lg font-bold text-cyan-300">{state.archivePoints}</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#060911] p-3">
            <div className="text-[10px] font-mono text-slate-400 uppercase">Final Stability</div>
            <div className="font-display text-lg font-bold text-emerald-400">
              {state.dominoState.archiveStability}%
            </div>
          </div>
        </div>

        <button
          onClick={() => setScreen('playing')}
          className="mt-6 w-full rounded-xl bg-emerald-400 py-3 font-display text-xs font-bold text-slate-950 hover:bg-emerald-300"
        >
          Free Explore Forum Kingdom
        </button>
      </div>
    </div>
  );
};
