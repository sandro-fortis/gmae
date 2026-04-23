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

## CSV authoring guidelines

- Keep CSVs small and focused. Split into multiple files by concern (e.g., `items.csv`, `enemies.csv`, `levels.csv`) rather than one giant data file.
- Use meaningful IDs for cross-references (e.g., `item_id`, `enemy_id`).
- Document any cross-file relationships here.
