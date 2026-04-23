# Data Reference

All CSVs live in `data/` and are loaded at runtime. Values are read as strings and parsed to numbers where expected.

## data/config.csv

- **Schema**: `key,value`
- **Meaning**: Global tunables and app configuration.
- **Example rows**:
  - `app_name,My Game`
  - `max_energy,100`
  - `energy_recharge_seconds,60`

## Validation rules

- When adding a new CSV, document its schema and constraints in this file.
- Use fail-fast validation in `loadData.ts` — missing required columns should throw on load, not fail silently at runtime.
- Column names should be lowercase_snake_case for consistency.
- String values that represent numbers should be parsed with `parseInt()` or `parseFloat()` at the usage site, with defaults for empty/invalid values.

## data/creatures.csv

- **Schema**: `id,name,rarity,size,color`
- **Meaning**: Creature type definitions for the fishing game.
- **Columns**:
  - `id`: unique identifier (lowercase_snake_case)
  - `name`: display name
  - `rarity`: `common`, `uncommon`, or `rare` (affects spawn weight: 3/2/1)
  - `size`: size multiplier relative to `creatureBaseSizePct` in gameConfig (float, 1.0 = base)
  - `color`: hex color for the full-color (non-silhouette) rendering
- **Example rows**:
  - `small_fish,Small Fish,common,1.0,#4A90D9`
  - `octopus,Octopus,rare,2.0,#E74C3C`

## scripts/gameConfig.ts

Not a CSV but a key data file. Contains all tunable game parameters as a TypeScript object. See inline comments for units and descriptions. Key parameter groups:
- Casting/diving/reeling timing and distances
- Creature spawning counts, speed ranges, spawn height bounds
- Bite probability, proximity distance, reaction window
- Sinker physics (rise/sink speed, damping, horizontal drift)

## CSV authoring guidelines

- Keep CSVs small and focused. Split into multiple files by concern (e.g., `items.csv`, `enemies.csv`, `levels.csv`) rather than one giant data file.
- Use meaningful IDs for cross-references (e.g., `item_id`, `enemy_id`).
- Document any cross-file relationships here.
