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
