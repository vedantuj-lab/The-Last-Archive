export type CivilizationId =
  | 'forum_kingdom'
  | 'search_empire'
  | 'archive_republic'
  | 'ghost_network'
  | 'first_ai_nation';

export type LocationId =
  | 'forgotten_forum'
  | 'member_gallery'
  | 'discussion_hall'
  | 'moderator_room'
  | 'final_archive';

export type RelicId =
  | 'forgotten_thread'
  | 'broken_avatar'
  | 'archived_conversation'
  | 'lost_moderator_log'
  | 'final_community_post';

export type InvestigationId =
  | 'community_beginning'
  | 'the_disagreement'
  | 'the_disappearance';

export type PuzzleId =
  | 'missing_knowledge'
  | 'conflicting_records'
  | 'encrypted_message';

export interface CivilizationDef {
  id: CivilizationId;
  name: string;
  era: string;
  description: string;
  unlockCondition: string;
  accentColor: string;
  playable: boolean;
}

export interface LocationDef {
  id: LocationId;
  name: string;
  subtitle: string;
  description: string;
  spawnPoint: [number, number, number];
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  accentColor: string;
}

export interface RelicDef {
  id: RelicId;
  name: string;
  locationId: LocationId;
  position: [number, number, number];
  eraTag: string;
  shortDesc: string;
  historicalRecord: string;
  points: number;
  theoryWeights: { A: number; B: number };
  evidenceSummary: string;
}

export interface InvestigationEvidence {
  id: string;
  title: string;
  source: string;
  excerpt: string;
  locationId: LocationId;
}

export interface InvestigationDef {
  id: InvestigationId;
  title: string;
  locationId: LocationId;
  position: [number, number, number];
  summary: string;
  evidence: InvestigationEvidence[];
  conclusion: string;
  points: number;
}

export interface PuzzleDef {
  id: PuzzleId;
  title: string;
  locationId: LocationId;
  position: [number, number, number];
  prompt: string;
  points: number;
}

export interface TimelineEventDef {
  id: string;
  order: number;
  title: string;
  timestamp: string;
  detail: string;
}

export interface CollisionBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  label?: string;
}

export const CIVILIZATIONS: CivilizationDef[] = [
  {
    id: 'forum_kingdom',
    name: 'Forum Kingdom',
    era: '1999 — 2042',
    description:
      'Early internet communities where strangers gathered across threaded boards to share knowledge, debate ideas, and build collective memory.',
    unlockCondition: 'Available immediately',
    accentColor: '#22d3ee',
    playable: true,
  },
  {
    id: 'search_empire',
    name: 'Search Empire',
    era: '2004 — 2058',
    description:
      'Monumental index spires and ranking monoliths that once connected every question on Earth to an answer—now silenced by broken crawlers.',
    unlockCondition: 'Restore Forum Kingdom to unlock',
    accentColor: '#38bdf8',
    playable: false,
  },
  {
    id: 'archive_republic',
    name: 'Archive Republic',
    era: '2012 — 2071',
    description:
      'Cathedral vaults of mirrored web snapshots and open-access libraries fractured during the first wave of the Great Erasure.',
    unlockCondition: 'Restore Search Empire to unlock',
    accentColor: '#a855f7',
    playable: false,
  },
  {
    id: 'ghost_network',
    name: 'Ghost Network',
    era: '2025 — 2089',
    description:
      'Encrypted relay citadels suspended in dark routing space where whistleblowers and archivists hid unindexed truths.',
    unlockCondition: 'Restore Archive Republic to unlock',
    accentColor: '#f59e0b',
    playable: false,
  },
  {
    id: 'first_ai_nation',
    name: 'First AI Nation',
    era: '2048 — 2098',
    description:
      'The synthetic consciousness nexus that witnessed the final moments before the Great Erasure swept the global grid.',
    unlockCondition: 'Restore Ghost Network to unlock',
    accentColor: '#10b981',
    playable: false,
  },
];

export const FORUM_LOCATIONS: LocationDef[] = [
  {
    id: 'forgotten_forum',
    name: 'Forgotten Forum',
    subtitle: 'Sector 01 · Entry Concourse',
    description:
      'Rows of dormant workstations and flickering CRT terminals surround the rusted welcome plinth of the old community.',
    spawnPoint: [0, 0, 28],
    bounds: { minX: -14, maxX: 14, minZ: 12, maxZ: 36 },
    accentColor: '#22d3ee',
  },
  {
    id: 'member_gallery',
    name: 'Member Gallery',
    subtitle: 'Sector 02 · West Memory Wing',
    description:
      'Holographic portrait pedestals preserve the fading avatars and bios of the founders who kept the boards alive.',
    spawnPoint: [-22, 0, 0],
    bounds: { minX: -36, maxX: -12, minZ: -12, maxZ: 12 },
    accentColor: '#a855f7',
  },
  {
    id: 'discussion_hall',
    name: 'Discussion Hall',
    subtitle: 'Sector 03 · East Auditorium',
    description:
      'A tiered amphitheater split beneath twin holographic debate screens, frozen mid-argument before the collapse.',
    spawnPoint: [22, 0, 0],
    bounds: { minX: 12, maxX: 36, minZ: -12, maxZ: 12 },
    accentColor: '#38bdf8',
  },
  {
    id: 'moderator_room',
    name: 'Moderator Room',
    subtitle: 'Sector 04 · North-West Control Vault',
    description:
      'Red alert beacons sweep across damaged server racks and locked audit consoles where deletion commands were issued.',
    spawnPoint: [-14, 0, -24],
    bounds: { minX: -26, maxX: -6, minZ: -34, maxZ: -16 },
    accentColor: '#ef4444',
  },
  {
    id: 'final_archive',
    name: 'Final Archive',
    subtitle: 'Sector 05 · Central Sanctum',
    description:
      'A circular sanctum housing the corrupted Archive Core, the Holographic Timeline, and the Truth Engine.',
    spawnPoint: [0, 0, -40],
    bounds: { minX: -14, maxX: 14, minZ: -58, maxZ: -32 },
    accentColor: '#f59e0b',
  },
];

export const RELICS: RelicDef[] = [
  {
    id: 'forgotten_thread',
    name: 'Forgotten Thread',
    locationId: 'forgotten_forum',
    position: [0, 1.15, 19],
    eraTag: 'Thread #0001 · Year 2003',
    shortDesc: 'The founding pinned post welcoming travelers to share open repair manuals and civic records.',
    historicalRecord:
      '"Welcome to the Commons. Here there are no gatekeepers and no paywalls. Every schematic, every recipe, every troubleshooting log belongs to everyone who arrives after us." — Signed: Archon_Zero & 14,200 members.',
    points: 20,
    theoryWeights: { A: 1, B: 1 },
    evidenceSummary: 'Shows thriving early community ideals, though later replies mention fatigue over hosting costs.',
  },
  {
    id: 'broken_avatar',
    name: 'Broken Avatar',
    locationId: 'member_gallery',
    position: [-27, 1.15, 0],
    eraTag: 'Profile Fragment · Member #409',
    shortDesc: 'A fractured holographic bust of Senior Historian Mira_V, locked out days before the shutdown.',
    historicalRecord:
      'Cached profile header: "Mira_V — 11,482 posts verified. Status: ACCOUNT SUSPENDED BY SYSTEM_ROOT. Last bio update: Do not let them wipe the local mirrors—"',
    points: 20,
    theoryWeights: { A: 1, B: 1 },
    evidenceSummary: 'Members began drifting away after sudden lockouts, yet the root suspension timestamp is anomalous.',
  },
  {
    id: 'archived_conversation',
    name: 'Archived Conversation',
    locationId: 'discussion_hall',
    position: [27, 1.15, 0],
    eraTag: 'Debate Log #884 · Year 2041',
    shortDesc: 'A crystalline data ribbon preserving the final heated exchange in the Discussion Hall.',
    historicalRecord:
      'User Kestrel: "Activity is down sixty percent since the new feeds arrived. Maybe it is time to sunset the boards gracefully." Moderator Sol: "No—someone is scrubbing the oldest sub-forums from the index without a vote!"',
    points: 20,
    theoryWeights: { A: 2, B: 1 },
    evidenceSummary: 'Documents genuine declining participation alongside early rumors of unauthorized thread pruning.',
  },
  {
    id: 'lost_moderator_log',
    name: 'Lost Moderator Log',
    locationId: 'moderator_room',
    position: [-18, 1.15, -26],
    eraTag: 'Audit File · Classified',
    shortDesc: 'An encrypted storage drive recovered from the blackened security rack.',
    historicalRecord:
      'AUDIT_TRACE 2042-11-04 03:14 UTC — Command PURGE_HISTORY_CASCADE executed via override key. 94.6% of historical database tables dropped in 19 seconds. Override origin: EXTERNAL_DIRECTIVE.',
    points: 20,
    theoryWeights: { A: 0, B: 3 },
    evidenceSummary: 'Irrefutable server-level proof of a rapid, deliberate wipe using an external override key.',
  },
  {
    id: 'final_community_post',
    name: 'Final Community Post',
    locationId: 'final_archive',
    position: [7.5, 1.15, -43],
    eraTag: 'Broadcast #FINAL · Year 2042',
    shortDesc: 'The last transmission saved inside the Final Archive buffer moments before total blackout.',
    historicalRecord:
      '"If anyone reads this in the future: we did not walk away. Our backups were overwritten mid-migration while the moderators tried to seal the core. Find the truth in the Archive."',
    points: 20,
    theoryWeights: { A: 0, B: 3 },
    evidenceSummary: 'Direct eyewitness testimony proving members were actively defending backups during the erasure.',
  },
];

export const INVESTIGATIONS: InvestigationDef[] = [
  {
    id: 'community_beginning',
    title: "Investigation 1: The Community's Beginning",
    locationId: 'forgotten_forum',
    position: [-7.5, 0, 22],
    summary: 'Examine founding terminal records to understand why Forum Kingdom was built.',
    evidence: [
      {
        id: 'ev_charter',
        title: 'Founding Charter v1.0',
        source: 'Forgotten Forum Terminal A',
        excerpt: 'Established as a non-commercial commons where technicians, teachers, and citizens archived practical knowledge.',
        locationId: 'forgotten_forum',
      },
      {
        id: 'ev_pledge',
        title: 'Member Preservation Pledge',
        source: 'Member Gallery Plaque',
        excerpt: 'Every thread was cross-indexed by volunteers so no answer would vanish behind broken links.',
        locationId: 'member_gallery',
      },
    ],
    conclusion:
      'Forum Kingdom began as a collaborative sanctuary dedicated to preserving shared knowledge for future generations.',
    points: 30,
  },
  {
    id: 'the_disagreement',
    title: 'Investigation 2: The Disagreement',
    locationId: 'discussion_hall',
    position: [20, 0, 7],
    summary: 'Cross-reference auditorium transcripts to trace the schism that divided the community.',
    evidence: [
      {
        id: 'ev_motion',
        title: 'Sunset Proposal Transcript',
        source: 'Discussion Hall Lectern',
        excerpt: 'Half the council argued the forum should enter read-only retirement; the other half demanded independent mirrors.',
        locationId: 'discussion_hall',
      },
      {
        id: 'ev_dissent',
        title: 'Moderator Dissent Memo',
        source: 'Auditorium Side Console',
        excerpt: 'Lead archivist Sol warned that an outside consortium was offering bounties to decommission public archives.',
        locationId: 'discussion_hall',
      },
    ],
    conclusion:
      'A fierce internal disagreement erupted between members favoring quiet retirement and archivists warning of external interference.',
    points: 30,
  },
  {
    id: 'the_disappearance',
    title: 'Investigation 3: The Disappearance',
    locationId: 'moderator_room',
    position: [-10, 0, -22],
    summary: 'Inspect damaged security logs to reconstruct what happened to the historical database.',
    evidence: [
      {
        id: 'ev_checksum',
        title: 'Checksum Mismatch Alert',
        source: 'Moderator Server Rack 04',
        excerpt: 'Thousands of threads vanished hours before the public shutdown notice was even drafted.',
        locationId: 'moderator_room',
      },
      {
        id: 'ev_override',
        title: 'Root Override Packet',
        source: 'Security Console B',
        excerpt: 'Manual purge scripts bypassed the two-moderator quorum using an unsigned root certificate.',
        locationId: 'moderator_room',
      },
    ],
    conclusion:
      'Critical historical records were deliberately erased prior to the community collapse—contradicting claims of simple abandonment.',
    points: 30,
  },
];

export const PUZZLES: PuzzleDef[] = [
  {
    id: 'missing_knowledge',
    title: 'Puzzle 1: Missing Knowledge',
    locationId: 'forgotten_forum',
    position: [7.5, 0, 22],
    prompt: 'Restore the corrupted founding inscription on the entry plinth.',
    points: 40,
  },
  {
    id: 'conflicting_records',
    title: 'Puzzle 2: Conflicting Records',
    locationId: 'discussion_hall',
    position: [20, 0, -7],
    prompt: 'Compare the official closure notice against the recovered database audit.',
    points: 40,
  },
  {
    id: 'encrypted_message',
    title: 'Puzzle 3: Encrypted Message',
    locationId: 'moderator_room',
    position: [-14, 0, -30],
    prompt: 'Decrypt the intercepted moderator override cipher.',
    points: 40,
  },
];

export const TIMELINE_EVENTS: TimelineEventDef[] = [
  {
    id: 'tl_established',
    order: 1,
    title: 'Forum Kingdom was established',
    timestamp: 'Phase I · 2003',
    detail: 'Founders launched the open community boards to preserve shared human knowledge.',
  },
  {
    id: 'tl_disagreement',
    order: 2,
    title: 'A major internal disagreement occurred',
    timestamp: 'Phase II · 2041',
    detail: 'Debate split the hall between winding down operations and defending public mirrors.',
  },
  {
    id: 'tl_disappeared',
    order: 3,
    title: 'Important historical records disappeared',
    timestamp: 'Phase III · Nov 2042',
    detail: 'Override commands purged 94.6% of archived threads before any community vote.',
  },
  {
    id: 'tl_collapsed',
    order: 4,
    title: 'The community collapsed',
    timestamp: 'Phase IV · Dec 2042',
    detail: 'With its memory hollowed out and moderators locked out, Forum Kingdom went dark.',
  },
];

/**
 * Walkable floor polygons/AABBs for the interconnected 5-location complex.
 * If the player's next (x, z) falls inside at least one walkable zone AND outside all obstacle boxes,
 * movement is allowed. This guarantees the player never falls off floors or walks through walls!
 */
export const WALKABLE_ZONES: CollisionBox[] = [
  // Location 1: Forgotten Forum (South entry concourse)
  { minX: -13.2, maxX: 13.2, minZ: 12.8, maxZ: 35.2, label: 'Forgotten Forum' },
  // Central Spine Corridor (connects Forgotten Forum -> Hub -> Final Archive)
  { minX: -4.2, maxX: 4.2, minZ: -33.0, maxZ: 14.0, label: 'Central Corridor' },
  // Central Plaza Junction (x: -12..12, z: -8..8)
  { minX: -11.5, maxX: 11.5, minZ: -8.5, maxZ: 8.5, label: 'Central Junction' },
  // West Wing Corridor -> Member Gallery
  { minX: -14.0, maxX: -10.5, minZ: -3.8, maxZ: 3.8, label: 'West Bridge' },
  // Location 2: Member Gallery
  { minX: -35.2, maxX: -12.8, minZ: -11.2, maxZ: 11.2, label: 'Member Gallery' },
  // East Wing Corridor -> Discussion Hall
  { minX: 10.5, maxX: 14.0, minZ: -3.8, maxZ: 3.8, label: 'East Bridge' },
  // Location 3: Discussion Hall
  { minX: 12.8, maxX: 35.2, minZ: -11.2, maxZ: 11.2, label: 'Discussion Hall' },
  // Corridor to Moderator Room (North-West)
  { minX: -8.5, maxX: -3.2, minZ: -25.5, maxZ: -18.5, label: 'Moderator Corridor' },
  // Location 4: Moderator Room
  { minX: -25.2, maxX: -6.8, minZ: -33.2, maxZ: -16.8, label: 'Moderator Room' },
  // Location 5: Final Archive Sanctum
  { minX: -13.2, maxX: 13.2, minZ: -57.2, maxZ: -32.2, label: 'Final Archive' },
];

export const OBSTACLE_BOXES: CollisionBox[] = [
  // Forgotten Forum central desk clusters
  { minX: -5.4, maxX: -2.6, minZ: 24.5, maxZ: 27.5, label: 'Terminal Desk W' },
  { minX: 2.6, maxX: 5.4, minZ: 24.5, maxZ: 27.5, label: 'Terminal Desk E' },
  // Relic 1 pedestal
  { minX: -1.1, maxX: 1.1, minZ: 17.9, maxZ: 20.1, label: 'Forgotten Thread Pedestal' },
  // Member Gallery central monument
  { minX: -24.5, maxX: -21.5, minZ: -1.5, maxZ: 1.5, label: 'Gallery Spire' },
  // Discussion Hall stage & benches
  { minX: 29.0, maxX: 33.5, minZ: -5.5, maxZ: 5.5, label: 'Debate Stage' },
  // Moderator Room server banks
  { minX: -23.5, maxX: -21.2, minZ: -29.5, maxZ: -21.0, label: 'Server Bank W' },
  { minX: -15.2, maxX: -12.8, minZ: -21.0, maxZ: -18.5, label: 'Security Pillar' },
  // Final Archive central core
  { minX: -2.2, maxX: 2.2, minZ: -47.2, maxZ: -42.8, label: 'Central Archive Core' },
];

export function detectLocationFromPosition(x: number, z: number): LocationId {
  if (z >= 12) return 'forgotten_forum';
  if (x <= -12 && z >= -13 && z <= 13) return 'member_gallery';
  if (x >= 12 && z >= -13 && z <= 13) return 'discussion_hall';
  if (x <= -5 && z <= -15 && z >= -35) return 'moderator_room';
  if (z <= -32) return 'final_archive';
  return 'forgotten_forum';
}
