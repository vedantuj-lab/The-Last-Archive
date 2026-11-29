# THE LAST ARCHIVE

**Every Forgotten World Has a Story. Every Lost Memory Deserves to Be Found.**

A browser-based third-person 3D cyber-archaeology adventure game built with **React**, **TypeScript**, **Three.js**, **React Three Fiber**, **Drei**, **Tailwind CSS**, and **Vite**.

## Special Mechanism – The Memory Domino Protocol (OUT OF BOUNDS Hackathon)

**Chosen Challenge**: **PATH A – THE DOMINO PROTOCOL**  
**Special Mechanism Name**: **THE MEMORY DOMINO PROTOCOL**  
**Tagline**: *One Memory Restored. A Thousand Consequences Awakened.*

### Rationale & Core Concept
In *The Last Archive*, recovered digital relics are not isolated collectibles—they are interconnected memory nodes. Interacting with any of the 5 historical relics triggers **The Memory Domino Protocol**, requiring the player to make a strategic commitment decision:
- **PRESERVE MEMORY**: Re-integrates the historical fragment into the public index.
- **QUARANTINE MEMORY**: Isolates the corrupted data block inside security vaults.

### Deterministic 5-System Chain Reaction
Each decision triggers a deterministic, state-driven 5-system cascade:

1. **Relic & Inventory System**: Records decision (`preserved` vs `quarantined`), prevents duplicate collection, updates Relic Journal & Domino History log.
2. **Environment & Corruption System**: Recalculates `archiveStability` (0–100%) and `corruptionLevel` (0–100%). Dynamically updates environmental lighting, red corruption energy shards, and Memory Resonance status (`Stable` / `Unstable` / `Critical`).
3. **Access & Mission System**: Unlocks sector shortcuts & corridor passages, updates active mission objectives.
4. **Investigation & Evidence System**: Unlocks decision-specific evidence records, flags audit contradictions.
5. **Puzzle & Truth Engine System**: Unlocks decision-specific puzzle clues and dynamically shifts evidence weights for Theory A vs Theory B in the Truth Engine.

### Context-Dependent Outcomes
The consequences of committing a memory depend deterministically on current **Archive Stability**:
- **High Stability (>= 50%)**:
  - *PRESERVE*: +15 stability, -10 corruption, unlocks clean shortcuts and pristine historical clues.
  - *QUARANTINE*: +20 stability, locks corrupt sub-nodes, unlocks security audit logs.
- **Low Stability (< 50%)**:
  - *PRESERVE*: -15 stability, +15 corruption (power overload), alters corridor conditions, unlocks emergency override evidence.
  - *QUARANTINE*: +10 stability, -15 corruption (safely purges corrupted memory blocks), opens backup containment doors.

### Judge Demonstration Guide
1. **Start in Forgotten Forum**: Observe initial Archive Stability (60%) and Corruption Level (35%) in the HUD Memory Resonance status pill.
2. **Discover Forgotten Thread Relic**: Press `E` to inspect.
3. **Choose PRESERVE MEMORY or QUARANTINE MEMORY**: Observe the 5-system domino cascade toast summary.
4. **Observe Environment Shift**: Observe stability & corruption metrics update live in the HUD and sector lighting.
5. **Open Relic Journal (`J`) & Mission Tracker (`M`)**: Inspect recorded decision and unlocked shortcuts.
6. **Reach Truth Engine**: Observe how earlier preservation vs quarantine decisions shifted evidence weights for Theory A vs Theory B.
7. **Refresh Browser**: All domino state variables persist across refreshes via `localStorage`.

---

## Game Overview & Story

Set in 2098 after **The Great Erasure**, you play as **The Last Archivist**, exploring the abandoned digital ruins of **Forum Kingdom**:

1. **Explore** five interconnected 3D sectors: *Forgotten Forum*, *Member Gallery*, *Discussion Hall*, *Moderator Room*, and *Final Archive*.
2. **Discover** five 3D historical relics (*Forgotten Thread*, *Broken Avatar*, *Archived Conversation*, *Lost Moderator Log*, *Final Community Post*).
3. **Investigate** three forensic record chains across terminals.
4. **Solve** three interactive puzzles (*Missing Knowledge*, *Conflicting Records*, and the Caesar cipher *Encrypted Message*).
5. **Reconstruct** the four-phase Holographic Timeline.
6. **Decide** the mystery inside the deterministic **Truth Engine**.
7. **Restore** Forum Kingdom via a multi-stage 3D restoration sequence to unlock **Search Empire** on the Archive Map.

## Controls

- `W A S D` / Arrow Keys — Move (camera-relative)
- `Shift` — Run
- `Space` — Jump
- `Mouse Drag` — Orbit camera
- `Scroll Wheel` — Zoom camera
- `R` — Recenter camera
- `E` — Inspect / Interact with nearby relic or terminal
- `J` — Open Relic Journal
- `M` — Open Mission Tracker
- `Esc` — Pause / Close Modal

## 3D Asset Integration (`/public/assets`)

The asset pipeline (`src/game/Assets/AssetLoader.ts`) inspects and loads GLB models relative to `public/` at runtime, validates binary `glTF` headers, auto-scales and grounds meshes, and verifies skeleton bone compatibility before binding animations:

- `/assets/characters/character.glb`
- `/assets/animations/character-animations.glb`
- `/assets/environments/model.glb`
- `/assets/environments/model1.glb`
- `/assets/environments/model2.glb`

If any `.glb` file is absent or has an incompatible skeleton, the engine falls back gracefully to a multi-part articulated procedural Archivist rig and procedural cyber-archaeology landmarks without crashing.

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Disclosure & Attribution

- Built using React, Three.js, React Three Fiber, Drei, Lucide Icons, and Tailwind CSS.
- Procedural Web Audio synthesizer (`src/audio/AudioManager.ts`) generates all ambient soundscapes, footsteps, and foley effects locally in-browser.
- Significant code architecture and procedural 3D/audio implementation were developed with AI engineering assistance.
