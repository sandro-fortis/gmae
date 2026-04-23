# Game Prototype Bootstrap (Comprehensive Edition)

You are setting up a new game prototype project from scratch. This file contains every step — execute them all in order.

## What you're building

A mobile-portrait web game prototype using React + TypeScript + Vite + Tailwind. The architecture mirrors Mergemon's production setup, designed for rapid AI-assisted iteration:

- **Data-driven tuning:** Game parameters live in CSV files in `data/`, loaded at runtime. Changing a value and refreshing the browser is the primary iteration loop — no rebuild needed.
- **Living documentation:** Project docs in `project_context/` are the shared memory across sessions and across AI instances. They stay current as a byproduct of working, not as a separate chore. CLAUDE.md and AGENTS.md tell future sessions which docs to load and what rules to follow.
- **Fail-fast validation:** CSV loading validates schemas on startup. Bad data surfaces immediately, not as a mysterious runtime bug.
- **Asset pipeline:** Sprite system with theme support for rapid art iteration.
- **Dev tooling:** Built-in data editor overlay and debug panel for runtime inspection and tuning.
- **AI memory system:** Persistent memory for user preferences, feedback, project context, and references across sessions.

After completing these steps, the user should have a running dev server showing a splash screen with debug tools, and the project should be ready for feature work.

## Audience

The user may be non-technical (designer, producer, or leader exploring AI-assisted development). If something goes wrong during setup, explain what happened and what to do in plain language — no jargon. For example, say "the tool that runs JavaScript isn't installed yet" instead of "Node.js is not in your PATH."

---

## Step 0: Environment check

Before scaffolding, verify the user's machine has the required tools. Check each one and install anything missing. Report what you find before proceeding.

### Node.js 18+

**Check:**
```bash
node --version
```

**If missing or below v18:**
- **macOS**: Install via Homebrew: `brew install node`
- **Windows**: Download installer from [nodejs.org](https://nodejs.org) (LTS version recommended)

npm comes bundled with Node.

### Git

**Check:**
```bash
git --version
```

**If missing:**
- **macOS**: `brew install git` or `xcode-select --install`
- **Windows**: Download from [git-scm.com](https://git-scm.com/download/win)

**Git identity check:**
```bash
git config user.name
git config user.email
```

If either returns empty, ask the user for their name and email and set them:
```bash
git config --global user.name "Their Name"
git config --global user.email "their@email.com"
```

### Editor (optional but recommended)

**VS Code:**
```bash
code --version
```

If missing, mention they can install it from [code.visualstudio.com](https://code.visualstudio.com) but it's not blocking — any editor works.

Once all checks pass, proceed.

---

## Step 1: Ask for project info

Ask the user:
1. **Project name** — display name for the game (e.g., "Dragon Merge", "Puzzle Quest")
2. **One-line description** — what the game is in one sentence
3. **Project directory name** — lowercase-kebab-case folder name (suggest based on project name)

Use these throughout. If the user already provided them in their message, proceed.

---

## Step 2: Create project directory

```bash
mkdir PROJECT_DIR_NAME
cd PROJECT_DIR_NAME
```

Replace `PROJECT_DIR_NAME` with the user's chosen directory name.

---

## Step 3: Create directory structure

**Windows (PowerShell/CMD) or macOS/Linux (bash):**

```bash
mkdir -p app/src/components
mkdir -p app/src/data
mkdir -p app/src/debug
mkdir -p app/src/engine
mkdir -p app/src/ui
mkdir -p data/sprites/themes/default/ui
mkdir -p data/sprites/themes/default/game
mkdir -p project_context/ui-ux
mkdir -p project_context/events
mkdir -p project_plans/active
mkdir -p project_plans/backlog
mkdir -p project_plans/archive
mkdir -p scripts
mkdir -p .claude/skills/version-bump
```

**Windows note:** If using CMD instead of PowerShell, use individual `mkdir` commands or create via File Explorer.

---

## Step 4: Create package.json and install dependencies

Create `package.json`:

```json
{
  "name": "PROJECT_SLUG",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite --host --port 5173 --clearScreen false",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.1",
    "autoprefixer": "^10.4.20",
    "postcss": "^8.4.41",
    "tailwindcss": "^3.4.10",
    "typescript": "^5.5.4",
    "vite": "^5.4.2"
  }
}
```

Replace `PROJECT_SLUG` with the project directory name (lowercase-kebab-case).

Run:
```bash
npm install
```

This will take 1-2 minutes. Dependencies will be installed in `node_modules/`.

---

## Step 5: Build tool configuration

### vite.config.ts

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  root: "app",
  plugins: [react()],
  publicDir: "../data",
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./app/src", import.meta.url)),
    },
  },
  build: {
    outDir: "../dist",
    emptyOutDir: true,
  },
  define: {
    "import.meta.env.VITE_BUILD_VERSION": JSON.stringify(
      process.env.npm_package_version || "0.1.0"
    ),
  },
});
```

**Key detail:** `publicDir: "../data"` means everything in `data/` is served at the root URL. A file at `data/config.csv` is fetched as `/config.csv`. This is what makes the data-driven architecture work.

### tailwind.config.js

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./app/**/*.{ts,tsx,html}"],
  theme: {
    extend: {},
  },
  plugins: [],
};
```

### postcss.config.cjs

```js
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

### tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./app/src/*"]
    }
  },
  "include": ["app/src"]
}
```

---

## Step 6: App shell

### app/index.html

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover, user-scalable=no" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="mobile-web-app-capable" content="yes" />
  <title>PROJECT_NAME</title>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>
```

Replace `PROJECT_NAME` with the actual project name.

### app/src/main.tsx

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

### app/src/App.tsx

```tsx
import { useState, useEffect, useLayoutEffect } from "react";
import { loadConfig } from "./data/loadData";
import DebugPanel from "./debug/DebugPanel";

export default function App() {
  const [config, setConfig] = useState<Map<string, string>>(new Map());
  const [showDebug, setShowDebug] = useState(false);

  useEffect(() => {
    loadConfig().then(setConfig).catch(console.error);
  }, []);

  // ── Viewport management ──────────────────────────────────
  // Keeps --app-height, --game-height, --game-width in sync with the
  // real visible area. Handles mobile URL bar show/hide, keyboard popup,
  // orientation changes, and pinch zoom — all the things that make
  // mobile viewport sizing unreliable with pure CSS.
  useLayoutEffect(() => {
    const root = document.documentElement;
    let rafId = 0;
    const update = () => {
      const vv = window.visualViewport;
      const w = vv?.width ?? window.innerWidth;
      const h = vv?.height ?? window.innerHeight;
      const maxW = parseFloat(getComputedStyle(root).getPropertyValue("--app-max-width")) || 400;
      const maxH = parseFloat(getComputedStyle(root).getPropertyValue("--app-max-height")) || 800;
      root.style.setProperty("--app-height", `${Math.round(h)}px`);
      root.style.setProperty("--game-width", `${Math.round(Math.min(w, maxW))}px`);
      root.style.setProperty("--game-height", `${Math.min(Math.round(h), maxH)}px`);
    };
    const schedule = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => { rafId = 0; update(); });
    };
    update();
    window.addEventListener("resize", schedule);
    window.addEventListener("orientationchange", schedule);
    window.visualViewport?.addEventListener("resize", schedule);
    window.visualViewport?.addEventListener("scroll", schedule);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("orientationchange", schedule);
      window.visualViewport?.removeEventListener("resize", schedule);
      window.visualViewport?.removeEventListener("scroll", schedule);
    };
  }, []);

  return (
    <div className="app-shell relative mx-auto flex w-full flex-col overflow-hidden">
      <div className="game-screen flex flex-col items-center justify-center gap-6">
        {/* Replace with your logo: drop an image in data/sprites/themes/default/ui/logo.png */}
        <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
          <span className="text-white text-4xl font-bold">?</span>
        </div>
        <h1 className="text-2xl font-bold ink-strong">
          {config.get("app_name") || "Loading..."}
        </h1>
        <p className="text-sm ink-soft">
          v{import.meta.env.VITE_BUILD_VERSION || "0.1.0"}
        </p>
        <button className="ui-cta mt-4">Start</button>
        
        {/* Debug toggle */}
        <button 
          className="ui-button mt-8 text-xs"
          onClick={() => setShowDebug(!showDebug)}
        >
          {showDebug ? "Hide" : "Show"} Debug
        </button>
      </div>

      {showDebug && <DebugPanel onClose={() => setShowDebug(false)} />}
    </div>
  );
}
```

### app/src/styles.css

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

/* ── Theme tokens ──────────────────────────────────────── */

:root {
  --app-height: 100dvh;
  --app-max-width: 400px;
  --app-max-height: 800px;
  --safe-top: env(safe-area-inset-top, 0px);
  --safe-bottom: env(safe-area-inset-bottom, 0px);
}

html {
  /* Light theme — duplicate this block with [data-theme="dark"] to add a dark mode */
  --bg: linear-gradient(170deg, #f8f6f0 0%, #eee8d5 100%);
  --panel: rgba(255, 255, 255, 0.92);
  --text: #1a1a2e;
  --text-muted: #6b7280;
  --border: rgba(0, 0, 0, 0.1);
  --accent: #4f46e5;
  --ink-strong: var(--text);
  --ink-soft: var(--text-muted);
  --ink-inverse: #ffffff;
  --surface-strong: var(--panel);
}

/* ── Base reset ────────────────────────────────────────── */

* { box-sizing: border-box; }

html, body {
  height: 100%;
  overflow: hidden;
  overscroll-behavior: none;
  -webkit-user-select: none;
  user-select: none;
  -webkit-touch-callout: none;
  -webkit-tap-highlight-color: transparent;
  touch-action: none;
}

body {
  font-family: system-ui, -apple-system, sans-serif;
  background: #000;
  color: var(--text);
  height: var(--app-height, 100vh);
  min-height: var(--app-height, 100vh);
  position: fixed;
  width: 100%;
  margin: 0;
}

/* ── App viewport ──────────────────────────────────────── */
/* app-shell: the phone-shaped frame. Capped at max-width/max-height,
   centered on desktop. Fills the screen on mobile. Black body
   background shows around the frame on desktop like a phone bezel. */

.app-shell {
  max-width: var(--app-max-width, 400px);
  height: var(--game-height, var(--app-height, 100vh));
  min-height: var(--game-height, var(--app-height, 100vh));
  background: var(--bg);
  padding-top: calc(0.375rem + var(--safe-top));
  padding-bottom: calc(0.375rem + var(--safe-bottom));
  padding-left: calc(0.5rem + var(--safe-left, 0px));
  padding-right: calc(0.5rem + var(--safe-right, 0px));
  margin-top: max(0px, calc((var(--app-height, 100vh) - var(--game-height, 100vh)) / 2));
  margin-bottom: max(0px, calc((var(--app-height, 100vh) - var(--game-height, 100vh)) / 2));
  box-shadow: 0 0 40px rgba(255, 255, 255, 0.06);
}

/* game-screen: fills the app-shell, use as the content container */
.game-screen {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

/* app-screen: fixed full-viewport layer for overlays and effects */
.app-screen {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: var(--app-height, 100vh);
}

/* ── Semantic text ─────────────────────────────────────── */

.ink-strong { color: var(--ink-strong); }
.ink-soft { color: var(--ink-soft); }
.ink-inverse { color: var(--ink-inverse); }

/* ── Button hierarchy ──────────────────────────────────── */

.ui-cta {
  background: linear-gradient(180deg, var(--accent), color-mix(in srgb, var(--accent), black 20%));
  color: white;
  border: 1px solid color-mix(in srgb, var(--accent), transparent 50%);
  border-radius: 8px;
  padding: 10px 24px;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  cursor: pointer;
  transition: filter 0.15s;
}
.ui-cta:active { filter: brightness(0.9); }

.ui-button {
  background: var(--panel);
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: filter 0.15s;
}
.ui-button:active { filter: brightness(0.95); }

.ui-disabled {
  opacity: 0.5;
  pointer-events: none;
}

/* ── Panel ─────────────────────────────────────────────── */

.ui-panel {
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 16px;
}
```

---

## Step 7: Data layer

### app/src/data/loadData.ts

```ts
/**
 * Generic CSV loader with header validation.
 *
 * Files in data/ are served at root by Vite (publicDir = "../data"),
 * so data/config.csv is fetched as /config.csv.
 */

export interface CsvRow {
  [column: string]: string;
}

export async function loadCsv(
  path: string,
  requiredColumns?: string[]
): Promise<CsvRow[]> {
  const res = await fetch(`/${path}`);
  if (!res.ok) throw new Error(`Failed to load ${path}: ${res.status}`);
  const text = await res.text();
  const lines = text.trim().split("\n");
  if (lines.length === 0) throw new Error(`${path} is empty`);

  const header = lines[0].split(",").map((h) => h.trim());

  // Fail-fast: validate required columns
  if (requiredColumns) {
    for (const col of requiredColumns) {
      if (!header.includes(col)) {
        throw new Error(`${path}: missing required column "${col}"`);
      }
    }
  }

  return lines.slice(1).map((line) => {
    const values = line.split(",");
    const row: CsvRow = {};
    header.forEach((col, i) => {
      row[col] = values[i]?.trim() ?? "";
    });
    return row;
  });
}

export async function loadConfig(): Promise<Map<string, string>> {
  const rows = await loadCsv("config.csv", ["key", "value"]);
  return new Map(rows.map((r) => [r.key, r.value]));
}
```

### data/config.csv

```csv
key,value
app_name,PROJECT_NAME
```

Replace `PROJECT_NAME` with the actual project name.

---

## Step 8: Sprite system

### app/src/ui/sprites.ts

```ts
/**
 * Theme-aware sprite path resolution.
 * 
 * Usage: resolveSpritePath("/sprites/ui/icon.png")
 * Returns: "/sprites/themes/default/ui/icon.png" (or current theme)
 */

let currentTheme = "default";

export function setTheme(theme: string) {
  currentTheme = theme;
}

export function getTheme(): string {
  return currentTheme;
}

export function resolveSpritePath(path: string): string {
  // If already a full theme path, return as-is
  if (path.includes("/themes/")) return path;
  
  // Convert /sprites/category/file.png -> /sprites/themes/THEME/category/file.png
  if (path.startsWith("/sprites/")) {
    const rest = path.replace("/sprites/", "");
    return `/sprites/themes/${currentTheme}/${rest}`;
  }
  
  return path;
}
```

**Note:** Sprite directories were created in Step 3. Tell the user they can add images to `data/sprites/themes/default/` organized by category.

---

## Step 9: Debug tools

### app/src/debug/DebugPanel.tsx

```tsx
import { useState } from "react";
import DataEditorOverlay from "./DataEditorOverlay";

interface DebugPanelProps {
  onClose: () => void;
}

export default function DebugPanel({ onClose }: DebugPanelProps) {
  const [showDataEditor, setShowDataEditor] = useState(false);

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />
      <div className="fixed bottom-4 right-4 ui-panel z-50 w-64 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold ink-strong">Debug Panel</h3>
          <button className="ui-button text-xs" onClick={onClose}>×</button>
        </div>
        
        <div className="space-y-2">
          <button 
            className="ui-button w-full text-left text-sm"
            onClick={() => setShowDataEditor(true)}
          >
            📊 Data Editor
          </button>
          
          <button 
            className="ui-button w-full text-left text-sm"
            onClick={() => {
              localStorage.clear();
              window.location.reload();
            }}
          >
            🗑️ Clear Save
          </button>
          
          <div className="pt-2 border-t border-gray-200">
            <p className="text-xs ink-soft">
              Build: v{import.meta.env.VITE_BUILD_VERSION || "0.1.0"}
            </p>
          </div>
        </div>
      </div>

      {showDataEditor && (
        <DataEditorOverlay onClose={() => setShowDataEditor(false)} />
      )}
    </>
  );
}
```

### app/src/debug/DataEditorOverlay.tsx

```tsx
import { useState, useEffect } from "react";
import { loadCsv, CsvRow } from "../data/loadData";

interface DataEditorOverlayProps {
  onClose: () => void;
}

export default function DataEditorOverlay({ onClose }: DataEditorOverlayProps) {
  const [selectedFile, setSelectedFile] = useState("config.csv");
  const [data, setData] = useState<CsvRow[]>([]);
  const [columns, setColumns] = useState<string[]>([]);

  useEffect(() => {
    loadCsv(selectedFile)
      .then((rows) => {
        setData(rows);
        if (rows.length > 0) {
          setColumns(Object.keys(rows[0]));
        }
      })
      .catch(console.error);
  }, [selectedFile]);

  const copyAsCsv = () => {
    const header = columns.join(",");
    const rows = data.map((row) => columns.map((col) => row[col] || "").join(","));
    const csv = [header, ...rows].join("\n");
    navigator.clipboard.writeText(csv);
    alert("Copied CSV to clipboard!");
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
      <div className="ui-panel max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold ink-strong">Data Editor</h2>
          <button className="ui-button" onClick={onClose}>Close</button>
        </div>

        <div className="mb-4">
          <label className="text-sm ink-soft mb-2 block">Select CSV file:</label>
          <select 
            className="ui-button w-full"
            value={selectedFile}
            onChange={(e) => setSelectedFile(e.target.value)}
          >
            <option value="config.csv">config.csv</option>
            {/* Add more CSV files as they're created */}
          </select>
        </div>

        <div className="flex-1 overflow-auto mb-4">
          <table className="w-full text-xs">
            <thead className="bg-gray-100 sticky top-0">
              <tr>
                {columns.map((col) => (
                  <th key={col} className="px-2 py-1 text-left font-semibold ink-strong border-b">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => (
                <tr key={i} className="border-b hover:bg-gray-50">
                  {columns.map((col) => (
                    <td key={col} className="px-2 py-1 ink-soft">
                      {row[col]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex gap-2">
          <button className="ui-button" onClick={copyAsCsv}>
            📋 Copy CSV
          </button>
          <p className="text-xs ink-soft flex items-center">
            Read-only for now. Copy CSV, edit externally, then paste into your CSV file.
          </p>
        </div>
      </div>
    </div>
  );
}
```

---

## Step 10: Project documentation

### CLAUDE.md (project root)

```markdown
# Claude Code Instructions

Read these baseline docs at session start:

- @project_context/PROJECT.md
- @project_context/ARCHITECTURE.md
- @project_context/DATA.md
- @project_context/WORKING_MODEL.md
- @project_context/ui-ux/UI_STANDARDS.md

Read specialist docs only when working on those areas:

- `project_context/DESIGN.md` -- game mechanics, design principles
- `project_context/VISION.md` -- product vision, audience
- `project_context/ROADMAP.md` -- strategic direction, workstreams
- `project_context/ui-ux/UX.md` -- UX principles, flow guidance
- `project_context/events/ANALYTICS.md` -- telemetry events

## Execution style

- Complete all steps without stopping for confirmation unless blocked or about to take risky action.
- State assumptions before implementing non-trivial work.

## Key rules

- Follow commit conventions and doc update rules in WORKING_MODEL.md.
- Prefer data-driven changes in `data/*.csv` over hard-coded tuning.
- Keep changes localized; avoid refactors unless required.
- React + TypeScript + Vite + Tailwind stack (`app/` directory).
- **UI consistency:** Check `UI_STANDARDS.md` and `styles.css` for existing patterns before building new UI. Use established classes (`ui-cta`, `ui-button`, `ui-panel`, `ink-strong`, `ink-soft`, etc.) when they fit. When a new pattern is genuinely needed, add it as a reusable CSS class in `styles.css` with CSS variables for tunables. Then document it in `UI_STANDARDS.md`.
- **Sprites:** Always use `resolveSpritePath()` for image src attributes. Call at render time, not module level.
- **Debugging:** Prefer fail-fast errors over silent fallbacks.

### Sources of truth

- PROJECT.md: what the repo is + how to run it.
- ARCHITECTURE.md: code structure + data flow.
- DATA.md: CSV schemas + invariants (required columns, constraints).
- DESIGN.md: game mechanics, design principles, decision log.
- VISION.md: product vision, audience, theme direction (if created).
- ROADMAP.md: strategic direction, active workstreams, decisions (if created).
- `project_plans/active/`: feature plans for work in progress or upcoming.
- `project_plans/backlog/`: deferred or incomplete work.
- `project_plans/archive/`: completed or no-longer-relevant plans.

### Conflict handling

- DATA.md is strict: CSV schemas + invariants must be respected. If a request implies a schema change, update DATA.md and code together. If chat request conflicts with DATA/schema invariants: stop and propose the minimal schema + code updates needed (fail-fast).
- DESIGN.md is directional intent + current design stance. It should not block implementation. If we're actively experimenting, the latest chat messages override DESIGN.md until we "commit" the direction.
- PROJECT.md and ARCHITECTURE.md describe current behavior. Update them when behavior changes (required when the change is user-facing or structural).
- If chat request conflicts with PROJECT/ARCH/DESIGN: call it out briefly, then proceed with the chat request as the active spec.

## Doc update rules

When code changes land, update docs based on what changed:

| What changed | Update |
|---|---|
| CSV schema (new column, new file, changed constraints) | DATA.md (required) |
| New game behavior or rule change | PROJECT.md core gameplay loop |
| New file, moved file, changed file responsibility | ARCHITECTURE.md key files list |
| Design decision or direction change | DESIGN.md |
| Design principle or rationale that emerges from discussion | DESIGN.md (Design Principles section) |
| New button/panel pattern or visual consistency rule | ui-ux/UI_STANDARDS.md |
| Major feature plan (new system, architectural change) | `project_plans/active/*.md` (create or update) |
| Feature partially ships with remaining work deferred | `project_plans/archive/` (full plan) + `project_plans/backlog/` (remaining work doc) |
| Plan explicitly deferred or on hold | Move from `active/` to `backlog/` |
| Strategic/architectural decision or workstream status change | ROADMAP.md (if it exists) |

If a change doesn't affect any of these, no doc update is needed.

## Commit conventions

**Never commit or push without explicit approval.** When a task reaches a natural completion point, suggest committing and briefly note what would be included -- but wait for the user to confirm before running any git commands.

**Only commit files from this session.** Multiple AI instances and the user may be editing files concurrently. Only stage files that were created or modified during the current session. Do not stage unrelated modified or untracked files -- other instances will commit their own work with proper messages.

When asked to commit:

1. Stage only the files relevant to the change (not `git add -A`).
2. Write a commit message that captures **what** changed and **why**:
   - First line: imperative summary, under 70 characters.
   - Body: 1-3 sentences of context -- what motivated the change, what approach was taken, and any non-obvious decisions.
3. If doc updates are needed per the table above, include them in the same commit.
4. Do not commit files that contain secrets (.env, credentials, API keys).
5. Do not include a Co-Authored-By line in commit messages.

Example:

\`\`\`
Add debug panel with data editor overlay

Provides runtime CSV inspection and copy-to-clipboard export for
rapid data tuning. Read-only for now -- edit flow happens externally.
\`\`\`

## Git workflow

Simple branch model for prototyping:

| Branch | Purpose |
|---|---|
| `main` | Stable working version |
| Feature branches | Active work (e.g., `feature/inventory`, `fix/sprite-loading`) |

Day-to-day rules:

- **Commit to whatever branch is currently checked out.** Do not switch branches before committing. Run `git branch` if unsure.
- Before starting work, pull latest from main: `git pull origin main`
- Push feature branches freely: `git push origin BRANCH_NAME`
- Merge to main when feature is stable (user decides when)

Never:

- Force-push to `main`.
- Commit `node_modules/`, `.env`, or credential files.

## File sync rule

CLAUDE.md and AGENTS.md share identical content except for the title and baseline doc reference syntax (`@` prefix in CLAUDE.md, backtick paths in AGENTS.md). When updating either file, apply the same change to both.
```

### AGENTS.md (project root)

Same content as CLAUDE.md with these differences:
- Title: `# AI Agent Instructions`
- Baseline doc references use backtick paths:
  - `project_context/PROJECT.md` instead of `@project_context/PROJECT.md`

### project_context/PROJECT.md

```markdown
# PROJECT_NAME

PROJECT_DESCRIPTION

## Core gameplay loop

(Describe the main player actions and feedback loops here as they emerge.)

## Run locally

\`\`\`bash
npm install
npm run dev
\`\`\`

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
```

### project_context/ARCHITECTURE.md

```markdown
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
- `data/config.csv`: Global tunables.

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
| Tuning values | `data/config.csv` or new CSV files (document in DATA.md) |
| Sprite assets | `data/sprites/themes/default/...` |
| Theme switching | `app/src/ui/sprites.ts` (setTheme function) |
| Debug tools | `app/src/debug/*` |
| Build configuration | `vite.config.ts` |

## App shell render tree

- `app-shell`: outermost wrapper (`position: relative`, full viewport, `overflow: hidden`).
- `game-screen`: persistent content area (absolute, fills app-shell).
- Overlays mount as siblings to game-screen with higher z-index.

Viewport sizing uses CSS custom properties (`--app-height`, `--game-height`, `--game-width`) managed by the `useLayoutEffect` hook in `App.tsx`. This handles mobile URL bar show/hide, keyboard popup, orientation changes, and pinch zoom.
```

### project_context/DATA.md

```markdown
# Data Reference

All CSVs live in `data/` and are loaded at runtime. Values are read as strings and parsed to numbers where expected.

## data/config.csv

- **Schema**: `key,value`
- **Meaning**: Global tunables and app configuration.
- **Example rows**:
  - `app_name,PROJECT_NAME`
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
```

### project_context/WORKING_MODEL.md

```markdown
# Working Model

## AI Collaboration Principles

This document describes collaboration principles for working with AI coding assistants on this project.

## Sources of truth

| Doc | What it covers |
|-----|----------------|
| PROJECT.md | What the repo is, how to run it, core gameplay |
| ARCHITECTURE.md | Code structure, data flow, where to change things |
| DATA.md | CSV schemas, column types, validation rules |
| DESIGN.md | Game mechanics, design principles, decision log |
| VISION.md | Product vision, audience, theme direction |
| ROADMAP.md | Strategic direction, active workstreams, decisions |
| ui-ux/UI_STANDARDS.md | Button/panel/interaction patterns |
| ui-ux/UX.md | UX principles, player-facing flow guidance |

Feature plans live in `project_plans/active/` (move to `archive/` when shipped, to `backlog/` when deferred).

## How to treat docs vs active iteration

These docs are a shared baseline snapshot, not a gate.

- **DATA.md is strict.** CSV schemas and invariants must be respected. If a change implies a schema change, update DATA.md and code together.
- **DESIGN.md is directional.** It should not block implementation. If we're actively experimenting, the latest chat messages override DESIGN.md until we commit the direction.
- **PROJECT.md and ARCHITECTURE.md describe current behavior.** Update them when behavior changes.

Conflict handling:

- If a chat request conflicts with PROJECT/ARCH/DESIGN: call it out briefly, then proceed with the chat request.
- If a chat request conflicts with DATA/schema invariants: stop and propose the minimal schema + code updates needed.

## Doc update rules

When code changes land, update docs based on what changed:

| What changed | Update |
|---|---|
| CSV schema (new column, new file, changed constraints) | DATA.md (required) |
| New game behavior or rule change | PROJECT.md |
| New file, moved file, changed file responsibility | ARCHITECTURE.md |
| Design decision or direction change | DESIGN.md |
| Design principle or rationale emerges from discussion | DESIGN.md (Design Principles section) |
| New button/panel pattern or visual rule | ui-ux/UI_STANDARDS.md |
| UX flow or interaction pattern change | ui-ux/UX.md |
| Major feature plan | `project_plans/active/*.md` |
| Feature ships | Move plan to `archive/`, update PROJECT/ARCH/DESIGN as needed |
| Feature partially ships with remaining work deferred | `archive/` (full plan) + `backlog/` (remaining work doc) |
| Plan deferred or on hold | Move from `active/` to `backlog/` |
| Strategic/architectural decision | ROADMAP.md (if it exists) |

If a change doesn't affect any of these, no doc update is needed.

## Feature plans

When brainstorming or planning a major feature, create a plan doc in `project_plans/active/`. Plans are living documents. Once shipped, move to `project_plans/archive/` and migrate stable parts into the appropriate `project_context/` docs.

Plan template:

\`\`\`markdown
# Feature Name

Status: Active / Deferred / Shipped / Abandoned
Last updated: YYYY-MM-DD

## Problem
What's broken, missing, or limiting today. Ground it in evidence
(playtest data, observed gaps, scaling limits), not just vibes.

## Why This, Why Now
What we believe this will change and why it's worth doing now
instead of later or instead of something else.

## Design
How it works from the player perspective.

## Implementation
Technical approach, architecture, data model, phased rollout.

## Success Criteria
How we'll evaluate whether this was worth doing.

## Open Questions
Unresolved product or technical questions.
\`\`\`

**Stub data in plans:** Feature plans that introduce new CSVs must include stub CSV data (realistic example rows) inline. Seeing concrete data catches schema problems that abstract column tables miss.

## Commit conventions

**Never commit or push without explicit approval.** When a task reaches a natural completion point, suggest committing and note what would be included — but wait for confirmation.

**Only commit files from this session.** Multiple people or AI instances may be editing concurrently. Only stage files that were created or modified during the current session.

When committing:

1. Stage only files relevant to the change (not `git add -A`).
2. First line: imperative summary, under 70 characters.
3. Body: 1-3 sentences of context (what motivated the change, any non-obvious decisions).
4. Include doc updates in the same commit when needed per the table above.
5. Do not commit secrets (.env, credentials, API keys).

Example:

\`\`\`
Add inventory system with CSV-driven items

Items load from items.csv with id/name/rarity/sprite. Inventory
state lives in React context. UI shows grid with theme-aware sprites.
\`\`\`

## Git workflow

Simple branch model for prototyping:

| Branch | Purpose |
|---|---|
| `main` | Stable working version |
| Feature branches | Active work (e.g., `feature/inventory`, `fix/sprite-loading`) |

Rules:

- Commit to whatever branch is currently checked out. Do not switch branches before committing.
- Before starting work, pull latest: `git pull origin main`
- Push feature branches freely: `git push origin BRANCH_NAME`
- Merge to main when feature is stable (user decides when).
- Run `npm run build` before merging to main to verify the build works.

Never:

- Force-push to `main`.
- Commit `node_modules/`, `.env`, or credential files.

## Debugging rule

When debugging, avoid guessing.

- Prefer fail-fast errors and explicit logging over silent fallbacks.
- When context is missing, read the relevant file(s) before making assumptions.
```

### project_context/ui-ux/UI_STANDARDS.md

```markdown
# UI Standards

Codified visual and interaction patterns for consistent UI. `app/src/styles.css` is the source of truth for implementation.

## Core Rule

Prefer existing utility classes and patterns before inventing a one-off treatment.

If a new pattern is genuinely needed, add it as a reusable CSS class in `styles.css` and document it here.

## Button Hierarchy

| Class | Use | Examples |
|-------|-----|----------|
| `ui-cta` | Primary positive actions that advance the current flow | Start, Continue, Confirm, Buy |
| `ui-button` | Secondary actions and navigation | Close, Back, Info, Settings |
| `ui-disabled` | Visually disabled non-interactive state | Locked features, unavailable actions |

Rules:

- Use `ui-cta` for forward momentum, not every clickable thing.
- Pair `ui-disabled` with actual non-interactivity (`disabled` attribute or click guard).
- Buttons should have a minimum touch target of ~44px for mobile usability.

## Panel Styles

| Class | Use |
|-------|-----|
| `ui-panel` | Solid themed panels, dialogs, detail cards, overlays |

Panels support stacking via z-index. Overlay panels should include a backdrop (see Debug Panel for example).

## Text

| Context | Class |
|---------|-------|
| Primary text | `ink-strong` |
| Secondary / muted text | `ink-soft` |
| Text on dark / image backgrounds | `ink-inverse` |

Rules:

- Use semantic text classes instead of hardcoded colors so theme changes propagate.
- Font sizes should use Tailwind's scale (`text-xs`, `text-sm`, `text-base`, etc.).

## Viewport Classes

| Class | Use |
|-------|-----|
| `app-shell` | Phone-shaped frame, max-width capped, centered on desktop |
| `game-screen` | Content area filling app-shell (position: absolute, inset: 0) |
| `app-screen` | Full-viewport fixed layer for overlays and effects |

These classes are defined in `styles.css` and handle mobile viewport quirks (URL bar, safe areas, orientation changes).

## Touch and Pointer Rules

- Target touch areas should be at least ~44px for comfortable mobile interaction.
- Decorative elements should use `pointer-events-none`.
- Rapid taps on spend/claim buttons must not create duplicate actions (debounce or disable during processing).
- Draggable elements should provide visual feedback (transform, opacity change, etc.).

## Adding New Patterns

When a new UI pattern is needed:

1. Add the reusable class to `styles.css` with CSS variables for tunables (colors, sizes, etc.).
2. Document it in this file with its intended use case and examples.
3. Update any components that could benefit from the new pattern.
```

### project_context/DESIGN.md

```markdown
# Design

## North Star

(What is this game trying to prove? What feelings should the player have?)

## Design Principles

(Add principles here as they emerge from design discussions. Each should capture a recurring "why" that guided multiple decisions.)

Example format:

### Principle Name

**Statement**: Brief principle statement.

**Rationale**: Why this matters. What problem does it solve?

**Examples**: Concrete decisions that followed this principle.

## Core Loop

(Describe the core gameplay loop here as it's built.)

## Decision Log

| Date | Decision | Rationale |
|------|----------|-----------|
| YYYY-MM-DD | (First decision will go here) | (Why it was made) |
```

---

## Step 11: AI Memory System

### Create memory directory

The directory structure was already created in Step 3. Now create the memory files:

### .claude/projects/PROJECT_SLUG/memory/MEMORY.md

```markdown
# Project Memory Index

This index tracks memory files for AI sessions. Each entry is one line, ~150 characters max.

Memory types: `user`, `feedback`, `project`, `reference`

See WORKING_MODEL.md for memory system usage.

## User Memories

(Entries will be added here as you learn about the user)

## Feedback Memories

(Entries will be added here when the user provides guidance)

## Project Memories

- [Bootstrap Context](project_bootstrap.md) — Initial project setup details

## Reference Memories

(Entries will be added here for external resources)
```

### .claude/projects/PROJECT_SLUG/memory/project_bootstrap.md

```markdown
---
name: project_bootstrap
description: Bootstrap details and initial project setup context
type: project
---

This project was bootstrapped using BOOTSTRAP_TWO.md on YYYY-MM-DD.

**Tech stack**: React + TypeScript + Vite + Tailwind
**Architecture**: Data-driven CSV system, theme-aware sprites, debug tooling
**Git workflow**: Simple main + feature branch model
**Initial state**: Empty shell ready for feature development

First session should focus on establishing the core gameplay loop and initial data schemas.
```

Replace `YYYY-MM-DD` with today's date and `PROJECT_SLUG` with the actual project slug.

---

## Step 12: Skills

### .claude/skills/version-bump/SKILL.md

```markdown
---
name: version-bump
description: Bump the game version (patch, minor, or major), create a git tag, and commit.
---

# Version Bump

Bump the semver version in `package.json`, create the corresponding git tag, and commit.

## Steps

1. Ask the user which segment to bump: **patch**, **minor**, or **major**.
2. Read the current version from `package.json`.
3. Compute the new version:
   - **patch**: increment patch (e.g., 0.1.0 -> 0.1.1)
   - **minor**: increment minor, reset patch (e.g., 0.1.2 -> 0.2.0)
   - **major**: increment major, reset minor+patch (e.g., 0.2.1 -> 1.0.0)
4. Show: `Version: {old} -> {new}`. Ask for confirmation.
5. Update `"version"` in `package.json`.
6. Stage and commit: `git add package.json && git commit -m "Bump version to {new}"`
7. Create git tag: `git tag v{new}`
8. Report success. Remind user to push when ready: `git push && git push --tags`
```

---

## Step 13: Git initialization

### Create .gitignore

```
node_modules/
dist/
.env
.env.*
.DS_Store
*.log
```

### Initialize repository

```bash
git init
git add -A
git commit -m "Bootstrap project scaffold

Data-driven game prototype with React + TypeScript + Vite + Tailwind.
Includes comprehensive project documentation, CSV data layer, sprite
system, debug tools, AI memory system, and collaboration workflow for
AI-assisted development.

Baseline docs: PROJECT, ARCHITECTURE, DATA, WORKING_MODEL, UI_STANDARDS.
Debug panel with data editor overlay for runtime CSV inspection.
Theme-aware sprite path resolution via resolveSpritePath().

Ready for feature development."
```

---

## Step 14: Verify

Run the dev server:

```bash
npm run dev
```

The terminal will show two URLs:

- **Local**: `http://localhost:5173` (for development on the same machine)
- **Network**: `http://192.168.x.x:5173` (for testing on mobile devices on the same WiFi)

Open the Local URL in a browser. The splash screen should show:

- Project name (loaded from `config.csv`)
- Version number
- Gradient placeholder logo
- "Start" button (ui-cta style)
- "Show Debug" button

Click "Show Debug" to verify the debug panel opens with:

- Data Editor button
- Clear Save button
- Build version display

Click "Data Editor" to verify it loads and displays `config.csv` with the project name.

### Verification Checklist

✅ Dev server starts: `npm run dev`
✅ Browser shows splash screen with project name
✅ "Show Debug" button opens debug panel
✅ Data Editor loads and displays config.csv
✅ Mobile test via Network URL works
✅ Git initialized with initial commit

---

## Step 15: Handoff to user

Tell the user:

```
✅ Project setup complete!

The dev server is running at http://localhost:5173

To test on your phone:
1. Make sure your phone is on the same WiFi network
2. Open http://192.168.x.x:5173 (the Network URL from the terminal)

Next steps:
- Add your first gameplay CSV (e.g., items.csv, enemies.csv, levels.csv)
- Build the core game loop in App.tsx or new components
- Update PROJECT.md with gameplay description as features emerge
- Create feature plans in project_plans/active/ for major work

Debug tools:
- Click "Show Debug" button for data editor and dev utilities
- Debug panel lets you view CSV data and clear save state

The project follows Mergemon's architecture:
- Data-driven CSV content system
- Living documentation that stays current
- AI memory system for cross-session context
- Theme-aware sprite pipeline
- Built-in dev tooling

See CLAUDE.md and AGENTS.md for AI collaboration instructions.
See project_context/WORKING_MODEL.md for doc update rules and workflow.
```

---

## Platform-Specific Notes

### Windows

- **File paths**: Use forward slashes `/` in code even on Windows. Node.js and Vite handle the conversion.
- **Terminal**: PowerShell or Git Bash recommended over CMD for better Unix-like command support.
- **Line endings**: If you see weird `^M` characters in files, set Git to handle line endings: `git config --global core.autocrlf true`

### macOS

- **Homebrew**: If not installed, get it from [brew.sh](https://brew.sh). Makes installing Node/Git much easier.
- **Xcode Command Line Tools**: If `git` or `npm` scripts fail with "xcrun: error", run `xcode-select --install`.

---

## Troubleshooting

### "npm: command not found"
Node.js is not installed. See Step 0.

### "git: command not found"
Git is not installed. See Step 0.

### Port 5173 already in use
Another Vite dev server is running. Either stop it, or change the port in `package.json`:

```json
"dev": "vite --host --port 5174 --clearScreen false"
```

### CSV fails to load
Check browser console (F12 → Console tab) for error details. Common issues:

- Missing required column (add it to the CSV header)
- Typo in CSV filename (check exact name in `data/` folder)
- CSV file is empty (add at least a header row)

### Sprites don't show up
- Verify the file exists at the expected path in `data/sprites/themes/default/...`
- Check browser Network tab (F12 → Network) to see if the image request 404s
- Ensure you're using `resolveSpritePath()` in the component

### Changes to CSV don't reflect in the browser
Hard refresh (Ctrl+Shift+R or Cmd+Shift+R) to bypass browser cache. Or open DevTools and check "Disable cache" in the Network tab.

### White screen / blank page
Open browser DevTools (F12) and check the Console tab for red error messages. Copy the error and investigate or ask for help.

---

## Quick Reference

### Directory Structure

```
PROJECT_DIR/
├── app/
│   ├── src/
│   │   ├── components/      # UI surfaces
│   │   ├── data/            # CSV loading
│   │   ├── debug/           # Debug tools
│   │   ├── engine/          # Game logic
│   │   ├── ui/              # Sprites, effects
│   │   ├── App.tsx          # Main shell
│   │   ├── main.tsx         # React entry
│   │   └── styles.css       # Tailwind + theme
│   └── index.html           # HTML shell
├── data/
│   ├── sprites/themes/default/  # Sprite assets
│   └── config.csv                # Global config
├── project_context/         # Living docs
│   ├── ui-ux/
│   ├── events/
│   ├── PROJECT.md
│   ├── ARCHITECTURE.md
│   ├── DATA.md
│   ├── WORKING_MODEL.md
│   ├── DESIGN.md
│   └── ui-ux/UI_STANDARDS.md
├── project_plans/
│   ├── active/              # Current work
│   ├── backlog/             # Deferred work
│   └── archive/             # Completed work
├── .claude/
│   ├── skills/version-bump/
│   └── projects/PROJECT_SLUG/memory/
├── CLAUDE.md                # AI instructions (Claude Code)
├── AGENTS.md                # AI instructions (other agents)
└── .gitignore
```

### Common Next Steps

**Add a gameplay CSV:**
```
Create enemies.csv with columns: id, name, health, image
Add 5 example enemies
Update DATA.md to document this file
```

**Load sprites:**
```tsx
import { resolveSpritePath } from "@/ui/sprites";

<img src={resolveSpritePath("/sprites/ui/icon.png")} alt="Icon" />
```

**Create new component:**
```
Create GameBoard component in components/
Show 3x3 grid of tiles
Use ui-panel class for styling
```

**Commit work:**
```
This works! Please commit these changes.
```

---

**End of bootstrap. The project is now ready for feature development.**
