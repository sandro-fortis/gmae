# AI Agent Instructions

Read these baseline docs at session start:

- `project_context/PROJECT.md`
- `project_context/ARCHITECTURE.md`
- `project_context/DATA.md`
- `project_context/WORKING_MODEL.md`
- `project_context/ui-ux/UI_STANDARDS.md`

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

```
Add debug panel with data editor overlay

Provides runtime CSV inspection and copy-to-clipboard export for
rapid data tuning. Read-only for now -- edit flow happens externally.
```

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
