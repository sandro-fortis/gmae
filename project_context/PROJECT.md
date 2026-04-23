# My Game

My AAA mobile game created by AI in only 5 minutes

## Core gameplay loop

A relaxing fishing + restaurant experience. The fishing session has five phases:

1. **Starting Phase** — Boat on water, sky and sun visible. Tap to cast.
2. **Casting → Diving** — Line flies out, camera follows the hook underwater.
3. **Fishing Phase** — Underwater scene with creature silhouettes swimming horizontally. Player holds screen to raise the sinker, releases to let it sink. Sinker drifts horizontally on its own. When the sinker gets close to a creature, a bite roll occurs. On a successful bite, the player has a brief reaction window to tap and secure the catch.
4. **Reeling In Phase** — Camera pans upward. Player drags horizontally to hook additional creatures on the way up (max 10 total). If max is reached, the reel speeds up.
5. **Results Phase** — Caught creatures shown with full-color graphics. Press "Great!" to store in inventory and return to the starting phase.

Creature types, rarities, sizes, and colors are defined in `data/creatures.csv`. All timing, distance, speed, and probability parameters are tunable in `scripts/gameConfig.ts`.

## Run locally

```bash
npm install
npm run dev
```

Open the Vite dev server URL (defaults to `http://localhost:5173`).

To test on mobile: Open the Network URL shown in the terminal (like `http://192.168.x.x:5173`) on a device connected to the same WiFi.

## Testing

- **Save/Load**: Inventory persists in localStorage under `fishing_inventory`.
- **Resetting for a clean test**: Clear site data (browser DevTools → Application → Storage → Clear) or use an incognito window.
- **Debug tools**: Click "Show Debug" button on the splash screen. Includes:
  - Data Editor: View and export CSV data as text
  - Clear Save: Reset local storage

## Sprites

- Sprite paths are theme-wrapped at runtime. Keep sprite assets under `data/sprites/themes/<theme>/...` where `<theme>` starts as `default`.
- Inside each theme, use category folders such as `ui`, `game`, `characters`, etc.
- **Always use `resolveSpritePath()`** for sprite image `src` attributes. Never hardcode full theme paths.
- **Call `resolveSpritePath()` at render time, never at module level.**
