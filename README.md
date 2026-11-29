# THE LAST ARCHIVE

**Every Forgotten World Has a Story. Every Lost Memory Deserves to Be Found.**

A browser-based third-person 3D cyber-archaeology adventure game built with **React**, **TypeScript**, **Three.js**, **React Three Fiber**, **Drei**, **Tailwind CSS**, and **Vite**.

## Story & Gameplay Loop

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
