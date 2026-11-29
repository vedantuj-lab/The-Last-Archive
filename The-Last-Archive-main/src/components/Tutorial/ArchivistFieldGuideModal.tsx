import React, { useState } from 'react';
import {
  BookOpen,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useGame } from '../../systems/GameStore';

interface FieldGuideChapter {
  id: number;
  title: string;
  subtitle: string;
  content: string[];
}

const FIELD_GUIDE_CHAPTERS: FieldGuideChapter[] = [
  {
    id: 1,
    title: 'CHAPTER 1 – ABOUT THE GAME',
    subtitle: 'The Last Archive Overview',
    content: [
      'The Last Archive is a browser-based 3D cyber-archaeology adventure game built with React, TypeScript, Three.js, React Three Fiber, Drei, and Tailwind CSS.',
      'Set in 2098 following the Great Erasure, you play as The Last Archivist exploring the forgotten digital ruins of Forum Kingdom.',
      'Every lost world has a story. Every recovered memory reveals humanity’s vanished history.',
    ],
  },
  {
    id: 2,
    title: 'CHAPTER 2 – STORY & WORLD',
    subtitle: 'The Great Erasure of 2098',
    content: [
      'In 2098, a catastrophic cyber-event known as The Great Erasure wiped 94.6% of humanity’s digital history in 19 seconds.',
      'Entire virtual civilizations, forum communities, and collective memories vanished into silent corrupted code.',
      'Equipped with quantum scanner gear, you descend into the ruins of Forum Kingdom to recover lost relics, investigate the cause of the wipe, and restore the lost digital world.',
    ],
  },
  {
    id: 3,
    title: 'CHAPTER 3 – THE FIVE DISTRICTS',
    subtitle: 'Architectural Sectors of Forum Kingdom',
    content: [
      '1. Forgotten Forum (Sector 1) — Central digital community plaza with message boards, notice monuments, and public square.',
      '2. Member Gallery (Sector 2) — Glass exhibition halls and avatar memory displays.',
      '3. Discussion Hall (Sector 3) — Communication towers and central auditorium stage.',
      '4. Moderator Room (Sector 4) — Control vault, server racks, and security checkpoints.',
      '5. Final Archive Sanctum (Sector 5) — Monumental citadel, grand columns, and restoration core.',
    ],
  },
  {
    id: 4,
    title: 'CHAPTER 4 – GAME OBJECTIVES',
    subtitle: 'Restoring Forum Kingdom',
    content: [
      '1. Explore all 5 connected sectors via 3D roads, bridges, and corridors.',
      '2. Discover and recover the 5 unique historical 3D relics.',
      '3. Search forensic terminals to complete 3 investigation record chains.',
      '4. Solve 3 interactive archive puzzles and reconstruct the Holographic Timeline.',
      '5. Evaluate evidence inside the Truth Engine and activate the Central Core restoration sequence.',
    ],
  },
  {
    id: 5,
    title: 'CHAPTER 5 – KEYBOARD CONTROLS',
    subtitle: 'Locomotion & Interactions',
    content: [
      'W / Up Arrow — Move Forward (Camera-Relative Direction)',
      'S / Down Arrow — Move Backward',
      'A / Left Arrow — Move Left',
      'D / Right Arrow — Move Right',
      'Shift — Run / Sprint (Increases movement speed)',
      'Space — Jump across gaps and elevated platforms',
      'Mouse Drag — Orbit 3D third-person camera angle',
      'Scroll Wheel — Zoom camera distance in / out',
      'E — Inspect nearby Relics, Terminals, or Portals',
      'R — Recenter camera directly behind character',
      'Esc — Pause game & open System Settings',
    ],
  },
  {
    id: 6,
    title: 'CHAPTER 6 – HOW TO EXPLORE',
    subtitle: 'Navigating the 3D Open World',
    content: [
      'Forum Kingdom is a continuous 3D open world with 5 connected sectors.',
      'Main roads and illuminated bridges connect Sector 1 (Forgotten Forum) → Sector 2 (Member Gallery) → Sector 3 (Discussion Hall) → Sector 4 (Moderator Room) → Sector 5 (Final Archive Sanctum).',
      'Look for 3D directional signposts at major intersections.',
      'Security laser gates restrict access until prerequisite missions or Memory Domino passages are unlocked.',
    ],
  },
  {
    id: 7,
    title: 'CHAPTER 7 – MISSIONS',
    subtitle: 'The 8 Sequential Main Missions',
    content: [
      'Mission 1: Awakening in the Ruins (Locate Forgotten Thread)',
      'Mission 2: Shadows in the Gallery (Recover Broken Avatar)',
      'Mission 3: Voices of the Past (Recover Archived Conversation)',
      'Mission 4: The Moderator\'s Secret (Investigate Moderator Room)',
      'Mission 5: The Final Post (Recover Final Community Post)',
      'Mission 6: The Timeline Reconstructed (Reorder Historical Timeline)',
      'Mission 7: The Truth Engine Verdict (Select Theory A vs Theory B)',
      'Mission 8: Restoration of Forum Kingdom (Activate Central Core)',
    ],
  },
  {
    id: 8,
    title: 'CHAPTER 8 – RELICS',
    subtitle: 'The 5 Recoverable Data Artifacts',
    content: [
      '1. Forgotten Thread (Sector 1) — Golden data ribbon containing early member charter signatures.',
      '2. Broken Avatar (Sector 2) — Fractured holographic bust of Historian Mira_V.',
      '3. Archived Conversation (Sector 3) — Crystalline diamond recording Debate Transcript #884.',
      '4. Lost Moderator Log (Sector 4) — Armored server drive holding the 19-second database purge audit.',
      '5. Final Community Post (Sector 5) — Radiant memory cube with the final archivist broadcast.',
    ],
  },
  {
    id: 9,
    title: 'CHAPTER 9 – INVESTIGATION & EVIDENCE',
    subtitle: 'Forensic Terminal Audits',
    content: [
      'Interact with glowing green and purple terminals to read archived memory logs.',
      'Investigate records to discover contradictions between official sunset announcements and actual root purge timestamps.',
      'Completing investigations awards Archive Points and unlocks evidence for the Truth Engine.',
    ],
  },
  {
    id: 10,
    title: 'CHAPTER 10 – MEMORY DOMINO PROTOCOL',
    subtitle: 'Path A Cascade Architecture',
    content: [
      'The Memory Domino Protocol is the official special mechanism of The Last Archive.',
      'When inspecting relics, you must choose between PRESERVE MEMORY and QUARANTINE MEMORY.',
      'Every decision triggers a deterministic 5-system cascade affecting Inventory, Stability/Corruption %, Passages & Laser Gates, Evidence Records, and Truth Engine weights.',
    ],
  },
  {
    id: 11,
    title: 'CHAPTER 11 – PRESERVE VS QUARANTINE',
    subtitle: 'Context-Dependent Branching Decisions',
    content: [
      'PRESERVE: Re-integrates memory into public index. Strengthens stability if archive is safe, but may cause voltage surges if unstable.',
      'QUARANTINE: Isolates memory in security vaults. Reduces corruption and unlocks emergency containment passages.',
      'Decisions dynamically shift Archive Stability %, Corruption Level %, unlocked security gates, and Truth Engine evidence weights.',
    ],
  },
  {
    id: 12,
    title: 'CHAPTER 12 – TRUTH ENGINE',
    subtitle: 'Theory A vs Theory B Verdict',
    content: [
      'Theory A (Voluntary Sunset): Proposes members gradually abandoned the forum as new feeds arrived.',
      'Theory B (Deliberate External Erasure): Proposes 94.6% of database tables were dropped via external override key in 19 seconds.',
      'Evaluate your collected relic evidence and audit traces before submitting your verdict.',
    ],
  },
  {
    id: 13,
    title: 'CHAPTER 13 – SAVING & PROGRESS',
    subtitle: 'Account vs Guest Persistence Rules',
    content: [
      'ACCOUNT PLAYERS: Progress is saved permanently to your player profile. Resume your adventure anytime across sessions.',
      'GUEST PLAYERS: Progress is temporary for the active session. Exiting guest mode completely deletes temporary save data so starting guest again begins a fresh game.',
    ],
  },
  {
    id: 14,
    title: 'CHAPTER 14 – TIPS & STRATEGIES',
    subtitle: 'Tactics for the Last Archivist',
    content: [
      '1. Check the radar minimap in the top-left HUD to track your position and active target beacons.',
      '2. Use the Archive Assistant (Hints button in HUD) if you need contextual clues for any mission objective.',
      '3. Revisit security gates after committing relic decisions to explore newly unlocked sector shortcuts.',
    ],
  },
];

export const ArchivistsFieldGuideModal: React.FC = () => {
  const { closeModal } = useGame();
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [bookmarkedChapters, setBookmarkedChapters] = useState<number[]>([]);

  const filteredChapters = FIELD_GUIDE_CHAPTERS.filter(
    (ch) =>
      ch.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ch.subtitle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const currentChapter = FIELD_GUIDE_CHAPTERS[activeChapterIndex] || FIELD_GUIDE_CHAPTERS[0];
  const isBookmarked = bookmarkedChapters.includes(currentChapter.id);

  const toggleBookmark = (id: number) => {
    setBookmarkedChapters((prev) =>
      prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id]
    );
  };

  return (
    <div className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-[#060911]/88 p-4 md:p-8">
      <div className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-cyan-500/40 bg-[#0a101d] shadow-2xl">
        {/* Header Bar */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-[#060911] px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-cyan-950 p-2 text-cyan-400 border border-cyan-500/30">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <div className="font-mono text-xs uppercase text-cyan-400">
                Archivist Field Guide · Interactive Tutorial Journal
              </div>
              <h2 className="font-display text-xl font-bold text-white">
                {currentChapter.title}
              </h2>
            </div>
          </div>
          <button
            onClick={closeModal}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Main Content Area */}
        <div className="grid flex-1 overflow-hidden md:grid-cols-12">
          {/* Left Chapter Index Navigation */}
          <div className="flex flex-col border-r border-slate-800 bg-[#080d1a] p-4 md:col-span-4 overflow-y-auto">
            <div className="relative mb-3">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search chapters..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-[#0a101d] pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              {filteredChapters.map((ch) => {
                const isActive = ch.id === currentChapter.id;
                const bm = bookmarkedChapters.includes(ch.id);
                return (
                  <button
                    key={ch.id}
                    onClick={() => setActiveChapterIndex(ch.id - 1)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs transition-colors ${
                      isActive
                        ? 'border border-cyan-500/40 bg-cyan-950/40 font-bold text-cyan-300'
                        : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                    }`}
                  >
                    <div className="truncate">
                      <div className="font-mono text-[10px] text-slate-500">
                        Ch. {ch.id}
                      </div>
                      <div className="truncate font-medium">{ch.subtitle}</div>
                    </div>
                    {bm && <Bookmark className="h-3.5 w-3.5 text-amber-400 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Chapter Reading Panel */}
          <div className="flex flex-col justify-between p-6 md:col-span-8 overflow-y-auto bg-[#0a101d]">
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="font-mono text-xs font-semibold text-cyan-400 uppercase">
                  {currentChapter.subtitle}
                </span>
                <button
                  onClick={() => toggleBookmark(currentChapter.id)}
                  className={`flex items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-medium transition-colors ${
                    isBookmarked
                      ? 'border-amber-500/50 bg-amber-950/40 text-amber-300'
                      : 'border-slate-700 bg-slate-800/40 text-slate-400 hover:text-white'
                  }`}
                >
                  <Bookmark className="h-3.5 w-3.5" />
                  <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
                </button>
              </div>

              <div className="mt-5 space-y-4 font-mono text-xs leading-relaxed text-slate-300">
                {currentChapter.content.map((paragraph, idx) => (
                  <p key={idx} className="rounded-xl border border-slate-800/80 bg-[#060911] p-4 text-slate-200">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>

            {/* Bottom Page Control Bar */}
            <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-4">
              <button
                disabled={activeChapterIndex === 0}
                onClick={() => setActiveChapterIndex((i) => Math.max(0, i - 1))}
                className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 disabled:opacity-40 hover:bg-slate-700"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>

              <div className="font-mono text-xs text-slate-500">
                {activeChapterIndex + 1} / {FIELD_GUIDE_CHAPTERS.length}
              </div>

              <button
                disabled={activeChapterIndex === FIELD_GUIDE_CHAPTERS.length - 1}
                onClick={() =>
                  setActiveChapterIndex((i) => Math.min(FIELD_GUIDE_CHAPTERS.length - 1, i + 1))
                }
                className="flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-950 px-4 py-2 text-xs font-semibold text-cyan-300 disabled:opacity-40 hover:bg-cyan-900"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
