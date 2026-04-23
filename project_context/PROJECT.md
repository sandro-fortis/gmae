# My Game

My AAA mobile game created by AI in only 5 minutes

## Core gameplay loop

(Describe the main player actions and feedback loops here as they emerge.)

## Run locally

```bash
npm install
npm run dev
```

Open the Vite dev server URL (defaults to `http://localhost:5173`).

To test on mobile: Open the Network URL shown in the terminal (like `http://192.168.x.x:5173`) on a device connected to the same WiFi.

## Testing

- **Save/Load**: (describe persistence approach when implemented)
- **Resetting for a clean test**: Clear site data (browser DevTools → Application → Storage → Clear) or use an incognito window.
- **Debug tools**: Click "Show Debug" button on the splash screen. Includes:
  - Data Editor: View and export CSV data as text
  - Clear Save: Reset local storage

## Sprites

- Sprite paths are theme-wrapped at runtime. Keep sprite assets under `data/sprites/themes/<theme>/...` where `<theme>` starts as `default`.
- Inside each theme, use category folders such as `ui`, `game`, `characters`, etc.
- **Always use `resolveSpritePath()`** for sprite image `src` attributes. Never hardcode full theme paths.
- **Call `resolveSpritePath()` at render time, never at module level.**
