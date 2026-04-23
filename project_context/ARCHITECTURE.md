# Architecture Map

This doc answers two practical questions:

1. Which runtime or file owns the thing I want to change?
2. What other systems does that change depend on?

If you are orienting from scratch, start with:

- `app/src/main.tsx`
- `app/src/App.tsx`
- `app/src/data/loadData.ts`

## Key files

- `app/index.html`: Vite entry HTML.
- `app/src/main.tsx`: React entry point.
- `app/src/App.tsx`: Main app shell, viewport management, debug toggle.
- `app/src/styles.css`: Tailwind base, theme variables, viewport CSS (app-shell/game-screen/app-screen).
- `app/src/data/loadData.ts`: CSV loading + validation.
- `app/src/ui/sprites.ts`: Theme-aware sprite path resolution.
- `app/src/debug/DebugPanel.tsx`: Debug panel UI.
- `app/src/debug/DataEditorOverlay.tsx`: Data editor overlay.
- `app/src/engine/types.ts`: Game types (phases, creatures, state).
- `app/src/engine/fishingEngine.ts`: Core fishing game logic (state machine, physics, spawning, collision).
- `app/src/components/FishingGame.tsx`: Main game component — renders all phases, handles input, runs game loop.
- `app/src/components/CreatureShape.tsx`: SVG creature shapes (silhouette + colored).
- `app/src/components/Inventory.tsx`: Inventory overlay with creature collection.
- `scripts/gameConfig.ts`: All tunable game parameters (speeds, timings, distances, probabilities).
- `data/config.csv`: Global tunables.
- `data/creatures.csv`: Creature type definitions (id, name, rarity, size, color).

## Data flow

- CSVs in `data/` are loaded at runtime via `loadData.ts` (Vite `publicDir` points to `../data`). See DATA.md for CSV schemas.
- Game state lives in React state (context/reducer pattern when complexity warrants it).
- Sprites use `resolveSpritePath()` for theme resolution at render time.

## Where to change things

| What you're changing | Start here |
|---|---|
| React UI / overlays | `app/src/App.tsx` + `app/src/components/*` |
| Game state + rules | `app/src/engine/*` (create files as needed) |
| Data loading + validation | `app/src/data/loadData.ts` |
| Tuning values | `data/config.csv`, `data/creatures.csv`, or `scripts/gameConfig.ts` |
| Fishing game logic | `app/src/engine/fishingEngine.ts` |
| Fishing game rendering | `app/src/components/FishingGame.tsx` |
| Sprite assets | `data/sprites/themes/default/...` |
| Theme switching | `app/src/ui/sprites.ts` (setTheme function) |
| Debug tools | `app/src/debug/*` |
| Build configuration | `vite.config.ts` |

## App shell render tree

- `app-shell`: outermost wrapper (`position: relative`, full viewport, `overflow: hidden`).
- `game-screen`: persistent content area (absolute, fills app-shell).
- Overlays mount as siblings to game-screen with higher z-index.

Viewport sizing uses CSS custom properties (`--app-height`, `--game-height`, `--game-width`) managed by the `useLayoutEffect` hook in `App.tsx`. This handles mobile URL bar show/hide, keyboard popup, orientation changes, and pinch zoom.
